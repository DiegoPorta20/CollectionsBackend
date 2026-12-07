import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import mysql from 'mysql2/promise';
import request from 'supertest';

/**
 * End-to-end test against a real MySQL database (DB_NAME=cobranza_test, wiped before the run).
 * Requires the docker compose database: see README.md.
 */

const ADMIN = { email: 'e2e@cobranza.local', password: 'e2e-password-123' };

Object.assign(process.env, {
  NODE_ENV: 'test',
  DB_NAME: process.env.E2E_DB_NAME ?? 'cobranza_test',
  ADMIN_EMAIL: ADMIN.email,
  ADMIN_PASSWORD: ADMIN.password,
  APP_TIMEZONE: 'UTC',
});

async function resetDatabase() {
  const { config } = await import('dotenv');
  config({ quiet: true });
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
  });
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const table of ['movements', 'payments', 'loans', 'clients', 'refresh_tokens', 'users', 'migrations']) {
    await conn.query(`DROP TABLE IF EXISTS \`${table}\``);
  }
  await conn.end();
}

describe('API (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let refreshToken: string;
  const http = () => request(app.getHttpServer());
  const auth = () => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    await resetDatabase();
    const { AppModule } = await import('../src/app.module.js');
    const { configureApp } = await import('../src/main.js');
    const { PasswordHasher } = await import('../src/modules/auth/domain/user.js');
    const { ScryptPasswordHasher } = await import('../src/modules/auth/infrastructure/scrypt-password-hasher.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useValue(new ScryptPasswordHasher(10))
      .compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app as NestExpressApplication);
    await app.init();
  }, 60_000);

  afterAll(async () => {
    await app?.close();
  });

  describe('auth', () => {
    it('rejects requests without a token', async () => {
      await http().get('/api/clients').expect(401);
    });

    it('rejects a wrong password with the same message as an unknown email', async () => {
      const wrong = await http().post('/api/auth/login').send({ email: ADMIN.email, password: 'nope' }).expect(401);
      const unknown = await http().post('/api/auth/login').send({ email: 'x@y.z', password: 'nope' }).expect(401);
      expect(wrong.body.message).toBe(unknown.body.message);
    });

    it('signs in the seeded admin', async () => {
      const res = await http().post('/api/auth/login').send(ADMIN).expect(200);
      token = res.body.accessToken;
      refreshToken = res.body.refreshToken;
      const me = await http().get('/api/auth/me').set(auth()).expect(200);
      expect(me.body.email).toBe(ADMIN.email);
    });

    it('rotates refresh tokens and revokes everything when a spent one is reused', async () => {
      const first = await http().post('/api/auth/refresh').send({ refreshToken }).expect(200);
      await http().post('/api/auth/refresh').send({ refreshToken }).expect(401);
      await http().post('/api/auth/refresh').send({ refreshToken: first.body.refreshToken }).expect(401);
    });

    it('changes the password: 400 on a wrong current one, new tokens on success, old sessions closed', async () => {
      const other = await http().post('/api/auth/login').send(ADMIN).expect(200);
      const mine = await http().post('/api/auth/login').send(ADMIN).expect(200);
      const bearer = { Authorization: `Bearer ${mine.body.accessToken}` };
      await http().post('/api/auth/change-password').set(bearer).send({ currentPassword: 'wrong', newPassword: 'another-password-1' }).expect(400);

      const changed = await http()
        .post('/api/auth/change-password')
        .set(bearer)
        .send({ currentPassword: ADMIN.password, newPassword: 'another-password-1' })
        .expect(200);
      await http().post('/api/auth/refresh').send({ refreshToken: other.body.refreshToken }).expect(401);
      await http().post('/api/auth/refresh').send({ refreshToken: changed.body.refreshToken }).expect(200);

      // Logout only needs the refresh token. Restore the original password for the next tests.
      const back = await http()
        .post('/api/auth/change-password')
        .set({ Authorization: `Bearer ${changed.body.accessToken}` })
        .send({ currentPassword: 'another-password-1', newPassword: ADMIN.password })
        .expect(200);
      await http().post('/api/auth/logout').send({ refreshToken: back.body.refreshToken }).expect(204);
      await http().post('/api/auth/refresh').send({ refreshToken: back.body.refreshToken }).expect(401);
      // The access token stays valid until it expires (15 min). Avoids a 6th login inside the rate limit.
      token = back.body.accessToken;
    });
  });

  describe('loan lifecycle', () => {
    let clientId: string;
    let loanId: string;

    it('creates a client', async () => {
      const res = await http().post('/api/clients').set(auth()).send({ fullName: 'María Pérez', phone: '999111222' }).expect(201);
      clientId = res.body.id;
      expect(res.body.fullName).toBe('María Pérez');
    });

    it('previews and creates a weekly loan (1000 at 10% in 4 = 4 x 275)', async () => {
      const terms = { principal: 1000, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, startDate: '2025-01-01' };
      const preview = await http().post('/api/loans/preview').set(auth()).send(terms).expect(200);
      expect(preview.body.totalAmount).toBe(1100);
      expect(preview.body.installments.map((i: { amount: number }) => i.amount)).toEqual([275, 275, 275, 275]);

      const res = await http().post('/api/loans?today=2025-01-02').set(auth()).send({ ...terms, clientId, lateFeePerInstallment: 1 }).expect(201);
      loanId = res.body.id;
      expect(res.body).toMatchObject({ totalAmount: 1100, balance: 1100, status: 'ACTIVE', installmentAmount: 275, lateFeePerInstallment: 1 });

      // Editing the late fee keeps the notes, and vice versa.
      await http().patch(`/api/loans/${loanId}`).set(auth()).send({ notes: 'Cartilla entregada' }).expect(200);
      const edited = await http().patch(`/api/loans/${loanId}`).set(auth()).send({ lateFeePerInstallment: 1.5 }).expect(200);
      expect(edited.body).toMatchObject({ notes: 'Cartilla entregada', lateFeePerInstallment: 1.5 });
    });

    it('previews a daily loan without Sundays and rounds installments up to 0.50', async () => {
      const daily = await http()
        .post('/api/loans/preview')
        .set(auth())
        .send({ principal: 600, interestRate: 10, frequency: 'DAILY', installmentsCount: 30, startDate: '2026-11-07' })
        .expect(200);
      expect(daily.body).toMatchObject({ totalAmount: 660, firstDueDate: '2026-11-09' });
      expect(daily.body.installments[29].dueDate).toBe('2026-12-12');
      const rounded = await http()
        .post('/api/loans/preview')
        .set(auth())
        .send({ principal: 1000, interestRate: 10, frequency: 'BIWEEKLY', installmentsCount: 6, startDate: '2026-10-24', firstDueDate: '2026-12-05' })
        .expect(200);
      expect(rounded.body).toMatchObject({ totalAmount: 1302, interestAmount: 302 });
    });

    it('registers payments, keeps late fees out of the balance and flags overdue installments', async () => {
      await http().post(`/api/loans/${loanId}/payments`).set(auth()).send({ amount: 300, paidAt: '2025-01-08' }).expect(201);
      const res = await http()
        .post(`/api/loans/${loanId}/payments?today=2025-01-20`)
        .set(auth())
        .send({ amount: 200, paidAt: '2025-01-16', lateFee: 5 })
        .expect(201);
      expect(res.body).toMatchObject({
        paidAmount: 500,
        balance: 600,
        interestPaid: 45.45,
        principalPaid: 454.55,
        lateFeesCollected: 5,
        overdueAmount: 50,
        status: 'OVERDUE',
      });
      expect(res.body.installments.map((i: { status: string }) => i.status)).toEqual(['PAID', 'OVERDUE', 'PENDING', 'PENDING']);
    });

    it('rejects a payment above the balance and amounts with more than 2 decimals', async () => {
      await http().post(`/api/loans/${loanId}/payments`).set(auth()).send({ amount: 600.01, paidAt: '2025-01-20' }).expect(409);
      await http().post(`/api/loans/${loanId}/payments`).set(auth()).send({ amount: 10.555, paidAt: '2025-01-20' }).expect(400);
    });

    it('refuses to delete a client with an outstanding balance', async () => {
      await http().delete(`/api/clients/${clientId}`).set(auth()).expect(409);
    });

    it('lists the collection agenda and the client summary', async () => {
      const agenda = await http().get('/api/agenda?today=2025-01-22').set(auth()).expect(200);
      expect(agenda.body.map((i: { installmentNumber: number; amountDue: number }) => [i.installmentNumber, i.amountDue])).toEqual([
        [2, 50],
        [3, 275],
      ]);
      const clients = await http().get('/api/clients?search=mar&today=2025-01-22').set(auth()).expect(200);
      expect(clients.body[0]).toMatchObject({ activeLoans: 1, balance: 600, overdueAmount: 50 });
    });

    it('reports the dashboard for January', async () => {
      const res = await http().get('/api/dashboard?from=2025-01-01&to=2025-01-31&today=2025-01-22').set(auth()).expect(200);
      expect(res.body.period).toMatchObject({ lent: 1000, collected: 500, interestEarned: 45.45, principalRecovered: 454.55, lateFeesCollected: 5 });
      expect(res.body.portfolio).toMatchObject({ principalOutstanding: 545.45, receivable: 600, interestPending: 54.55, activeLoans: 1 });
    });
  });

  describe('cuentas (movements outside the lending business)', () => {
    let expenseId: string;

    it('records income and expenses and validates them', async () => {
      await http().post('/api/movements').set(auth()).send({ type: 'INCOME', amount: 550, date: '2025-01-10', description: 'Yape Percy' }).expect(201);
      const expense = await http()
        .post('/api/movements')
        .set(auth())
        .send({ type: 'EXPENSE', amount: 2328, date: '2025-01-31', description: '  Gastos de casa  ' })
        .expect(201);
      expect(expense.body).toMatchObject({ type: 'EXPENSE', amount: 2328, description: 'Gastos de casa' });
      expenseId = expense.body.id;
      await http().post('/api/movements').set(auth()).send({ type: 'GIFT', amount: 1, date: '2025-01-10', description: 'x' }).expect(400);
      await http().post('/api/movements').set(auth()).send({ type: 'INCOME', amount: 0, date: '2025-01-10', description: 'x' }).expect(400);
      const list = await http().get('/api/movements?from=2025-01-01&to=2025-01-31').set(auth()).expect(200);
      expect(list.body.map((m: { date: string }) => m.date)).toEqual(['2025-01-31', '2025-01-10']);
    });

    it('combines them with the profit per month and in the dashboard', async () => {
      const res = await http().get('/api/finances?year=2025').set(auth()).expect(200);
      expect(res.body.months).toHaveLength(12);
      expect(res.body.months[0]).toEqual({ month: '2025-01', interestEarned: 45.45, otherIncome: 550, total: 595.45, expenses: 2328, net: -1732.55 });
      const dash = await http().get('/api/dashboard?from=2025-01-01&to=2025-01-31&today=2025-01-22').set(auth()).expect(200);
      expect(dash.body.period).toMatchObject({ otherIncome: 550, expenses: 2328, net: -1732.55 });
    });

    it('edits and soft-deletes a movement', async () => {
      await http().patch(`/api/movements/${expenseId}`).set(auth()).send({ amount: 100 }).expect(200);
      expect((await http().get('/api/finances?year=2025').set(auth()).expect(200)).body.months[0].net).toBe(495.45);
      await http().delete(`/api/movements/${expenseId}`).set(auth()).expect(204);
      await http().patch(`/api/movements/${expenseId}`).set(auth()).send({ amount: 5 }).expect(404);
      expect((await http().get('/api/finances?year=2025').set(auth()).expect(200)).body.totals.expenses).toBe(0);
    });
  });

  describe('sync', () => {
    it('pushes offline records, applies last-write-wins and returns server changes', async () => {
      const now = new Date().toISOString();
      const client = { id: randomUUID(), fullName: 'Offline Cliente', phone: null, documentId: null, address: null, notes: null, createdAt: now, updatedAt: now, deletedAt: null };
      const loan = {
        id: randomUUID(),
        clientId: client.id,
        principal: 500,
        interestRate: 10,
        frequency: 'MONTHLY',
        installmentsCount: 1,
        startDate: '2025-02-01',
        firstDueDate: '2025-03-01',
        interestAmount: 50,
        totalAmount: 550,
        notes: null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };
      const badLoan = { ...loan, id: randomUUID(), totalAmount: 999 };
      const payment = { id: randomUUID(), loanId: loan.id, amount: 100, lateFee: 0, paidAt: '2025-02-15', note: null, createdAt: now, updatedAt: now, deletedAt: null };

      const first = await http().post('/api/sync').set(auth()).send({ since: null, clients: [client], loans: [loan, badLoan], payments: [payment] }).expect(200);
      expect(first.body.rejected).toEqual([{ entity: 'loan', id: badLoan.id, reason: expect.any(String) }]);
      expect(first.body.clients.map((c: { id: string }) => c.id)).toContain(client.id);
      expect(first.body.payments.map((p: { id: string }) => p.id)).toContain(payment.id);

      // An older edit loses against the stored version.
      const stale = { ...client, fullName: 'Nombre viejo', updatedAt: new Date(Date.now() - 60_000).toISOString() };
      await http().post('/api/sync').set(auth()).send({ since: first.body.serverTime, clients: [stale], loans: [], payments: [] }).expect(200);
      const stored = await http().get(`/api/clients/${client.id}`).set(auth()).expect(200);
      expect(stored.body.fullName).toBe('Offline Cliente');

      // A deletion propagates through the pull.
      const deleted = { ...payment, deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      const pull = await http().post('/api/sync').set(auth()).send({ since: first.body.serverTime, clients: [], loans: [], payments: [deleted] }).expect(200);
      expect(pull.body.payments.find((p: { id: string }) => p.id === payment.id).deletedAt).not.toBeNull();
      const loanAfter = await http().get(`/api/loans/${loan.id}`).set(auth()).expect(200);
      expect(loanAfter.body.paidAmount).toBe(0);
    });

    it('rejects a synced payment that would overpay the loan (duplicate collected offline)', async () => {
      const now = new Date().toISOString();
      const client = await http().post('/api/clients').set(auth()).send({ fullName: 'Cliente Duplicado' }).expect(201);
      const loan = await http()
        .post('/api/loans')
        .set(auth())
        .send({ clientId: client.body.id, principal: 100, interestRate: 10, frequency: 'MONTHLY', installmentsCount: 1, startDate: '2025-01-01' })
        .expect(201);
      // Registered on the web while the phone was offline...
      await http().post(`/api/loans/${loan.body.id}/payments`).set(auth()).send({ amount: 110, paidAt: '2025-02-01' }).expect(201);
      // ...and the same collection registered on the phone.
      const duplicate = { id: randomUUID(), loanId: loan.body.id, amount: 110, lateFee: 0, paidAt: '2025-02-01', note: null, createdAt: now, updatedAt: now, deletedAt: null };
      const res = await http().post('/api/sync').set(auth()).send({ since: null, clients: [], loans: [], payments: [duplicate] }).expect(200);
      expect(res.body.rejected).toEqual([{ entity: 'payment', id: duplicate.id, reason: expect.stringContaining('duplicado') }]);
      const after = await http().get(`/api/loans/${loan.body.id}`).set(auth()).expect(200);
      expect(after.body.paidAmount).toBe(110);
    });

    it('replaces timestamps from a device clock that runs ahead with server time', async () => {
      const future = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
      const client = { id: randomUUID(), fullName: 'Reloj Adelantado', phone: null, documentId: null, address: null, notes: null, createdAt: future, updatedAt: future, deletedAt: null };
      const res = await http().post('/api/sync').set(auth()).send({ since: null, clients: [client], loans: [], payments: [] }).expect(200);
      const stored = res.body.clients.find((c: { id: string }) => c.id === client.id);
      expect(new Date(stored.updatedAt).getTime()).toBeLessThanOrEqual(Date.now());

      // A later edit from the web still wins over the device.
      await http().patch(`/api/clients/${client.id}`).set(auth()).send({ fullName: 'Editado en la web' }).expect(200);
      const stale = { ...client, fullName: 'Edición vieja del celular', updatedAt: stored.updatedAt };
      await http().post('/api/sync').set(auth()).send({ since: null, clients: [stale], loans: [], payments: [] }).expect(200);
      expect((await http().get(`/api/clients/${client.id}`).set(auth()).expect(200)).body.fullName).toBe('Editado en la web');
    });

    it('syncs movements both ways, including deletions', async () => {
      const now = new Date().toISOString();
      const movement = { id: randomUUID(), type: 'EXPENSE', amount: 80, date: '2025-03-05', description: 'Luz', createdAt: now, updatedAt: now, deletedAt: null };
      const first = await http().post('/api/sync').set(auth()).send({ since: null, movements: [movement] }).expect(200);
      expect(first.body.rejected).toEqual([]);
      expect(first.body.movements.find((m: { id: string }) => m.id === movement.id)).toMatchObject({ amount: 80, description: 'Luz' });
      expect((await http().get('/api/finances?year=2025').set(auth()).expect(200)).body.months[2].expenses).toBe(80);

      const deleted = { ...movement, deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      const pull = await http().post('/api/sync').set(auth()).send({ since: first.body.serverTime, movements: [deleted] }).expect(200);
      expect(pull.body.movements.find((m: { id: string }) => m.id === movement.id).deletedAt).not.toBeNull();
      expect((await http().get('/api/finances?year=2025').set(auth()).expect(200)).body.months[2].expenses).toBe(0);
    });
  });
});

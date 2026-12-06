/**
 * Loads demo data: clients, loans and payments over the last months, with punctual payers, late payers
 * (some with late fees), partial payers, defaulters and fully paid loans. Dates are relative to today.
 *
 *   npm run seed:demo            inserts the demo (refuses if it already exists)
 *   npm run seed:demo -- --reset deletes the previous demo data and inserts it again
 *   npm run seed:demo -- --clear only deletes the demo data
 *
 * Demo clients are marked with DEMO_TAG in their notes; only those rows (and their loans and payments) are
 * ever deleted.
 */
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module.js';
import { Clock } from '../shared/application/clock.js';
import { addDays, type DateOnly } from '../shared/domain/date-only.js';
import { toCents } from '../shared/domain/money.js';
import { ClientsService } from '../modules/clients/application/clients.service.js';
import { LoansService } from '../modules/loans/application/loans.service.js';
import { calculateLoan } from '../modules/loans/domain/loan-calculator.js';
import type { Frequency } from '../modules/loans/domain/loan.js';

const DEMO_TAG = '[DEMO]';

type Profile = 'PUNTUAL' | 'TARDIO' | 'PARCIAL' | 'MOROSO' | 'NUEVO';

interface DemoClient {
  fullName: string;
  phone: string;
  documentId: string;
  address: string;
  profile: Profile;
}

const CLIENTS: DemoClient[] = [
  { fullName: 'María Elena Quispe Huamán', phone: '987654321', documentId: '45879632', address: 'Jr. Las Flores 245, San Juan de Lurigancho', profile: 'PUNTUAL' },
  { fullName: 'José Luis Ramírez Torres', phone: '965412378', documentId: '41236587', address: 'Av. Próceres 1120, SJL', profile: 'TARDIO' },
  { fullName: 'Rosa Mamani Condori', phone: '923145678', documentId: '47852369', address: 'Mercado Santa Rosa, puesto 34', profile: 'PUNTUAL' },
  { fullName: 'Carlos Alberto Flores Díaz', phone: '956321478', documentId: '40125896', address: 'Calle Los Pinos 87, Comas', profile: 'MOROSO' },
  { fullName: 'Ana Lucía Vargas Rojas', phone: '978451236', documentId: '46325874', address: 'Mz. B Lt. 12, Los Olivos', profile: 'PARCIAL' },
  { fullName: 'Pedro Pablo Huanca Ccori', phone: '912365478', documentId: '43698521', address: 'Av. Túpac Amaru 3540, Independencia', profile: 'PUNTUAL' },
  { fullName: 'Lucía Fernández Salazar', phone: '934785612', documentId: '48521473', address: 'Jr. Huánuco 455, Cercado', profile: 'TARDIO' },
  { fullName: 'Miguel Ángel Castro Paredes', phone: '945612378', documentId: '42587413', address: 'Calle Real 210, Ate', profile: 'NUEVO' },
  { fullName: 'Carmen Rosa Gutiérrez León', phone: '967845123', documentId: '44785296', address: 'Bodega "La Esquina", Villa El Salvador', profile: 'PUNTUAL' },
  { fullName: 'Jorge Enrique Silva Medina', phone: '989632147', documentId: '41478523', address: 'Av. Naranjal 890, SMP', profile: 'MOROSO' },
  { fullName: 'Patricia Chávez Ríos', phone: '921478563', documentId: '47412589', address: 'Jr. Ayacucho 120, Rímac', profile: 'PARCIAL' },
  { fullName: 'Luis Fernando Mendoza Cruz', phone: '958741236', documentId: '45632178', address: 'Mototaxi asociación "Los Rápidos"', profile: 'TARDIO' },
  { fullName: 'Elena Sofía Torres Aguilar', phone: '936985214', documentId: '46987412', address: 'Av. Universitaria 2450, Los Olivos', profile: 'PUNTUAL' },
  { fullName: 'Raúl Antonio Pérez Soto', phone: '974123698', documentId: '43214785', address: 'Calle Arequipa 78, Chorrillos', profile: 'NUEVO' },
  { fullName: 'Gloria Inés Ramos Villanueva', phone: '915963247', documentId: '48963214', address: 'Puesto 12, Mercado Caquetá', profile: 'PUNTUAL' },
];

interface LoanPlan {
  principal: number;
  interestRate: number;
  frequency: Frequency;
  installmentsCount: number;
  /** Days before today when the loan was given. */
  daysAgo: number;
}

/** Loans per client, by index in CLIENTS. Older loans first. */
const LOANS: Record<number, LoanPlan[]> = {
  0: [
    { principal: 1000, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 150 },
    { principal: 1500, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 8, daysAgo: 40 },
  ],
  1: [{ principal: 2000, interestRate: 12, frequency: 'MONTHLY', installmentsCount: 4, daysAgo: 100 }],
  2: [
    { principal: 500, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 170 },
    { principal: 800, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 110 },
    { principal: 1200, interestRate: 10, frequency: 'BIWEEKLY', installmentsCount: 4, daysAgo: 35 },
  ],
  3: [{ principal: 1500, interestRate: 15, frequency: 'WEEKLY', installmentsCount: 8, daysAgo: 75 }],
  4: [{ principal: 3000, interestRate: 10, frequency: 'MONTHLY', installmentsCount: 3, daysAgo: 70 }],
  5: [
    { principal: 2500, interestRate: 8, frequency: 'MONTHLY', installmentsCount: 5, daysAgo: 160 },
    { principal: 600, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 12 },
  ],
  6: [{ principal: 1000, interestRate: 10, frequency: 'BIWEEKLY', installmentsCount: 4, daysAgo: 50 }],
  7: [{ principal: 700, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 3 }],
  8: [
    { principal: 4000, interestRate: 10, frequency: 'MONTHLY', installmentsCount: 4, daysAgo: 130 },
    { principal: 1000, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 20 },
  ],
  9: [{ principal: 2000, interestRate: 15, frequency: 'BIWEEKLY', installmentsCount: 6, daysAgo: 95 }],
  10: [{ principal: 1200, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 6, daysAgo: 30 }],
  11: [
    { principal: 800, interestRate: 12, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 120 },
    { principal: 1000, interestRate: 12, frequency: 'WEEKLY', installmentsCount: 6, daysAgo: 28 },
  ],
  12: [{ principal: 5000, interestRate: 8, frequency: 'MONTHLY', installmentsCount: 6, daysAgo: 140 }],
  13: [{ principal: 1500, interestRate: 10, frequency: 'BIWEEKLY', installmentsCount: 2, daysAgo: 6 }],
  14: [
    { principal: 600, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 180 },
    { principal: 900, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, daysAgo: 90 },
    { principal: 1500, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 6, daysAgo: 25 },
  ],
};

/** Deterministic pseudo-random numbers (mulberry32) so every run produces the same demo. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PlannedPayment {
  amount: number;
  lateFee: number;
  paidAt: DateOnly;
  note: string | null;
}

/** Decides how a client paid each installment that is already due, according to their profile. */
function planPayments(profile: Profile, installments: { dueDate: DateOnly; amount: number }[], startDate: DateOnly, today: DateOnly, rnd: () => number): PlannedPayment[] {
  const payments: PlannedPayment[] = [];
  const due = installments.filter((i) => i.dueDate <= today);
  const stopAfter = profile === 'MOROSO' ? 2 + Math.floor(rnd() * 2) : Infinity;
  due.forEach((installment, index) => {
    if (index >= stopAfter) return;
    const cents = toCents(installment.amount);
    let paidAt = installment.dueDate;
    let amount = cents;
    let lateFee = 0;
    let note: string | null = null;
    switch (profile) {
      case 'PUNTUAL':
        paidAt = addDays(installment.dueDate, rnd() < 0.3 ? -1 : 0);
        break;
      case 'TARDIO':
        paidAt = addDays(installment.dueDate, 2 + Math.floor(rnd() * 5));
        if (rnd() < 0.5) {
          lateFee = toCents(5 + Math.floor(rnd() * 4) * 5);
          note = 'Pagó con atraso';
        }
        break;
      case 'PARCIAL':
        if (rnd() < 0.5) {
          amount = Math.round((cents * (0.5 + rnd() * 0.3)) / 100) * 100;
          note = 'Abono parcial';
        }
        paidAt = addDays(installment.dueDate, Math.floor(rnd() * 3));
        break;
      case 'MOROSO':
        paidAt = addDays(installment.dueDate, Math.floor(rnd() * 4));
        break;
      case 'NUEVO':
        break;
    }
    if (paidAt > today || paidAt < startDate) return;
    payments.push({ amount: amount / 100, lateFee: lateFee / 100, paidAt, note });
  });
  return payments;
}

async function clearDemo(dataSource: DataSource): Promise<number> {
  return dataSource.transaction(async (manager) => {
    const clients: { id: string }[] = await manager.query('SELECT id FROM clients WHERE notes LIKE ?', [`%${DEMO_TAG}%`]);
    if (clients.length === 0) return 0;
    const ids = clients.map((c) => c.id);
    await manager.query('DELETE p FROM payments p JOIN loans l ON l.id = p.loan_id WHERE l.client_id IN (?)', [ids]);
    await manager.query('DELETE FROM loans WHERE client_id IN (?)', [ids]);
    await manager.query('DELETE FROM clients WHERE id IN (?)', [ids]);
    return ids.length;
  });
}

async function main() {
  const logger = new Logger('SeedDemo');
  const args = new Set(process.argv.slice(2));
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
  try {
    const dataSource = app.get(DataSource);
    if (args.has('--reset') || args.has('--clear')) {
      logger.log(`Demo anterior eliminada: ${await clearDemo(dataSource)} clientes con sus préstamos y pagos`);
      if (args.has('--clear')) return;
    } else {
      const [{ n }] = await dataSource.query('SELECT COUNT(*) AS n FROM clients WHERE notes LIKE ?', [`%${DEMO_TAG}%`]);
      if (Number(n) > 0) {
        logger.warn('Ya existe data de demo. Usa "npm run seed:demo -- --reset" para volver a crearla.');
        return;
      }
    }

    const clientsService = app.get(ClientsService, { strict: false });
    const loansService = app.get(LoansService, { strict: false });
    const today = app.get(Clock).today();
    const rnd = random(20250101);
    let loanCount = 0;
    let paymentCount = 0;

    for (const [index, demo] of CLIENTS.entries()) {
      const client = await clientsService.create({
        fullName: demo.fullName,
        phone: demo.phone,
        documentId: demo.documentId,
        address: demo.address,
        notes: `${DEMO_TAG} Cliente de demostración`,
      });
      for (const plan of LOANS[index] ?? []) {
        const startDate = addDays(today, -plan.daysAgo);
        const terms = { principal: toCents(plan.principal), interestRate: plan.interestRate, frequency: plan.frequency, installmentsCount: plan.installmentsCount, startDate };
        const loan = await loansService.create({ ...terms, clientId: client.id, notes: null }, today);
        loanCount++;
        const schedule = calculateLoan(terms).installments.map((i) => ({ dueDate: i.dueDate, amount: i.amount / 100 }));
        for (const payment of planPayments(demo.profile, schedule, startDate, today, rnd)) {
          await loansService.addPayment(loan.loan.id, { amount: toCents(payment.amount), lateFee: toCents(payment.lateFee), paidAt: payment.paidAt, note: payment.note }, today);
          paymentCount++;
        }
      }
    }
    logger.log(`Demo creada: ${CLIENTS.length} clientes, ${loanCount} préstamos, ${paymentCount} pagos (hoy = ${today})`);
  } finally {
    await app.close();
  }
}

await main();

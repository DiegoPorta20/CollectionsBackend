/**
 * Starts the database from zero with the real loans taken from the Excel cartillas (folder CARTILLAS).
 *
 *   npm run seed:real -- --confirm=<DB_NAME>
 *
 * DESTRUCTIVE: drops EVERY table of DB_NAME (clients, loans, payments, movements, users, sessions and the
 * migrations history), recreates the schema with the migrations, creates the admin user from ADMIN_EMAIL /
 * ADMIN_PASSWORD and loads the loans below. No payments are loaded: they are registered in the app.
 * `--confirm` must repeat the database name, so it can't run against the wrong database by accident.
 *
 * Before writing anything it checks that the app's calculation gives the same installment as each cartilla.
 */
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { config as loadEnv } from 'dotenv';
import mysql from 'mysql2/promise';
import { toCents } from '../shared/domain/money.js';
import { ClientsService } from '../modules/clients/application/clients.service.js';
import { LoansService } from '../modules/loans/application/loans.service.js';
import { calculateLoan } from '../modules/loans/domain/loan-calculator.js';
import type { Frequency } from '../modules/loans/domain/loan.js';

interface RealLoan {
  client: string;
  file: string;
  startDate: string;
  principal: number;
  frequency: Frequency;
  installmentsCount: number;
  /** Installment printed on the cartilla; the calculation must match it. */
  installment: number;
  lateFeePerInstallment: number;
  firstDueDate?: string;
}

/** Values from the SIMULADOR sheet of each workbook (reviewed with the owner). Interest: 10 % monthly. */
const LOANS: RealLoan[] = [
  { client: 'Esposo Catalina', file: 'CARTILLA DE PAGO SEMANALESPOSO Kta.xlsx', startDate: '2026-10-20', principal: 700, frequency: 'WEEKLY', installmentsCount: 8, installment: 105, lateFeePerInstallment: 1 },
  { client: 'Verónica Ramírez Rodríguez', file: 'CARTILLA DE PAGO SEMANAL-KATALINA  HERMANA.xlsx', startDate: '2026-10-21', principal: 1200, frequency: 'WEEKLY', installmentsCount: 10, installment: 150, lateFeePerInstallment: 1 },
  { client: 'Jhoselyn Egoavil Zárate', file: 'CARTILLA DE PAGO SEMANAL-JHOSELYN MIRTA.xlsx', startDate: '2026-10-24', principal: 1000, frequency: 'BIWEEKLY', installmentsCount: 6, installment: 217, lateFeePerInstallment: 1.5, firstDueDate: '2026-12-05' },
  { client: 'Karina Escobar Llanco', file: 'CARTILLA DE PAGO SEMANAL- FIORELA hermana.xlsx', startDate: '2026-10-26', principal: 1500, frequency: 'WEEKLY', installmentsCount: 8, installment: 225, lateFeePerInstallment: 1 },
  { client: 'Eloisa Ventura Salazar', file: 'CARTILLA DE PAGO SEMANAL ELOISAA.xlsx', startDate: '2026-10-30', principal: 600, frequency: 'WEEKLY', installmentsCount: 8, installment: 90, lateFeePerInstallment: 1 },
  { client: 'Carmela Huanuco', file: 'CARTILLA DE PAGO SEMANAL- CARMELA 8.xlsx', startDate: '2026-11-06', principal: 1500, frequency: 'WEEKLY', installmentsCount: 12, installment: 162.5, lateFeePerInstallment: 1.5 },
  { client: 'Eloisa Ventura Salazar', file: 'CARTILLA DE PAGO DIARIO -Eloisa.xlsx', startDate: '2026-11-07', principal: 600, frequency: 'DAILY', installmentsCount: 30, installment: 22, lateFeePerInstallment: 0.5 },
  { client: 'Yesica Loaysa', file: 'CARTILLA DE PAGO SEMANAL-yesica 04.xlsx', startDate: '2026-11-19', principal: 1000, frequency: 'WEEKLY', installmentsCount: 4, installment: 275, lateFeePerInstallment: 1 },
  { client: 'Clara Elva Salazar Palomino', file: 'CARTILLA DE PAGO SEMANAL- ELVA KATALINA.xlsx', startDate: '2026-11-20', principal: 1700, frequency: 'WEEKLY', installmentsCount: 8, installment: 255, lateFeePerInstallment: 1.5 },
  { client: 'Elva Uscamayta Campos', file: 'CARTILLA DE PAGO SEMANAL ELVA.xlsx', startDate: '2026-11-22', principal: 1000, frequency: 'WEEKLY', installmentsCount: 8, installment: 150, lateFeePerInstallment: 1 },
  { client: 'Fiorella Escobar', file: 'CARTILLA DE PAGO SEMANAL- FIORELA.xlsx', startDate: '2026-11-23', principal: 1000, frequency: 'WEEKLY', installmentsCount: 4, installment: 275, lateFeePerInstallment: 1 },
  { client: 'Yesica Loaysa', file: 'CARTILLA DE PAGO SEMANAL-yesica 06.xlsx', startDate: '2026-11-26', principal: 1500, frequency: 'WEEKLY', installmentsCount: 6, installment: 287.5, lateFeePerInstallment: 1.5 },
  { client: 'Norma', file: 'CARTILLA DE PAGO SEMANAL-NORMA.xlsx', startDate: '2026-12-18', principal: 1000, frequency: 'WEEKLY', installmentsCount: 8, installment: 150, lateFeePerInstallment: 1.5 },
];

const INTEREST_RATE = 10;
const logger = new Logger('SeedReal');

/** Fails if the app's calculation doesn't reproduce the installment of every cartilla. */
function checkCalculations(): void {
  const problems = LOANS.flatMap((l) => {
    const calc = calculateLoan({
      principal: toCents(l.principal),
      interestRate: INTEREST_RATE,
      frequency: l.frequency,
      installmentsCount: l.installmentsCount,
      startDate: l.startDate,
      firstDueDate: l.firstDueDate,
    });
    const amounts = new Set(calc.installments.map((i) => i.amount));
    return amounts.size === 1 && amounts.has(toCents(l.installment))
      ? []
      : [`${l.client} (${l.file}): la app calcula ${[...amounts].map((a) => a / 100).join('/')} y la cartilla dice ${l.installment}`];
  });
  if (problems.length) throw new Error(`Los cálculos no cuadran:\n${problems.join('\n')}`);
}

async function dropAllTables(database: string): Promise<string[]> {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
  });
  try {
    const [rows] = await conn.query('SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ?', [database]);
    const tables = (rows as { name: string }[]).map((r) => r.name);
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const table of tables) await conn.query(`DROP TABLE IF EXISTS \`${table.replace(/`/g, '``')}\``);
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    return tables;
  } finally {
    await conn.end();
  }
}

async function main(): Promise<void> {
  loadEnv({ quiet: true });
  const database = process.env.DB_NAME;
  const confirm = process.argv.find((a) => a.startsWith('--confirm='))?.slice('--confirm='.length);
  if (!database) throw new Error('Falta DB_NAME');
  if (confirm !== database) {
    throw new Error(`Esto BORRA toda la base "${database}" en ${process.env.DB_HOST}. Para continuar: npm run seed:real -- --confirm=${database}`);
  }

  checkCalculations();
  logger.log(`Base: ${database} en ${process.env.DB_HOST}:${process.env.DB_PORT}`);
  const dropped = await dropAllTables(database);
  logger.log(`Tablas eliminadas: ${dropped.join(', ') || '(ninguna)'}`);

  // Booting the app runs the migrations (empty schema) and creates the admin user.
  const { AppModule } = await import('../app.module.js');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
  try {
    const clients = app.get(ClientsService);
    const loans = app.get(LoansService);
    const clientIds = new Map<string, string>();
    for (const l of LOANS) {
      if (!clientIds.has(l.client)) clientIds.set(l.client, (await clients.create({ fullName: l.client, phone: null, documentId: null, address: null, notes: null })).id);
      const view = await loans.create({
        clientId: clientIds.get(l.client)!,
        principal: toCents(l.principal),
        interestRate: INTEREST_RATE,
        frequency: l.frequency,
        installmentsCount: l.installmentsCount,
        startDate: l.startDate,
        firstDueDate: l.firstDueDate,
        lateFeePerInstallment: toCents(l.lateFeePerInstallment),
        notes: `Importado de ${l.file}`,
      });
      logger.log(
        `${l.client}: ${l.principal} ${l.frequency} ${l.installmentsCount} × ${view.ledger.installments[0].amount / 100} = ${view.loan.totalAmount / 100} (desde ${l.startDate})`,
      );
    }
    logger.log(`Listo: ${clientIds.size} clientes y ${LOANS.length} préstamos, sin pagos.`);
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

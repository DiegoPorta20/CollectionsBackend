import { Column, Entity, PrimaryColumn } from 'typeorm';
import { centsTransformer, decimalNumberTransformer } from '../../../shared/infrastructure/database/transformers.js';
import type { Frequency } from '../domain/loan.js';

const money = { type: 'decimal', precision: 14, scale: 2, transformer: centsTransformer } as const;

@Entity('loans')
export class LoanOrmEntity {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'client_id', type: 'char', length: 36 })
  clientId: string;

  @Column(money)
  principal: number;

  @Column({ name: 'interest_rate', type: 'decimal', precision: 6, scale: 2, transformer: decimalNumberTransformer })
  interestRate: number;

  @Column({ type: 'varchar', length: 10 })
  frequency: Frequency;

  @Column({ name: 'installments_count', type: 'int' })
  installmentsCount: number;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'first_due_date', type: 'date' })
  firstDueDate: string;

  @Column({ name: 'interest_amount', ...money })
  interestAmount: number;

  @Column({ name: 'total_amount', ...money })
  totalAmount: number;

  @Column({ name: 'late_fee_per_installment', ...money })
  lateFeePerInstallment: number;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt: Date;

  @Column({ name: 'deleted_at', type: 'datetime', precision: 3, nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'synced_at', type: 'datetime', precision: 3 })
  syncedAt: Date;
}

@Entity('payments')
export class PaymentOrmEntity {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ name: 'loan_id', type: 'char', length: 36 })
  loanId: string;

  @Column(money)
  amount: number;

  @Column({ name: 'late_fee', ...money })
  lateFee: number;

  @Column({ name: 'paid_at', type: 'date' })
  paidAt: string;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt: Date;

  @Column({ name: 'deleted_at', type: 'datetime', precision: 3, nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'synced_at', type: 'datetime', precision: 3 })
  syncedAt: Date;
}

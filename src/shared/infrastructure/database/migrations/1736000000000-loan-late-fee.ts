import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Late fee per overdue installment ("MORA" on the cartilla). Informative only. */
export class LoanLateFee1736000000000 implements MigrationInterface {
  name = 'LoanLateFee1736000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE loans ADD COLUMN late_fee_per_installment DECIMAL(14,2) NOT NULL DEFAULT 0 AFTER total_amount');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE loans DROP COLUMN late_fee_per_installment');
  }
}

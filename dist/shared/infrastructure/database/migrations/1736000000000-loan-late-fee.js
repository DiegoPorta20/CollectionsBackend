export class LoanLateFee1736000000000 {
    name = 'LoanLateFee1736000000000';
    async up(queryRunner) {
        await queryRunner.query('ALTER TABLE loans ADD COLUMN late_fee_per_installment DECIMAL(14,2) NOT NULL DEFAULT 0 AFTER total_amount');
    }
    async down(queryRunner) {
        await queryRunner.query('ALTER TABLE loans DROP COLUMN late_fee_per_installment');
    }
}
//# sourceMappingURL=1736000000000-loan-late-fee.js.map
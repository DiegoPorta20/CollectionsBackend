import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Income and expenses outside the lending business, for the monthly accounts ("Cuentas"). */
export class Movements1735900000000 implements MigrationInterface {
  name = 'Movements1735900000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE movements (
        id CHAR(36) NOT NULL PRIMARY KEY,
        type VARCHAR(10) NOT NULL,
        amount DECIMAL(14,2) NOT NULL,
        date DATE NOT NULL,
        description VARCHAR(150) NOT NULL,
        created_at DATETIME(3) NOT NULL,
        updated_at DATETIME(3) NOT NULL,
        deleted_at DATETIME(3) NULL,
        synced_at DATETIME(3) NOT NULL,
        KEY ix_movements_date (date),
        KEY ix_movements_synced (synced_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE movements');
  }
}

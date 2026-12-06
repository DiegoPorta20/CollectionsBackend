import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1735700000000 implements MigrationInterface {
  name = 'InitialSchema1735700000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE users (
        id CHAR(36) NOT NULL PRIMARY KEY,
        email VARCHAR(190) NOT NULL,
        name VARCHAR(120) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        UNIQUE KEY uq_users_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await queryRunner.query(`
      CREATE TABLE refresh_tokens (
        id CHAR(36) NOT NULL PRIMARY KEY,
        user_id CHAR(36) NOT NULL,
        token_hash CHAR(64) NOT NULL,
        expires_at DATETIME(3) NOT NULL,
        revoked_at DATETIME(3) NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        UNIQUE KEY uq_refresh_tokens_hash (token_hash),
        KEY ix_refresh_tokens_user (user_id),
        CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await queryRunner.query(`
      CREATE TABLE clients (
        id CHAR(36) NOT NULL PRIMARY KEY,
        full_name VARCHAR(150) NOT NULL,
        phone VARCHAR(30) NULL,
        document_id VARCHAR(30) NULL,
        address VARCHAR(255) NULL,
        notes TEXT NULL,
        created_at DATETIME(3) NOT NULL,
        updated_at DATETIME(3) NOT NULL,
        deleted_at DATETIME(3) NULL,
        synced_at DATETIME(3) NOT NULL,
        KEY ix_clients_synced (synced_at),
        KEY ix_clients_name (full_name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await queryRunner.query(`
      CREATE TABLE loans (
        id CHAR(36) NOT NULL PRIMARY KEY,
        client_id CHAR(36) NOT NULL,
        principal DECIMAL(14,2) NOT NULL,
        interest_rate DECIMAL(6,2) NOT NULL,
        frequency VARCHAR(10) NOT NULL,
        installments_count INT NOT NULL,
        start_date DATE NOT NULL,
        first_due_date DATE NOT NULL,
        interest_amount DECIMAL(14,2) NOT NULL,
        total_amount DECIMAL(14,2) NOT NULL,
        notes TEXT NULL,
        created_at DATETIME(3) NOT NULL,
        updated_at DATETIME(3) NOT NULL,
        deleted_at DATETIME(3) NULL,
        synced_at DATETIME(3) NOT NULL,
        KEY ix_loans_client (client_id),
        KEY ix_loans_synced (synced_at),
        KEY ix_loans_start (start_date),
        CONSTRAINT fk_loans_client FOREIGN KEY (client_id) REFERENCES clients (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await queryRunner.query(`
      CREATE TABLE payments (
        id CHAR(36) NOT NULL PRIMARY KEY,
        loan_id CHAR(36) NOT NULL,
        amount DECIMAL(14,2) NOT NULL,
        late_fee DECIMAL(14,2) NOT NULL DEFAULT 0,
        paid_at DATE NOT NULL,
        note TEXT NULL,
        created_at DATETIME(3) NOT NULL,
        updated_at DATETIME(3) NOT NULL,
        deleted_at DATETIME(3) NULL,
        synced_at DATETIME(3) NOT NULL,
        KEY ix_payments_loan (loan_id),
        KEY ix_payments_synced (synced_at),
        KEY ix_payments_paid_at (paid_at),
        CONSTRAINT fk_payments_loan FOREIGN KEY (loan_id) REFERENCES loans (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE payments');
    await queryRunner.query('DROP TABLE loans');
    await queryRunner.query('DROP TABLE clients');
    await queryRunner.query('DROP TABLE refresh_tokens');
    await queryRunner.query('DROP TABLE users');
  }
}

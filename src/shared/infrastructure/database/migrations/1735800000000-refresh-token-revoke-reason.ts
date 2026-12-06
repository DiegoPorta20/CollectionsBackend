import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Distinguishes tokens spent by rotation (reuse means theft) from tokens closed by logout or password change. */
export class RefreshTokenRevokeReason1735800000000 implements MigrationInterface {
  name = 'RefreshTokenRevokeReason1735800000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE refresh_tokens ADD COLUMN revoke_reason VARCHAR(10) NULL AFTER revoked_at');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE refresh_tokens DROP COLUMN revoke_reason');
  }
}

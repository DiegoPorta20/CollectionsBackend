export class RefreshTokenRevokeReason1735800000000 {
    name = 'RefreshTokenRevokeReason1735800000000';
    async up(queryRunner) {
        await queryRunner.query('ALTER TABLE refresh_tokens ADD COLUMN revoke_reason VARCHAR(10) NULL AFTER revoked_at');
    }
    async down(queryRunner) {
        await queryRunner.query('ALTER TABLE refresh_tokens DROP COLUMN revoke_reason');
    }
}
//# sourceMappingURL=1735800000000-refresh-token-revoke-reason.js.map
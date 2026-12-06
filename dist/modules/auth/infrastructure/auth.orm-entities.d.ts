export declare class UserOrmEntity {
    id: string;
    email: string;
    name: string;
    passwordHash: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare class RefreshTokenOrmEntity {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    revokedAt: Date | null;
    revokeReason: 'ROTATED' | 'CLOSED' | null;
    createdAt: Date;
}

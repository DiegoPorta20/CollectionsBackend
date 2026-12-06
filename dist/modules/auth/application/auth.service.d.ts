import { JwtService } from '@nestjs/jwt';
import { PasswordHasher, RefreshTokensRepository, UsersRepository, type User } from '../domain/user.js';
export declare const ACCESS_TOKEN_TTL_SECONDS: number;
export declare const REFRESH_TOKEN_TTL_MS: number;
export interface TokenPair {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export declare class InvalidCredentialsError extends Error {
    constructor(message?: string);
}
export declare class AuthService {
    private readonly users;
    private readonly refreshTokens;
    private readonly hasher;
    private readonly jwt;
    private readonly logger;
    constructor(users: UsersRepository, refreshTokens: RefreshTokensRepository, hasher: PasswordHasher, jwt: JwtService);
    login(email: string, password: string): Promise<TokenPair>;
    refresh(refreshToken: string): Promise<TokenPair>;
    logout(refreshToken: string): Promise<void>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<TokenPair>;
    authenticate(accessToken: string): Promise<User | null>;
    ensureAdmin(admin: {
        email: string;
        password: string;
        name: string;
    }): Promise<boolean>;
    private issue;
}

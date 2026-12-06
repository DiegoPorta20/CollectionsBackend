import { z } from 'zod';
import { AuthService } from '../application/auth.service.js';
import type { User } from '../domain/user.js';
declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
declare const refreshSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, z.core.$strip>;
declare const changePasswordSchema: z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodString;
}, z.core.$strip>;
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    login(body: z.infer<typeof loginSchema>): Promise<import("../application/auth.service.js").TokenPair>;
    refresh(body: z.infer<typeof refreshSchema>): Promise<import("../application/auth.service.js").TokenPair>;
    logout(body: z.infer<typeof refreshSchema>): Promise<void>;
    me(user: User): User;
    changePassword(user: User, body: z.infer<typeof changePasswordSchema>): Promise<import("../application/auth.service.js").TokenPair>;
}
export {};

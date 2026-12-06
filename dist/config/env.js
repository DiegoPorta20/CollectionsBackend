import { z } from 'zod';
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().default(3000),
    DB_HOST: z.string().default('localhost'),
    DB_PORT: z.coerce.number().int().default(3306),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string(),
    DB_NAME: z.string().min(1),
    DB_SSL: z.stringbool().default(false),
    DB_ALLOW_PUBLIC_KEY_RETRIEVAL: z.stringbool().default(false),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    ADMIN_EMAIL: z.email(),
    ADMIN_PASSWORD: z.string().min(8, 'ADMIN_PASSWORD must be at least 8 characters'),
    ADMIN_NAME: z.string().default('Administrador'),
    APP_TIMEZONE: z.string().default('America/Lima'),
    CORS_ORIGINS: z.string().default('http://localhost:4200'),
});
export function validateEnv(raw) {
    const result = envSchema.safeParse(raw);
    if (!result.success) {
        const details = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  ');
        throw new Error(`Invalid environment configuration:\n  ${details}`);
    }
    return result.data;
}
//# sourceMappingURL=env.js.map
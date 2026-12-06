import { z } from 'zod';
declare const envSchema: z.ZodObject<{
    NODE_ENV: z.ZodDefault<z.ZodEnum<{
        development: "development";
        production: "production";
        test: "test";
    }>>;
    PORT: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    DB_HOST: z.ZodDefault<z.ZodString>;
    DB_PORT: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    DB_USER: z.ZodString;
    DB_PASSWORD: z.ZodString;
    DB_NAME: z.ZodString;
    DB_SSL: z.ZodDefault<z.ZodCodec<z.ZodString, z.ZodBoolean>>;
    DB_ALLOW_PUBLIC_KEY_RETRIEVAL: z.ZodDefault<z.ZodCodec<z.ZodString, z.ZodBoolean>>;
    JWT_SECRET: z.ZodString;
    ADMIN_EMAIL: z.ZodEmail;
    ADMIN_PASSWORD: z.ZodString;
    ADMIN_NAME: z.ZodDefault<z.ZodString>;
    APP_TIMEZONE: z.ZodDefault<z.ZodString>;
    CORS_ORIGINS: z.ZodDefault<z.ZodString>;
}, z.core.$strip>;
export type Env = z.infer<typeof envSchema>;
export declare function validateEnv(raw: Record<string, unknown>): Env;
export {};

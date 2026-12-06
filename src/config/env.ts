import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().default(3000),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().int().default(3306),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string().min(1),
  /** Use TLS to the database. Recommended in production. */
  DB_SSL: z.stringbool().default(false),
  /** Local development only (Docker on localhost without TLS). */
  DB_ALLOW_PUBLIC_KEY_RETRIEVAL: z.stringbool().default(false),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  ADMIN_EMAIL: z.email(),
  ADMIN_PASSWORD: z.string().min(8, 'ADMIN_PASSWORD must be at least 8 characters'),
  ADMIN_NAME: z.string().default('Administrador'),
  APP_TIMEZONE: z.string().default('America/Lima'),
  /** Comma separated list of allowed web origins, e.g. http://localhost:4200 */
  CORS_ORIGINS: z.string().default('http://localhost:4200'),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  ');
    throw new Error(`Invalid environment configuration:\n  ${details}`);
  }
  return result.data;
}

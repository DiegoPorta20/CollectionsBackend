import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../../config/env.js';
import { AuthService } from './auth.service.js';

/** Creates the single admin user from ADMIN_EMAIL / ADMIN_PASSWORD the first time the app starts. */
@Injectable()
export class AdminSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeeder.name);

  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const created = await this.auth.ensureAdmin({
      email: this.config.get('ADMIN_EMAIL', { infer: true }),
      password: this.config.get('ADMIN_PASSWORD', { infer: true }),
      name: this.config.get('ADMIN_NAME', { infer: true }),
    });
    if (created) this.logger.log('Admin user created. Change its password after the first sign-in.');
  }
}

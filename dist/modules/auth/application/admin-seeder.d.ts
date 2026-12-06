import { type OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../../config/env.js';
import { AuthService } from './auth.service.js';
export declare class AdminSeeder implements OnApplicationBootstrap {
    private readonly auth;
    private readonly config;
    private readonly logger;
    constructor(auth: AuthService, config: ConfigService<Env, true>);
    onApplicationBootstrap(): Promise<void>;
}

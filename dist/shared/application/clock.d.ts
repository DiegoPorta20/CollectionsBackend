import { ConfigService } from '@nestjs/config';
import { type DateOnly } from '../domain/date-only.js';
import type { Env } from '../../config/env.js';
export declare class Clock {
    private readonly config;
    constructor(config: ConfigService<Env, true>);
    now(): Date;
    today(override?: DateOnly): DateOnly;
}

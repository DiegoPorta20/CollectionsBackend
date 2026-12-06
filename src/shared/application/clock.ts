import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { todayIn, type DateOnly } from '../domain/date-only.js';
import type { Env } from '../../config/env.js';

@Injectable()
export class Clock {
  constructor(private readonly config: ConfigService<Env, true>) {}

  now(): Date {
    return new Date();
  }

  /** The caller's date when given (device local date), otherwise today in APP_TIMEZONE. */
  today(override?: DateOnly): DateOnly {
    return override ?? todayIn(this.config.get('APP_TIMEZONE', { infer: true }), this.now());
  }
}

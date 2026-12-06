import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { AuthService } from '../application/auth.service.js';
import type { User } from '../domain/user.js';
import { CurrentUser, Public } from './auth.decorators.js';

const loginSchema = z.object({ email: z.string().trim().max(190), password: z.string().min(1).max(200) });
const refreshSchema = z.object({ refreshToken: z.string().min(10).max(200) });
const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(200), newPassword: z.string().min(8).max(200) });

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: loginSchema }) body: z.infer<typeof loginSchema>) {
    return this.auth.login(body.email, body.password);
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body({ schema: refreshSchema }) body: z.infer<typeof refreshSchema>) {
    return this.auth.refresh(body.refreshToken);
  }

  /** Public: the refresh token in the body is the credential, so it works with an expired access token. */
  @Public()
  @Post('logout')
  @HttpCode(204)
  async logout(@Body({ schema: refreshSchema }) body: z.infer<typeof refreshSchema>) {
    await this.auth.logout(body.refreshToken);
  }

  @Get('me')
  me(@CurrentUser() user: User) {
    return user;
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('change-password')
  @HttpCode(200)
  changePassword(@CurrentUser() user: User, @Body({ schema: changePasswordSchema }) body: z.infer<typeof changePasswordSchema>) {
    return this.auth.changePassword(user.id, body.currentPassword, body.newPassword);
  }
}

var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { AuthService } from '../application/auth.service.js';
import { CurrentUser, Public } from './auth.decorators.js';
const loginSchema = z.object({ email: z.string().trim().max(190), password: z.string().min(1).max(200) });
const refreshSchema = z.object({ refreshToken: z.string().min(10).max(200) });
const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(200), newPassword: z.string().min(8).max(200) });
let AuthController = class AuthController {
    auth;
    constructor(auth) {
        this.auth = auth;
    }
    login(body) {
        return this.auth.login(body.email, body.password);
    }
    refresh(body) {
        return this.auth.refresh(body.refreshToken);
    }
    async logout(body) {
        await this.auth.logout(body.refreshToken);
    }
    me(user) {
        return user;
    }
    changePassword(user, body) {
        return this.auth.changePassword(user.id, body.currentPassword, body.newPassword);
    }
};
__decorate([
    Public(),
    Throttle({ default: { limit: 5, ttl: 60_000 } }),
    Post('login'),
    HttpCode(200),
    __param(0, Body({ schema: loginSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate([
    Public(),
    Throttle({ default: { limit: 20, ttl: 60_000 } }),
    Post('refresh'),
    HttpCode(200),
    __param(0, Body({ schema: refreshSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "refresh", null);
__decorate([
    Public(),
    Post('logout'),
    HttpCode(204),
    __param(0, Body({ schema: refreshSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    Get('me'),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "me", null);
__decorate([
    Throttle({ default: { limit: 5, ttl: 60_000 } }),
    Post('change-password'),
    HttpCode(200),
    __param(0, CurrentUser()),
    __param(1, Body({ schema: changePasswordSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "changePassword", null);
AuthController = __decorate([
    Controller('auth'),
    __metadata("design:paramtypes", [AuthService])
], AuthController);
export { AuthController };
//# sourceMappingURL=auth.controller.js.map
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AdminSeeder_1;
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service.js';
let AdminSeeder = AdminSeeder_1 = class AdminSeeder {
    auth;
    config;
    logger = new Logger(AdminSeeder_1.name);
    constructor(auth, config) {
        this.auth = auth;
        this.config = config;
    }
    async onApplicationBootstrap() {
        const created = await this.auth.ensureAdmin({
            email: this.config.get('ADMIN_EMAIL', { infer: true }),
            password: this.config.get('ADMIN_PASSWORD', { infer: true }),
            name: this.config.get('ADMIN_NAME', { infer: true }),
        });
        if (created)
            this.logger.log('Admin user created. Change its password after the first sign-in.');
    }
};
AdminSeeder = AdminSeeder_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [AuthService,
        ConfigService])
], AdminSeeder);
export { AdminSeeder };
//# sourceMappingURL=admin-seeder.js.map
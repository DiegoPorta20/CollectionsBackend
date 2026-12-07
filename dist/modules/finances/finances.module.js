var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { LoansModule } from '../loans/loans.module.js';
import { FinancesService } from './application/finances.service.js';
import { FinancesController } from './presentation/finances.controller.js';
let FinancesModule = class FinancesModule {
};
FinancesModule = __decorate([
    Module({
        imports: [LoansModule],
        controllers: [FinancesController],
        providers: [FinancesService],
    })
], FinancesModule);
export { FinancesModule };
//# sourceMappingURL=finances.module.js.map
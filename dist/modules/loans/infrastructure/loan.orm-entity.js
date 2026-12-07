var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, PrimaryColumn } from 'typeorm';
import { centsTransformer, decimalNumberTransformer } from '../../../shared/infrastructure/database/transformers.js';
const money = { type: 'decimal', precision: 14, scale: 2, transformer: centsTransformer };
let LoanOrmEntity = class LoanOrmEntity {
    id;
    clientId;
    principal;
    interestRate;
    frequency;
    installmentsCount;
    startDate;
    firstDueDate;
    interestAmount;
    totalAmount;
    lateFeePerInstallment;
    notes;
    createdAt;
    updatedAt;
    deletedAt;
    syncedAt;
};
__decorate([
    PrimaryColumn({ type: 'char', length: 36 }),
    __metadata("design:type", String)
], LoanOrmEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'client_id', type: 'char', length: 36 }),
    __metadata("design:type", String)
], LoanOrmEntity.prototype, "clientId", void 0);
__decorate([
    Column(money),
    __metadata("design:type", Number)
], LoanOrmEntity.prototype, "principal", void 0);
__decorate([
    Column({ name: 'interest_rate', type: 'decimal', precision: 6, scale: 2, transformer: decimalNumberTransformer }),
    __metadata("design:type", Number)
], LoanOrmEntity.prototype, "interestRate", void 0);
__decorate([
    Column({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], LoanOrmEntity.prototype, "frequency", void 0);
__decorate([
    Column({ name: 'installments_count', type: 'int' }),
    __metadata("design:type", Number)
], LoanOrmEntity.prototype, "installmentsCount", void 0);
__decorate([
    Column({ name: 'start_date', type: 'date' }),
    __metadata("design:type", String)
], LoanOrmEntity.prototype, "startDate", void 0);
__decorate([
    Column({ name: 'first_due_date', type: 'date' }),
    __metadata("design:type", String)
], LoanOrmEntity.prototype, "firstDueDate", void 0);
__decorate([
    Column({ name: 'interest_amount', ...money }),
    __metadata("design:type", Number)
], LoanOrmEntity.prototype, "interestAmount", void 0);
__decorate([
    Column({ name: 'total_amount', ...money }),
    __metadata("design:type", Number)
], LoanOrmEntity.prototype, "totalAmount", void 0);
__decorate([
    Column({ name: 'late_fee_per_installment', ...money }),
    __metadata("design:type", Number)
], LoanOrmEntity.prototype, "lateFeePerInstallment", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], LoanOrmEntity.prototype, "notes", void 0);
__decorate([
    Column({ name: 'created_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], LoanOrmEntity.prototype, "createdAt", void 0);
__decorate([
    Column({ name: 'updated_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], LoanOrmEntity.prototype, "updatedAt", void 0);
__decorate([
    Column({ name: 'deleted_at', type: 'datetime', precision: 3, nullable: true }),
    __metadata("design:type", Object)
], LoanOrmEntity.prototype, "deletedAt", void 0);
__decorate([
    Column({ name: 'synced_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], LoanOrmEntity.prototype, "syncedAt", void 0);
LoanOrmEntity = __decorate([
    Entity('loans')
], LoanOrmEntity);
export { LoanOrmEntity };
let PaymentOrmEntity = class PaymentOrmEntity {
    id;
    loanId;
    amount;
    lateFee;
    paidAt;
    note;
    createdAt;
    updatedAt;
    deletedAt;
    syncedAt;
};
__decorate([
    PrimaryColumn({ type: 'char', length: 36 }),
    __metadata("design:type", String)
], PaymentOrmEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'loan_id', type: 'char', length: 36 }),
    __metadata("design:type", String)
], PaymentOrmEntity.prototype, "loanId", void 0);
__decorate([
    Column(money),
    __metadata("design:type", Number)
], PaymentOrmEntity.prototype, "amount", void 0);
__decorate([
    Column({ name: 'late_fee', ...money }),
    __metadata("design:type", Number)
], PaymentOrmEntity.prototype, "lateFee", void 0);
__decorate([
    Column({ name: 'paid_at', type: 'date' }),
    __metadata("design:type", String)
], PaymentOrmEntity.prototype, "paidAt", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], PaymentOrmEntity.prototype, "note", void 0);
__decorate([
    Column({ name: 'created_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], PaymentOrmEntity.prototype, "createdAt", void 0);
__decorate([
    Column({ name: 'updated_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], PaymentOrmEntity.prototype, "updatedAt", void 0);
__decorate([
    Column({ name: 'deleted_at', type: 'datetime', precision: 3, nullable: true }),
    __metadata("design:type", Object)
], PaymentOrmEntity.prototype, "deletedAt", void 0);
__decorate([
    Column({ name: 'synced_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], PaymentOrmEntity.prototype, "syncedAt", void 0);
PaymentOrmEntity = __decorate([
    Entity('payments')
], PaymentOrmEntity);
export { PaymentOrmEntity };
//# sourceMappingURL=loan.orm-entity.js.map
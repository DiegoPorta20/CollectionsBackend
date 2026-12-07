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
import { centsTransformer } from '../../../shared/infrastructure/database/transformers.js';
let MovementOrmEntity = class MovementOrmEntity {
    id;
    type;
    amount;
    date;
    description;
    createdAt;
    updatedAt;
    deletedAt;
    syncedAt;
};
__decorate([
    PrimaryColumn({ type: 'char', length: 36 }),
    __metadata("design:type", String)
], MovementOrmEntity.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], MovementOrmEntity.prototype, "type", void 0);
__decorate([
    Column({ type: 'decimal', precision: 14, scale: 2, transformer: centsTransformer }),
    __metadata("design:type", Number)
], MovementOrmEntity.prototype, "amount", void 0);
__decorate([
    Column({ type: 'date' }),
    __metadata("design:type", String)
], MovementOrmEntity.prototype, "date", void 0);
__decorate([
    Column({ type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], MovementOrmEntity.prototype, "description", void 0);
__decorate([
    Column({ name: 'created_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], MovementOrmEntity.prototype, "createdAt", void 0);
__decorate([
    Column({ name: 'updated_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], MovementOrmEntity.prototype, "updatedAt", void 0);
__decorate([
    Column({ name: 'deleted_at', type: 'datetime', precision: 3, nullable: true }),
    __metadata("design:type", Object)
], MovementOrmEntity.prototype, "deletedAt", void 0);
__decorate([
    Column({ name: 'synced_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], MovementOrmEntity.prototype, "syncedAt", void 0);
MovementOrmEntity = __decorate([
    Entity('movements')
], MovementOrmEntity);
export { MovementOrmEntity };
//# sourceMappingURL=movement.orm-entity.js.map
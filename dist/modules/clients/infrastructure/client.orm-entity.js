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
let ClientOrmEntity = class ClientOrmEntity {
    id;
    fullName;
    phone;
    documentId;
    address;
    notes;
    createdAt;
    updatedAt;
    deletedAt;
    syncedAt;
};
__decorate([
    PrimaryColumn({ type: 'char', length: 36 }),
    __metadata("design:type", String)
], ClientOrmEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'full_name', type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], ClientOrmEntity.prototype, "fullName", void 0);
__decorate([
    Column({ type: 'varchar', length: 30, nullable: true }),
    __metadata("design:type", Object)
], ClientOrmEntity.prototype, "phone", void 0);
__decorate([
    Column({ name: 'document_id', type: 'varchar', length: 30, nullable: true }),
    __metadata("design:type", Object)
], ClientOrmEntity.prototype, "documentId", void 0);
__decorate([
    Column({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", Object)
], ClientOrmEntity.prototype, "address", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], ClientOrmEntity.prototype, "notes", void 0);
__decorate([
    Column({ name: 'created_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], ClientOrmEntity.prototype, "createdAt", void 0);
__decorate([
    Column({ name: 'updated_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], ClientOrmEntity.prototype, "updatedAt", void 0);
__decorate([
    Column({ name: 'deleted_at', type: 'datetime', precision: 3, nullable: true }),
    __metadata("design:type", Object)
], ClientOrmEntity.prototype, "deletedAt", void 0);
__decorate([
    Column({ name: 'synced_at', type: 'datetime', precision: 3 }),
    __metadata("design:type", Date)
], ClientOrmEntity.prototype, "syncedAt", void 0);
ClientOrmEntity = __decorate([
    Entity('clients')
], ClientOrmEntity);
export { ClientOrmEntity };
//# sourceMappingURL=client.orm-entity.js.map
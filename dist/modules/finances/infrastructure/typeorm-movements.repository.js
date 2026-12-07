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
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, IsNull, LessThanOrEqual, MoreThan, MoreThanOrEqual, Repository } from 'typeorm';
import { syncWindowStart } from '../../../shared/infrastructure/database/sync-window.js';
import { MovementsRepository } from '../domain/movement.js';
import { MovementOrmEntity } from './movement.orm-entity.js';
let TypeOrmMovementsRepository = class TypeOrmMovementsRepository extends MovementsRepository {
    repo;
    constructor(repo) {
        super();
        this.repo = repo;
    }
    async list(range = {}) {
        const where = { deletedAt: IsNull() };
        if (range.from && range.to)
            where.date = Between(range.from, range.to);
        else if (range.from)
            where.date = MoreThanOrEqual(range.from);
        else if (range.to)
            where.date = LessThanOrEqual(range.to);
        const rows = await this.repo.find({ where, order: { date: 'DESC', createdAt: 'DESC' } });
        return rows.map(toDomain);
    }
    async findById(id, options) {
        const row = await this.repo.findOneBy(options?.withDeleted ? { id } : { id, deletedAt: IsNull() });
        return row ? toDomain(row) : null;
    }
    async save(movement) {
        await this.repo.upsert({ ...movement, syncedAt: new Date() }, ['id']);
    }
    async changedSince(since) {
        const rows = since ? await this.repo.findBy({ syncedAt: MoreThan(syncWindowStart(since)) }) : await this.repo.find();
        return rows.map(toDomain);
    }
};
TypeOrmMovementsRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(MovementOrmEntity)),
    __metadata("design:paramtypes", [Repository])
], TypeOrmMovementsRepository);
export { TypeOrmMovementsRepository };
function toDomain(row) {
    const { syncedAt: _syncedAt, ...movement } = row;
    return { ...movement };
}
//# sourceMappingURL=typeorm-movements.repository.js.map
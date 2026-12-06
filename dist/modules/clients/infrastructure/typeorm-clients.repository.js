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
import { Brackets, In, IsNull, MoreThan, Repository } from 'typeorm';
import { syncWindowStart } from '../../../shared/infrastructure/database/sync-window.js';
import { ClientsRepository } from '../domain/client.js';
import { ClientOrmEntity } from './client.orm-entity.js';
let TypeOrmClientsRepository = class TypeOrmClientsRepository extends ClientsRepository {
    repo;
    constructor(repo) {
        super();
        this.repo = repo;
    }
    async list(search) {
        const query = this.repo.createQueryBuilder('c').where('c.deleted_at IS NULL').orderBy('c.full_name', 'ASC');
        const term = search?.trim();
        if (term) {
            const like = `%${term.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
            query.andWhere(new Brackets((qb) => qb.where('c.full_name LIKE :like', { like }).orWhere('c.phone LIKE :like', { like }).orWhere('c.document_id LIKE :like', { like })));
        }
        return (await query.getMany()).map(toDomain);
    }
    async findById(id, options) {
        const row = await this.repo.findOneBy(options?.withDeleted ? { id } : { id, deletedAt: IsNull() });
        return row ? toDomain(row) : null;
    }
    async findByIds(ids) {
        if (ids.length === 0)
            return [];
        return (await this.repo.findBy({ id: In(ids) })).map(toDomain);
    }
    async save(client) {
        await this.repo.upsert({ ...client, syncedAt: new Date() }, ['id']);
    }
    async changedSince(since) {
        const rows = since ? await this.repo.findBy({ syncedAt: MoreThan(syncWindowStart(since)) }) : await this.repo.find();
        return rows.map(toDomain);
    }
};
TypeOrmClientsRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(ClientOrmEntity)),
    __metadata("design:paramtypes", [Repository])
], TypeOrmClientsRepository);
export { TypeOrmClientsRepository };
function toDomain(row) {
    return {
        id: row.id,
        fullName: row.fullName,
        phone: row.phone,
        documentId: row.documentId,
        address: row.address,
        notes: row.notes,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        deletedAt: row.deletedAt,
    };
}
//# sourceMappingURL=typeorm-clients.repository.js.map
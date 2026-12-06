import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, IsNull, MoreThan, Repository } from 'typeorm';
import { syncWindowStart } from '../../../shared/infrastructure/database/sync-window.js';
import { ClientsRepository, type Client } from '../domain/client.js';
import { ClientOrmEntity } from './client.orm-entity.js';

@Injectable()
export class TypeOrmClientsRepository extends ClientsRepository {
  constructor(@InjectRepository(ClientOrmEntity) private readonly repo: Repository<ClientOrmEntity>) {
    super();
  }

  async list(search?: string): Promise<Client[]> {
    const query = this.repo.createQueryBuilder('c').where('c.deleted_at IS NULL').orderBy('c.full_name', 'ASC');
    const term = search?.trim();
    if (term) {
      const like = `%${term.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
      query.andWhere(
        new Brackets((qb) =>
          qb.where('c.full_name LIKE :like', { like }).orWhere('c.phone LIKE :like', { like }).orWhere('c.document_id LIKE :like', { like }),
        ),
      );
    }
    return (await query.getMany()).map(toDomain);
  }

  async findById(id: string, options?: { withDeleted?: boolean }): Promise<Client | null> {
    const row = await this.repo.findOneBy(options?.withDeleted ? { id } : { id, deletedAt: IsNull() });
    return row ? toDomain(row) : null;
  }

  async findByIds(ids: string[]): Promise<Client[]> {
    if (ids.length === 0) return [];
    return (await this.repo.findBy({ id: In(ids) })).map(toDomain);
  }

  async save(client: Client): Promise<void> {
    await this.repo.upsert({ ...client, syncedAt: new Date() }, ['id']);
  }

  async changedSince(since: Date | null): Promise<Client[]> {
    const rows = since ? await this.repo.findBy({ syncedAt: MoreThan(syncWindowStart(since)) }) : await this.repo.find();
    return rows.map(toDomain);
  }
}

function toDomain(row: ClientOrmEntity): Client {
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

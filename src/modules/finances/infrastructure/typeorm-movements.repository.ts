import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, IsNull, LessThanOrEqual, MoreThan, MoreThanOrEqual, Repository, type FindOptionsWhere } from 'typeorm';
import { syncWindowStart } from '../../../shared/infrastructure/database/sync-window.js';
import { MovementsRepository, type Movement } from '../domain/movement.js';
import { MovementOrmEntity } from './movement.orm-entity.js';

@Injectable()
export class TypeOrmMovementsRepository extends MovementsRepository {
  constructor(@InjectRepository(MovementOrmEntity) private readonly repo: Repository<MovementOrmEntity>) {
    super();
  }

  async list(range: { from?: string; to?: string } = {}): Promise<Movement[]> {
    const where: FindOptionsWhere<MovementOrmEntity> = { deletedAt: IsNull() };
    if (range.from && range.to) where.date = Between(range.from, range.to);
    else if (range.from) where.date = MoreThanOrEqual(range.from);
    else if (range.to) where.date = LessThanOrEqual(range.to);
    const rows = await this.repo.find({ where, order: { date: 'DESC', createdAt: 'DESC' } });
    return rows.map(toDomain);
  }

  async findById(id: string, options?: { withDeleted?: boolean }): Promise<Movement | null> {
    const row = await this.repo.findOneBy(options?.withDeleted ? { id } : { id, deletedAt: IsNull() });
    return row ? toDomain(row) : null;
  }

  async save(movement: Movement): Promise<void> {
    await this.repo.upsert({ ...movement, syncedAt: new Date() }, ['id']);
  }

  async changedSince(since: Date | null): Promise<Movement[]> {
    const rows = since ? await this.repo.findBy({ syncedAt: MoreThan(syncWindowStart(since)) }) : await this.repo.find();
    return rows.map(toDomain);
  }
}

function toDomain(row: MovementOrmEntity): Movement {
  const { syncedAt: _syncedAt, ...movement } = row;
  return { ...movement };
}

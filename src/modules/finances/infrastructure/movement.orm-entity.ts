import { Column, Entity, PrimaryColumn } from 'typeorm';
import { centsTransformer } from '../../../shared/infrastructure/database/transformers.js';
import type { MovementType } from '../domain/movement.js';

@Entity('movements')
export class MovementOrmEntity {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 10 })
  type: MovementType;

  @Column({ type: 'decimal', precision: 14, scale: 2, transformer: centsTransformer })
  amount: number;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'varchar', length: 150 })
  description: string;

  @Column({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt: Date;

  @Column({ name: 'deleted_at', type: 'datetime', precision: 3, nullable: true })
  deletedAt: Date | null;

  /** Server time of the last write. Drives incremental sync. */
  @Column({ name: 'synced_at', type: 'datetime', precision: 3 })
  syncedAt: Date;
}

import type { DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';

/** Money that comes in or goes out outside the lending business ("Yape Percy", "luz", "alquiler"). */
export const MOVEMENT_TYPES = ['INCOME', 'EXPENSE'] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export interface Movement {
  id: string;
  type: MovementType;
  amount: Cents;
  date: DateOnly;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

/** Persistence port. Implemented in infrastructure; the application layer depends only on this. */
export abstract class MovementsRepository {
  /** Not deleted, newest date first. */
  abstract list(range?: { from?: DateOnly; to?: DateOnly }): Promise<Movement[]>;
  abstract findById(id: string, options?: { withDeleted?: boolean }): Promise<Movement | null>;
  /** Inserts or replaces the whole row. */
  abstract save(movement: Movement): Promise<void>;
  /** Rows written since the given server time, deleted ones included. */
  abstract changedSince(since: Date | null): Promise<Movement[]>;
}

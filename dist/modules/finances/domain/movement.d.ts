import type { DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
export declare const MOVEMENT_TYPES: readonly ["INCOME", "EXPENSE"];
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
export declare abstract class MovementsRepository {
    abstract list(range?: {
        from?: DateOnly;
        to?: DateOnly;
    }): Promise<Movement[]>;
    abstract findById(id: string, options?: {
        withDeleted?: boolean;
    }): Promise<Movement | null>;
    abstract save(movement: Movement): Promise<void>;
    abstract changedSince(since: Date | null): Promise<Movement[]>;
}

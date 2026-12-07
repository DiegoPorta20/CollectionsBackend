import type { MovementType } from '../domain/movement.js';
export declare class MovementOrmEntity {
    id: string;
    type: MovementType;
    amount: number;
    date: string;
    description: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    syncedAt: Date;
}

import { Repository } from 'typeorm';
import { MovementsRepository, type Movement } from '../domain/movement.js';
import { MovementOrmEntity } from './movement.orm-entity.js';
export declare class TypeOrmMovementsRepository extends MovementsRepository {
    private readonly repo;
    constructor(repo: Repository<MovementOrmEntity>);
    list(range?: {
        from?: string;
        to?: string;
    }): Promise<Movement[]>;
    findById(id: string, options?: {
        withDeleted?: boolean;
    }): Promise<Movement | null>;
    save(movement: Movement): Promise<void>;
    changedSince(since: Date | null): Promise<Movement[]>;
}

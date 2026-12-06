import { Repository } from 'typeorm';
import { ClientsRepository, type Client } from '../domain/client.js';
import { ClientOrmEntity } from './client.orm-entity.js';
export declare class TypeOrmClientsRepository extends ClientsRepository {
    private readonly repo;
    constructor(repo: Repository<ClientOrmEntity>);
    list(search?: string): Promise<Client[]>;
    findById(id: string, options?: {
        withDeleted?: boolean;
    }): Promise<Client | null>;
    findByIds(ids: string[]): Promise<Client[]>;
    save(client: Client): Promise<void>;
    changedSince(since: Date | null): Promise<Client[]>;
}

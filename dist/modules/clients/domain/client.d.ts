export interface Client {
    id: string;
    fullName: string;
    phone: string | null;
    documentId: string | null;
    address: string | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
export declare abstract class ClientsRepository {
    abstract list(search?: string): Promise<Client[]>;
    abstract findById(id: string, options?: {
        withDeleted?: boolean;
    }): Promise<Client | null>;
    abstract findByIds(ids: string[]): Promise<Client[]>;
    abstract save(client: Client): Promise<void>;
    abstract changedSince(since: Date | null): Promise<Client[]>;
}

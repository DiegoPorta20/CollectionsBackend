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

/** Persistence port. Implemented in infrastructure; the application layer depends only on this. */
export abstract class ClientsRepository {
  /** Not deleted, ordered by name. */
  abstract list(search?: string): Promise<Client[]>;
  abstract findById(id: string, options?: { withDeleted?: boolean }): Promise<Client | null>;
  abstract findByIds(ids: string[]): Promise<Client[]>;
  /** Inserts or replaces the whole row. */
  abstract save(client: Client): Promise<void>;
  /** Rows written since the given server time, deleted ones included. */
  abstract changedSince(since: Date | null): Promise<Client[]>;
}

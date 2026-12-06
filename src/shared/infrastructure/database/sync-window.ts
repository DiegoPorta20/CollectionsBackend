/**
 * Overlap applied to incremental sync queries so a row written by a request that committed slightly after
 * the previous sync's serverTime is not missed. Clients upsert idempotently, so repeats are harmless.
 */
export const SYNC_OVERLAP_MS = 5_000;

export function syncWindowStart(since: Date): Date {
  return new Date(since.getTime() - SYNC_OVERLAP_MS);
}

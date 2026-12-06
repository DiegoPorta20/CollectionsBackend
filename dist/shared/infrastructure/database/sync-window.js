export const SYNC_OVERLAP_MS = 5_000;
export function syncWindowStart(since) {
    return new Date(since.getTime() - SYNC_OVERLAP_MS);
}
//# sourceMappingURL=sync-window.js.map
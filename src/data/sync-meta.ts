// Reads src/data/sync-meta.json when `npm run sync` has produced it. The file is generated and committed.
export interface SyncMeta {
  commit: string;
  tag: string | null;
  /** Branch of the wsrv checkout that was synced (release tags live on main, so a tag is often not an ancestor). */
  branch: string | null;
  syncedAt: string;
  counts: { lessons: number; adrs: number; docs: number; commits: number; authors: number };
  /** ISO dates (YYYY-MM-DD) of the first commit that added each lesson file, keyed by slug. */
  lessonDates?: Record<string, string>;
}

const found = import.meta.glob<{ default: SyncMeta }>('./sync-meta.json', { eager: true });

export const syncMeta: SyncMeta | null = Object.values(found)[0]?.default ?? null;

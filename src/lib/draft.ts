import type { Level, Stop } from './plan.ts';

/** The plan carried from the planner to the request form, kept only for this browser tab. */
export interface Draft { stops: Stop[]; level: Level; guide: boolean; people: number; low: number; high: number }
const KEY = 'susambil.plan';

export function saveDraft(draft: Draft) { try { sessionStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* storage is off */ } }
export function clearDraft() { try { sessionStorage.removeItem(KEY); } catch { /* storage is off */ } }
export function loadDraft(): Draft | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    return Array.isArray(draft?.stops) && draft.stops.length ? draft : null;
  } catch { return null; }
}

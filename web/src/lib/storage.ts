import type { Position } from "../../shared/game";

// The previous level selector had unrelated puzzles and a different save key.
const KEY = "pratt-campaign-v1";
export type Save = { history: Position[]; position?: Position; finished?: boolean };
let session: Save = { history: [] };
let memoryOnly = false;

export function readSave(): Save {
  if (memoryOnly) return session;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (Array.isArray(data?.history)) return data;
    }
  } catch {
    // Keep playing in memory if storage is disabled or the data isn't JSON.
  }
  return session;
}

export function writeSave(save: Save) {
  session = save;
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Some browsers allow reads but reject writes.
    memoryOnly = true;
  }
}

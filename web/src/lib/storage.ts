// Bump this when puzzle content is replaced so old solved state does not leak.
const SOLVED_KEY = "pratt-puzzle-solved-v3-batch2";

type SolvedMap = Record<string, true>;

export function readSolvedPuzzles(): SolvedMap {
  try {
    const raw = localStorage.getItem(SOLVED_KEY);
    const parsed = raw && JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Storage may be unavailable or contain invalid JSON.
  }
  return {};
}

export function markPuzzleSolved(id: number): void {
  const solved = readSolvedPuzzles();
  if (solved[id] === true) return;
  solved[id] = true;
  try {
    localStorage.setItem(SOLVED_KEY, JSON.stringify(solved));
  } catch {
    // Completing a puzzle should still work when storage is disabled or full.
  }
}

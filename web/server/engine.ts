import { execFile } from "node:child_process";
import { promisify } from "node:util";

import type { PuzzleRecord } from "./puzzles.js";

const exec = promisify(execFile);

export function createEvaluator(executable: string) {
  // Only catalog puzzles and validated permutations reach here (24 orders per puzzle).
  const results = new Map<string, Promise<string>>();

  return (puzzle: PuzzleRecord, order: string) => {
    const key = `${puzzle.id}:${order}`;
    const cached = results.get(key);
    if (cached) return cached;

    // Share in-flight work too, but allow retries after an engine failure.
    const pending = exec(executable, [puzzle.expression, order])
      .then(({ stdout }) => stdout.trim())
      .catch((error) => {
        results.delete(key);
        throw error;
      });
    results.set(key, pending);
    return pending;
  };
}

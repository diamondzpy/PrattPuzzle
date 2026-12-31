import { execFile, spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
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

const executable = fileURLToPath(new URL("../../engine/build/pratt_eval", import.meta.url));

export async function runBatch(lines: string[]) {
  const child = spawn(executable, ["--batch"]);
  let output = "", error = "";
  child.stdout.setEncoding("utf8").on("data", chunk => output += chunk);
  child.stderr.setEncoding("utf8").on("data", chunk => error += chunk);
  child.stdin.on("error", err => { error += err.message; });
  const done = once(child, "close");
  child.stdin.end(lines.join("\n") + "\n");
  const [code] = await done;
  const values = output.trimEnd().split("\n");
  if (code !== 0 || values.length !== lines.length) throw new Error(error || "Incomplete engine output");
  return values;
}

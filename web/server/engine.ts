import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { definitions, groupPair, positionKey, type Level, type Position } from "../shared/game.js";

const root = fileURLToPath(new URL("../", import.meta.url));
export const webDir = path.basename(root) === "dist-server" ? path.dirname(root) : root;
const executable = path.resolve(webDir, "../engine/build/pratt_eval");

function permutations(chars: string): string[] {
  if (!chars) return [""];
  return [...chars].flatMap(c => permutations(chars.replace(c, "")).map(tail => c + tail));
}

function slotValues(choices: string, size: number): string[] {
  if (!size) return [""];
  return [...choices].flatMap(c => slotValues(choices, size - 1).map(tail => c + tail));
}

export function ordersAfterMove(order: string) {
  const next = new Set<string>();
  for (const op of order) {
    const rest = order.replace(op, "");
    for (let i = 0; i < order.length; i++) next.add(rest.slice(0, i) + op + rest.slice(i));
  }
  next.delete(order);
  return next;
}

function reachable(order: string, limit: number) {
  const paths = new Map<string, string[]>([[order, []]]);
  for (const [from, moves] of paths) {
    if (moves.length >= limit) continue;
    for (const to of ordersAfterMove(from)) {
      if (!paths.has(to)) paths.set(to, [...moves, to]);
    }
  }
  return paths;
}

function positions(level: Level) {
  const { initial, fixed, choices, locked, limit } = level;
  const paths = limit ? reachable(initial.order, limit) : undefined;
  const orders = fixed === "operators" ? [initial.order] : permutations(initial.order);
  const palettes = fixed === "colors" ? [initial.colors] : permutations(initial.colors);
  const formulas = slotValues(choices ?? "", initial.slots.length);
  const ties = level.allowTie ? initial.order.length - 1 : 0;
  const groups = level.allowGroup ? level.rows[0].expression.split(/[+*/%&@-]/).length - 1 : 0;
  const positions: Position[] = [];
  for (const order of orders) {
    if (paths && !paths.has(order)) continue;
    if (locked && order.indexOf(locked) !== initial.order.indexOf(locked)) continue;
    for (const colors of palettes)
      for (const slots of formulas)
        for (let tie = -1; tie < ties; tie++)
          for (let group = -1; group < groups; group++)
            for (const right of level.allowRight ? [false, true] : [false]) {
              positions.push({ order, colors, slots, tie, group, right, moves: paths?.get(order) ?? [] });
            }
  }
  return positions;
}

export function records(level: Level, state: Position) {
  const { order, colors, slots, right, tie, group } = state;
  const priority = tie < 0 ? order : order.slice(0, tie + 1) + "=" + order.slice(tie + 1);
  return level.rows.map(({ expression, paint }) => [
    groupPair(expression, group), priority, paint, colors, ...definitions(level, slots), right ? "R" : "L"
  ].join("\t"));
}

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

export type Evaluation = { position: Position; results: string[]; solved: boolean };

// Evaluate the finite state space once per level, in one native process.
// Client input is only ever used to look up an existing state.
export async function compileLevel(level: Level) {
  const states = positions(level);
  const values = await runBatch(states.flatMap(state => records(level, state)));
  const table = new Map<string, Evaluation>();
  states.forEach((position, i) => {
    const results = values.slice(i * level.rows.length, (i + 1) * level.rows.length);
    const solved = results.every((value, row) => value === level.rows[row].target);
    table.set(positionKey(position), { position, results, solved });
  });
  return table;
}

export function validMoves(level: Level, state: Position) {
  if (!Array.isArray(state.moves)) return false;
  if (!level.limit) return state.moves.length === 0;
  if (state.moves.length > level.limit) return false;
  let order = level.initial.order;
  for (const next of state.moves) {
    if (!ordersAfterMove(order).has(next)) return false;
    order = next;
  }
  return order === state.order;
}

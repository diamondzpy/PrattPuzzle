import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { compileLevel, runBatch, validMoves } from "../server/engine.js";
import { positionKey } from "../shared/game.js";
import { LEVELS } from "../server/puzzles.js";

const executable = fileURLToPath(new URL("../../engine/build/pratt_eval", import.meta.url));

function run(expression: string, order = "*,/,+,-") {
  return execFileSync(executable, [expression, order], {
    encoding: "utf8",
    stdio: "pipe"
  }).trim();
}

test("precedence, left associativity and reduced fractions", () => {
  assert.equal(run("2 + 3 * 4"), "14");
  assert.equal(run("2 + 3 * 4", "+,-,*,/"), "20");
  assert.equal(run("20-8-4"), "8");
  assert.equal(run("20/8/4"), "5/8");
  assert.equal(run("1/2+1/6"), "2/3");
  assert.equal(run("2/3-7", "-,/,*,+"), "-1/2");
});

test("invalid expressions and orders fail", () => {
  for (const expression of ["", "4+", "1 2", "(1+2)", "3^2", "2/0", "9223372036854775808"]) {
    assert.throws(() => run(expression), /Error:/);
  }
  for (const order of ["*,/,+,+", "*,/,+", "*,/,+,^", "*,/,+,-,", "*:/,+,-"]) {
    assert.throws(() => run("2+3", order), /Error:/);
  }
});

test("color dominates symbol, then symbols break ties within one color", async () => {
  assert.deepEqual(await runBatch([
    "8*3+2\t*+\tGB\tBG",
    "8*3+2\t*+\tGB\tGB",
    "8*3+2\t*+\tBB\tBG",
    "8*3+2\t+*\tBB\tBG",
    "20-8-3\t-\tGB\tBG"
  ]), ["40", "26", "26", "40", "15"]);
});

test("level 21 distinguishes all six palettes and preserves previously saved wins", async () => {
  const level = LEVELS[20];
  const table = await compileLevel(level);
  const previousWin = { ...level.initial, order: "*/+-", colors: "BVG" };
  assert(table.get(positionKey(previousWin))?.solved);
  assert.equal(table.size, 6);
  assert.equal(new Set([...table.values()].map(entry => entry.results[0])).size, 6);
});

test("definitions, exact fractions, modulus, grouping, unary operators and ties", async () => {
  assert.deepEqual(await runBatch([
    "3&4+2\t+&\t\t\ta+2*b",
    "2&3@4\t@&\t\t\t2*a+b\ta*b-1",
    "3&4\t&\t\t\t(a+b)/2",
    "17%5\t%", "(2-9)%5\t%-", "3%0\t%", "1/2%3\t/%", "4/0\t/",
    "20-8-3\t-\t\t\t\t\tR", "30-13%5-2\t%=-", "(2+3)*4\t*+",
    "4!\t+", "~3+|(2-6)\t+-", "9223372036854775807+1\t+"
  ]), ["15", "15", "7/2", "2", "3", "Undefined", "Undefined", "Undefined",
    "15", "0", "20", "24", "1", "Undefined"]);
});

test("every level starts unsolved, has a solution and needs its new mechanics", async () => {
  let total = 0;
  for (const level of LEVELS) {
    const table = await compileLevel(level);
    total += table.size;
    const initial = table.get(positionKey(level.initial));
    assert(initial && !initial.solved && !initial.results.includes("Undefined"), `Start of ${level.id}`);
    const wins = [...table.values()].filter(entry => entry.solved);
    assert(wins.length, `No solution for ${level.id}`);
    if (level.rows.length > 1) {
      level.rows.forEach(({ target }, i) => {
        const matching = [...table.values()].filter(s => s.results[i] === target);
        assert(matching.length > wins.length, `Level ${level.id} can ignore the other target`);
      });
    }
    for (const { position: win } of wins) {
      assert(validMoves(level, win));
      for (const key of ["order", "colors", "slots", "right", "tie", "group"] as const) {
        if ([...table.values()].some(s => s.position[key] !== level.initial[key])) {
          assert.notEqual(win[key], level.initial[key], `Level ${level.id} bypasses ${key}`);
        }
      }
    }
  }
  console.log(`Checked ${total} legal positions across ${LEVELS.length} levels`);
});

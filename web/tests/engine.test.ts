import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { createEvaluator } from "../server/engine.js";
import { PUZZLES } from "../server/puzzles.js";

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

test("concurrent evaluations share work, successes persist and failures can retry", async () => {
  const evaluate = createEvaluator(executable);
  const puzzle = PUZZLES[0];
  const target = evaluate(puzzle, puzzle.solutionOrder);
  assert.equal(evaluate(puzzle, puzzle.solutionOrder), target);
  assert.equal(await target, "30");
  assert.equal(evaluate(puzzle, puzzle.solutionOrder), target);
  assert.equal(await evaluate(puzzle, "*,/,+,-"), "-9647/333");

  const failed = evaluate(puzzle, "invalid");
  await assert.rejects(failed);
  const retry = evaluate(puzzle, "invalid");
  assert.notEqual(retry, failed);
  await assert.rejects(retry);
});

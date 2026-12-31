import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";

import { app } from "../server/app.js";
import { DEFAULT_ORDER, PUZZLES } from "../server/puzzles.js";

const server = app.listen(0, "127.0.0.1");
let base: string;

before(async () => {
  if (!server.listening) await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  base = `http://127.0.0.1:${address.port}/api`;
});

after(() => server.close());

function evaluate(puzzleId: unknown, order: unknown) {
  return fetch(`${base}/eval`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ puzzleId, order })
  });
}

test("catalog and puzzle details keep solutions private and playable", async () => {
  const summaries = await (await fetch(`${base}/puzzles`)).json();
  assert.deepEqual(summaries, PUZZLES.map(({ id, title }) => ({ id, title })));
  for (const { id, title, expression, solutionOrder } of PUZZLES) {
    const detail = await (await fetch(`${base}/puzzles/${id}`)).json();
    const { result } = await (await evaluate(id, solutionOrder.split(","))).json();
    assert.match(result, /^-?\d+(\/\d+)?$/);
    assert.deepEqual(detail, { id, title, expression, target: result, defaultOrder: DEFAULT_ORDER });
    const initial = await (await evaluate(id, detail.defaultOrder)).json();
    assert.notEqual(initial.result, result, `Puzzle ${id} already solved`);
  }
});

test("invalid ids and operator permutations are rejected", async () => {
  assert.equal((await fetch(`${base}/puzzles/1oops`)).status, 400);
  assert.equal((await fetch(`${base}/puzzles/9999`)).status, 404);
  assert.equal((await evaluate(9999, DEFAULT_ORDER)).status, 404);
  for (const id of [null, true, 1.5, [1]]) {
    assert.equal((await evaluate(id, DEFAULT_ORDER)).status, 400);
  }
  for (const order of [null, "*,/,+,-", ["+"], ["+", "+", "*", "/"], ["-", "^", "*", "/"]]) {
    assert.equal((await evaluate(1, order)).status, 400);
  }
});

import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";

import { app } from "../server/app.js";
import { compileLevel } from "../server/engine.js";
import { LEVELS } from "../server/puzzles.js";
import type { Position } from "../shared/game.js";

const server = app.listen(0, "127.0.0.1");
let base: string;

before(async () => {
  if (!server.listening) await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  base = `http://127.0.0.1:${address.port}/api`;
});

after(() => server.close());

function play(body: unknown) {
  return fetch(`${base}/play`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

test("only a valid sequence of wins can open the next level", async () => {
  const start = LEVELS[0].initial;
  assert.equal((await fetch(`${base}/puzzles/20`)).status, 404);
  assert.equal((await fetch(`${base}/dev/preview`, { method: "POST" })).status, 404);
  assert.equal((await play({ history: [], id: 4 })).status, 403);
  assert.equal((await play({ history: [start] })).status, 409);
  assert.equal((await play({ history: [null] })).status, 409);
  assert.equal((await play({ history: 52 })).status, 400);
  for (const change of [{ order: "++" }, { colors: "BG" }, { slots: "+" }, { group: 0 }, { tie: 0 }, { right: true }]) {
    assert.equal((await play({ history: [], position: { ...start, ...change } })).status, 400);
  }
  const history = [{ ...start, order: "+-" }, null];
  assert.deepEqual(await (await play({ history })).json(), { validThrough: 1 });
});

test("play the entire campaign through the API, including locks and finish", async () => {
  const history: Position[] = [];
  for (const level of LEVELS) {
    const current = await (await play({ history })).json();
    assert.deepEqual(current.level, level);
    if (level.id === 8) assert.deepEqual(current.hints, []);
    if (level.id === 9) assert.deepEqual(current.hints, ["modulo"]);
    if (level.id === 23) assert.deepEqual(current.hints, ["modulo", "paint", "palette"]);
    assert.equal(current.solved, false);
    const states = await compileLevel(level);
    const win = [...states.values()].find(state => state.solved);
    assert(win, `Unsolvable level ${level.id}`);
    const position = win.position;
    if (level.fixed && level.initial.colors) {
      const key = level.fixed === "colors" ? "colors" : "order";
      const invalid = { ...position, [key]: [...position[key]].reverse().join("") };
      assert.equal((await play({ history, position: invalid })).status, 400);
    }
    if (level.limit) {
      assert.equal((await play({ history, position: { ...position, moves: [] } })).status, 400);
      assert.equal((await play({ history, position: { ...position, moves: [position.order] } })).status, 400);
    }
    const response = await (await play({ history, position, id: level.id })).json();
    assert.equal(response.solved, true);
    assert.deepEqual(response.results, level.rows.map(r => r.target));
    history.push(position);
  }
  assert.deepEqual(await (await play({ history })).json(), { level: null, total: LEVELS.length });
});

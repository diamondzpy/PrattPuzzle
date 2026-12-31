import express, { type Response } from "express";
import path from "node:path";

import { positionKey, type Level, type Position } from "../shared/game.js";
import { compileLevel, validMoves, webDir } from "./engine.js";
import { LEVELS } from "./puzzles.js";

const cache = new Map<number, ReturnType<typeof compileLevel>>();

async function lookup(level: Level, position: Position) {
  if (!position || typeof position !== "object" || !validMoves(level, position)) return;
  let table = cache.get(level.id);
  if (!table) {
    table = compileLevel(level).catch(error => {
      cache.delete(level.id);
      throw error;
    });
    cache.set(level.id, table);
  }
  return (await table).get(positionKey(position));
}

export const app = express();
app.use(express.json());

async function sendTurn(res: Response, level: Level, position: Position = level.initial) {
  const evaluation = await lookup(level, position);
  if (!evaluation) {
    res.status(400).send("Invalid move.");
    return;
  }
  const { results, solved } = evaluation;
  const hints = LEVELS.slice(0, level.id).flatMap(({ intro }) =>
    intro && intro !== "start" && intro !== "four" ? [intro] : []
  );
  res.json({ level, total: LEVELS.length, results, solved, hints });
}

// Only the local development script exposes individual boards. Previews
// evaluate the same legal moves but never accept or generate a save.
if (process.env.npm_lifecycle_event === "dev:api" && process.env.NODE_ENV !== "production") {
  app.post("/api/dev/preview", async (req, res) => {
    const level = LEVELS.find(entry => entry.id === req.body?.id);
    if (!level) {
      res.sendStatus(404);
      return;
    }
    await sendTurn(res, level, req.body.position);
  });
}

// A save is a sequence of winning positions. No client-supplied level number
// grants access, and changing machines on Render does not invalidate a save.
app.post("/api/play", async (req, res) => {
  const { history, position, id } = req.body ?? {};
  if (!Array.isArray(history) || history.length > LEVELS.length) {
    res.status(400).send("Invalid save.");
    return;
  }

  for (const [index, win] of history.entries()) {
    if (!(await lookup(LEVELS[index], win))?.solved) {
      res.status(409).json({ validThrough: index });
      return;
    }
  }

  const level = LEVELS[history.length];
  if (id !== undefined && id !== level?.id) {
    res.status(403).send("Level locked.");
    return;
  }
  if (!level) {
    res.json({ level: null, total: LEVELS.length });
    return;
  }

  await sendTurn(res, level, position);
});

app.use("/api", (_req, res) => { res.sendStatus(404); });
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(webDir, "dist");
  app.use(express.static(distPath));
  app.get("/{*splat}", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

import express, { type Response } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createEvaluator } from "./engine.js";
import { DEFAULT_ORDER, PUZZLES } from "./puzzles.js";

const serverRoot = fileURLToPath(new URL("../", import.meta.url));
const webDir = path.basename(serverRoot) === "dist-server" ? path.dirname(serverRoot) : serverRoot;
const evaluate = createEvaluator(path.resolve(webDir, "../engine/build/pratt_eval"));

const summaries = PUZZLES.map(({ id, title }) => ({ id, title }));
const puzzlesById = new Map(PUZZLES.map((puzzle) => [puzzle.id, puzzle]));

function validOrder(order: unknown): order is string[] {
  return (
    Array.isArray(order) &&
    order.length === DEFAULT_ORDER.length &&
    new Set(order).size === order.length &&
    order.every((op) => DEFAULT_ORDER.includes(op))
  );
}

function findPuzzle(value: unknown, res: Response) {
  const id = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  if (typeof id !== "number" || !Number.isSafeInteger(id)) {
    res.status(400).send("Bad puzzle id");
    return;
  }
  const puzzle = puzzlesById.get(id);
  if (!puzzle) res.status(404).send("Puzzle not found");
  return puzzle;
}

export const app = express();
app.use(express.json());

app.get("/api/puzzles", (_req, res) => {
  res.json(summaries);
});

app.get("/api/puzzles/:id", async (req, res) => {
  const puzzle = findPuzzle(req.params.id, res);
  if (!puzzle) return;

  try {
    const target = await evaluate(puzzle, puzzle.solutionOrder);
    res.json({
      id: puzzle.id,
      title: puzzle.title,
      expression: puzzle.expression,
      target,
      defaultOrder: DEFAULT_ORDER
    });
  } catch (error) {
    console.error(`Cannot evaluate puzzle ${puzzle.id}`, error);
    res.status(500).send("Puzzle config error: could not evaluate target");
  }
});

app.post("/api/eval", async (req, res) => {
  const puzzle = findPuzzle(req.body?.puzzleId, res);
  if (!puzzle) return;

  const order = req.body?.order;
  if (!validOrder(order)) {
    res.status(400).send("Bad order");
    return;
  }

  const result = await evaluate(puzzle, order.join(",")).catch(() => "Error");
  res.json({ result });
});

if (process.env.NODE_ENV === "production") {
  const distPath = path.join(webDir, "dist");
  app.use(express.static(distPath));
  app.get("/{*splat}", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

import { useEffect, useState } from "react";
import { fetchPuzzleSummaries } from "./api";
import { readSolvedPuzzles } from "./storage";
import type { PuzzleSummary } from "./types";

let catalog: PuzzleSummary[] | undefined;

export function usePuzzles() {
  const [puzzles, setPuzzles] = useState(catalog);
  const [solved] = useState(readSolvedPuzzles);
  const [error, setError] = useState("");

  useEffect(() => {
    if (puzzles) return;
    const controller = new AbortController();
    fetchPuzzleSummaries(controller.signal)
      .then((data) => {
        catalog = data;
        setPuzzles(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [puzzles]);

  const count = puzzles?.filter(({ id }) => solved[id] === true).length ?? 0;
  return { puzzles, solved, count, error };
}

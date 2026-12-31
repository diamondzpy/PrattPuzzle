import type { PuzzleDetail, PuzzleSummary } from "./types";

async function request<T>(url: string, options: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}

export function fetchPuzzleSummaries(signal: AbortSignal) {
  return request<PuzzleSummary[]>("/api/puzzles", { signal });
}

export function fetchPuzzleDetail(id: number, signal: AbortSignal) {
  return request<PuzzleDetail>(`/api/puzzles/${id}`, { signal });
}

export function evaluatePuzzle(puzzleId: number, order: string[], signal: AbortSignal) {
  return request<{ result: string }>("/api/eval", {
    signal,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ puzzleId, order })
  });
}

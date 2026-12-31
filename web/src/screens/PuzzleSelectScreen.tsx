import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { BackButton } from "../components/BackButton";
import { fetchPuzzleSummaries } from "../lib/api";
import { PUZZLES_PER_PAGE, readPage } from "../lib/pagination";
import { readSolvedPuzzles } from "../lib/storage";
import type { PuzzleSummary } from "../lib/types";

export function PuzzleSelectScreen() {
  const [puzzles, setPuzzles] = useState<PuzzleSummary[] | null>(null);
  const [solved] = useState(readSolvedPuzzles);
  const [searchParams, setSearchParams] = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchPuzzleSummaries(controller.signal)
      .then(setPuzzles)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, []);

  const pageCount = Math.max(1, Math.ceil((puzzles?.length ?? 0) / PUZZLES_PER_PAGE));
  const page = Math.min(readPage(searchParams.get("page")), pageCount);
  const start = (page - 1) * PUZZLES_PER_PAGE;
  const visiblePuzzles = puzzles?.slice(start, start + PUZZLES_PER_PAGE);

  useEffect(() => {
    if (puzzles && searchParams.get("page") !== String(page)) {
      setSearchParams({ page: String(page) }, { replace: true });
    }
  }, [page, puzzles, searchParams, setSearchParams]);

  function changePage(next: number) {
    setSearchParams({ page: String(next) }, { replace: true });
  }

  return (
    <main className="screen panel-screen">
      <BackButton fallbackTo="/" useHistory={false} />

      <section className="panel puzzle-select-panel">
        <h1>Select Puzzle</h1>
        {error && <p className="error-message">{error}</p>}

        <div className="page-toolbar">
          <button
            type="button"
            className="arrow-btn"
            onClick={() => changePage(page - 1)}
            disabled={page === 1}
            aria-label="Previous puzzle page"
          >
            ←
          </button>
          <p>{page} / {pageCount}</p>
          <button
            type="button"
            className="arrow-btn"
            onClick={() => changePage(page + 1)}
            disabled={page === pageCount}
            aria-label="Next puzzle page"
          >
            →
          </button>
        </div>

        <div className="puzzle-grid">
          {visiblePuzzles?.map((puzzle) => (
            <Link
              key={puzzle.id}
              className={`puzzle-tile ${solved[puzzle.id] === true ? "solved" : "unsolved"}`}
              to={`/puzzles/${puzzle.id}?fromPage=${page}`}
            >
              {puzzle.id}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

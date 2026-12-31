import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { BackButton } from "../components/BackButton";
import { Dialog } from "../components/Dialog";
import { Guide } from "../components/Guide";
import { Equation, Results } from "../components/Equation";
import { Icon } from "../components/Icons";
import { OperatorRow } from "../components/OperatorRow";
import { evaluatePuzzle, fetchPuzzleDetail } from "../lib/api";
import { PUZZLES_PER_PAGE, readPage } from "../lib/pagination";
import { markPuzzleSolved } from "../lib/storage";
import type { PuzzleDetail } from "../lib/types";
import { usePuzzles } from "../lib/usePuzzles";

export function PuzzleScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const puzzleId = id && /^\d+$/.test(id) ? Number(id) : NaN;
  const valid = Number.isSafeInteger(puzzleId) && puzzleId > 0;
  const inferredPage = valid ? Math.ceil(puzzleId / PUZZLES_PER_PAGE) : 1;
  const fromPage = readPage(searchParams.get("fromPage"), inferredPage);

  return (
    <main className="screen">
      <BackButton to={`/puzzles?page=${fromPage}`} />
      {valid ? <Puzzle key={puzzleId} id={puzzleId} /> : <p role="alert">Bad puzzle id.</p>}
    </main>
  );
}

function Puzzle({ id }: { id: number }) {
  const [puzzle, setPuzzle] = useState<PuzzleDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchPuzzleDetail(id, controller.signal)
      .then(setPuzzle)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [id]);

  if (error) return <p role="alert">{error}</p>;
  if (!puzzle) return <div className="loader" role="status" aria-label="Loading puzzle" />;
  return <PuzzleBoard puzzle={puzzle} />;
}

function PuzzleBoard({ puzzle }: { puzzle: PuzzleDetail }) {
  const [order, setOrder] = useState(puzzle.defaultOrder);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<"guide" | "solved" | null>(null);
  const { puzzles } = usePuzzles();
  const next = puzzles?.find(({ id }) => id > puzzle.id);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    evaluatePuzzle(puzzle.id, order, signal)
      .then(({ result }) => {
        if (signal.aborted) return;
        setResult(result);
        if (result === puzzle.target) {
          markPuzzleSolved(puzzle.id);
          setDialog("solved");
        }
      })
      .catch((err) => {
        if (!signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [puzzle, order]);

  function reorder(next: string[]) {
    setError("");
    setResult("");
    setOrder(next);
  }

  return (
    <section className="board">
      <h1>{puzzle.title}</h1>
      <Equation expression={puzzle.expression} />
      <Results target={puzzle.target} result={result} />
      <OperatorRow order={order} onChange={reorder} />
      <div className="board-actions">
        <button type="button" className="text-button"
          disabled={order.join() === puzzle.defaultOrder.join() && !error}
          onClick={() => reorder([...puzzle.defaultOrder])}>
          <Icon name="reset" size={17} /> Reset
        </button>
        <button className="text-button" type="button" onClick={() => setDialog("guide")}>
          <Icon name="help" size={18} /> How to play
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {dialog && (
        <Dialog onClose={() => setDialog(null)}>
          {dialog === "guide" ? (
            <div className="guide">
              <h2 id="dialog-title">How to play</h2>
              <Guide />
            </div>
          ) : (
            <>
              <span className="success-mark"><Icon name="check" size={34} /></span>
              <h2 id="dialog-title">Puzzle solved</h2>
              <Link className="primary-button" replace
                to={next ? `/puzzles/${next.id}` : `/puzzles?page=${Math.ceil(puzzle.id / PUZZLES_PER_PAGE)}`}>
                {next ? "Next puzzle" : "Puzzles"} <Icon name="arrow" />
              </Link>
            </>
          )}
        </Dialog>
      )}
    </section>
  );
}

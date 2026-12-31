import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { BackButton } from "../components/BackButton";
import { evaluatePuzzle, fetchPuzzleDetail } from "../lib/api";
import { PUZZLES_PER_PAGE, readPage } from "../lib/pagination";
import { markPuzzleSolved } from "../lib/storage";
import type { PuzzleDetail } from "../lib/types";

function prettifyOperator(op: string): string {
  if (op === "*") {
    return "×";
  }
  if (op === "/") {
    return "÷";
  }
  return op;
}

function prettifyExpression(expression: string): string {
  return expression
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("+", " + ")
    .replaceAll("-", " - ")
    .replace(/\s+/g, " ")
    .trim();
}

function OperatorChip({ id }: { id: string }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className="operator-chip"
      style={{
        transform: CSS.Transform.toString(transform),
        transition
      }}
      {...attributes}
      {...listeners}
    >
      {prettifyOperator(id)}
    </button>
  );
}

export function PuzzleScreen() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const puzzleId = id && /^\d+$/.test(id) ? Number(id) : NaN;
  const valid = Number.isSafeInteger(puzzleId) && puzzleId > 0;
  const inferredPage = valid ? Math.ceil(puzzleId / PUZZLES_PER_PAGE) : 1;
  const fromPage = readPage(searchParams.get("fromPage"), inferredPage);

  return (
    <main className="screen panel-screen">
      <BackButton fallbackTo={`/puzzles?page=${fromPage}`} useHistory={false} />
      <section className="panel">
        {valid ? (
          <Puzzle key={puzzleId} id={puzzleId} />
        ) : (
          <p className="error-message">Bad puzzle id.</p>
        )}
      </section>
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

  if (error) return <p className="error-message">{error}</p>;
  if (!puzzle) return <h1>Puzzle #...</h1>;
  return <PuzzleBoard puzzle={puzzle} />;
}

function PuzzleBoard({ puzzle }: { puzzle: PuzzleDetail }) {
  const [order, setOrder] = useState(puzzle.defaultOrder);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [showSolvedModal, setShowSolvedModal] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    evaluatePuzzle(puzzle.id, order, signal)
      .then(({ result }) => {
        if (signal.aborted) return;
        setResult(result);
        if (result === puzzle.target) {
          markPuzzleSolved(puzzle.id);
          setShowSolvedModal(true);
        }
      })
      .catch((err) => {
        if (!signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [puzzle, order]);

  return (
    <>
      <h1>Puzzle #{puzzle.id}: {puzzle.title}</h1>
      {error && <p className="error-message">{error}</p>}
      <p className="expression-display">{prettifyExpression(puzzle.expression)}</p>

      <div className="result-strip">
        <div>
          <span>Target</span>
          <strong>{puzzle.target}</strong>
        </div>
        <div>
          <span>Current</span>
          <strong>{result || "-"}</strong>
        </div>
      </div>

      <div className="drag-panel">
        <p>Drag operators to set precedence. Leftmost is highest priority.</p>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={({ active, over }) => {
            if (!over || active.id === over.id) return;
            const from = order.indexOf(String(active.id));
            const to = order.indexOf(String(over.id));
            setError("");
            setResult("");
            setOrder(arrayMove(order, from, to));
          }}
        >
          <SortableContext items={order} strategy={horizontalListSortingStrategy}>
            <div className="operator-row">
              {order.map((op) => <OperatorChip key={op} id={op} />)}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {showSolvedModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <h2>Puzzle Solved</h2>
            <p>You solved Puzzle #{puzzle.id}. Nice work.</p>
            <button type="button" onClick={() => setShowSolvedModal(false)}>
              Continue
            </button>
          </div>
        </div>
      )}
    </>
  );
}

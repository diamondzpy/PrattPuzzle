import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BackButton } from "../components/BackButton";
import { Icon } from "../components/Icons";
import { Progress } from "../components/Progress";
import { PUZZLES_PER_PAGE, readPage } from "../lib/pagination";
import { usePuzzles } from "../lib/usePuzzles";

export function PuzzleSelectScreen() {
  const { puzzles, solved, count, error } = usePuzzles();
  const [searchParams, setSearchParams] = useSearchParams();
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
    <main className="screen">
      <BackButton />
      <section className="selection">
        <div className="selection-heading">
          <h1>Puzzles</h1>
          {puzzles && <Progress count={count} total={puzzles.length} />}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="puzzle-grid" aria-busy={!puzzles && !error}>
          {visiblePuzzles?.map(({ id, title }) => (
            <Link
              key={id}
              className={`puzzle-tile key ${solved[id] === true ? "solved" : ""}`}
              aria-label={solved[id] === true ? `${title}, solved` : title}
              to={`/puzzles/${id}?fromPage=${page}`}
            >
              {id}
              {solved[id] === true && <Icon name="check" size={15} />}
            </Link>
          ))}
        </div>
        {pageCount > 1 && (
          <div className="page-toolbar">
            <button className="icon-button" onClick={() => changePage(page - 1)}
              disabled={page === 1} aria-label="Previous puzzle page"><Icon name="back" /></button>
            {page} / {pageCount}
            <button className="icon-button" onClick={() => changePage(page + 1)}
              disabled={page === pageCount} aria-label="Next puzzle page"><Icon name="arrow" /></button>
          </div>
        )}
      </section>
    </main>
  );
}

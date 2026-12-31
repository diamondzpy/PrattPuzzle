import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { positionKey, type Hint, type Level, type Position } from "../../shared/game";
import { BackButton } from "../components/BackButton";
import { Controls } from "../components/Controls";
import { Dialog } from "../components/Dialog";
import { Equation, Results } from "../components/Equation";
import { Guide } from "../components/Guide";
import { Icon } from "../components/Icons";
import { Introduction } from "../components/Introduction";
import { useCampaign } from "../lib/useCampaign";

export function PuzzleScreen() {
  const [params] = useSearchParams();
  const id = import.meta.env.DEV ? Number(params.get("preview")) : 0;
  const preview = Number.isSafeInteger(id) && id > 0 ? id : undefined;
  return <Game key={preview} preview={preview} />;
}

function Game({ preview }: { preview?: number }) {
  const { turn, position, move, finished, restart, error, retry } = useCampaign(preview);

  return (
    <main className="screen play-screen">
      <BackButton to={preview ? "/play" : "/"} />
      {finished ? (
        <section className="finish">
          <span className="success-mark"><Icon name="trophy" size={36} /></span>
          <h1>All levels solved</h1>
          <button className="primary-button" onClick={restart}>Play again <Icon name="reset" /></button>
        </section>
      ) : error ? (
        <section>
          <p role="alert">Couldn’t load the level.</p>
          <button className="text-button" onClick={retry}><Icon name="reset" /> Retry</button>
        </section>
      ) : turn && position ? (
        <Board key={turn.level.id} {...turn} position={position} move={move} preview={!!preview} />
      ) : (
        <div className="loader" role="status" aria-label="Loading level" />
      )}
    </main>
  );
}

type BoardProps = {
  level: Level;
  total: number;
  hints: Hint[];
  preview: boolean;
  position: Position;
  results: string[];
  solved: boolean;
  move: (state: Position) => void;
};

function Board({ level, total, hints, preview, position, results, solved, move }: BoardProps) {
  const [guide, setGuide] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const dual = level.rows.length > 1;
  const compact = dual || level.initial.colors || level.amp;
  const changed = position.moves.length > 0 || positionKey(position) !== positionKey(level.initial);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  function change(patch: Partial<Position>) {
    move({ ...position, ...patch });
  }

  return (
    <>
      {!solved && <Introduction name={level.intro} hints={hints} preview={preview} />}
      <section data-intro={level.intro} className={`board${compact ? " compact" : ""}${solved ? " won" : ""}`}>
        <h1 aria-live="polite">
          {solved && <Icon name="check" />} Level {level.id}{solved && " solved"}
        </h1>
        <div className={dual ? "equations dual" : "equations"}>
          {level.rows.map(({ expression, paint, target }, index) => (
            <div key={index} className="problem">
              <Equation expression={expression} paint={paint} group={position.group}
                onGroup={level.allowGroup ? group => change({ group }) : undefined} />
              <Results target={target} result={results[index]} />
            </div>
          ))}
        </div>
        <div inert={solved}>
          <Controls key={resetCount} level={level} position={position} change={change} />
          <div className="board-actions">
            <button className="text-button" disabled={!changed} onClick={() => {
              setResetCount(value => value + 1);
              move(level.initial);
            }}>
              <Icon name="reset" size={17} /> Reset
            </button>
            <button className="text-button" onClick={() => setGuide(true)}>
              <Icon name="help" size={18} /> How to play
            </button>
            {import.meta.env.DEV && level.id < total && (
              <Link className="text-button" to={`?preview=${level.id + 1}`} replace>
                <Icon name="skip" size={17} /> Skip level
              </Link>
            )}
          </div>
        </div>
        {guide && !solved && (
          <Dialog onClose={() => setGuide(false)}>
            <div className="guide">
              <h2 id="dialog-title">How to play</h2>
              <Guide level={level} />
            </div>
          </Dialog>
        )}
      </section>
    </>
  );
}

import { symbols, type Level, type Position } from "../../shared/game";
import { Definitions } from "./Definitions";
import { OperatorRow } from "./OperatorRow";
import { Icon } from "./Icons";

type Props = { level: Level; position: Position; change: (patch: Partial<Position>) => void };

export function Controls({ level, position, change }: Props) {
  const { order, colors, slots, right, tie, moves } = position;
  const remaining = level.limit && level.limit - moves.length;

  return (
    <div className="controls">
      {(level.amp || level.diamond) &&
        <Definitions level={level} slots={slots} onChange={slots => change({ slots })} />}
      {colors && (
        <OperatorRow order={colors} fixed={level.fixed === "colors"}
          onChange={colors => change({ colors })} />
      )}
      {order.length > 1 && !level.allowTie && (
        <OperatorRow order={order} locked={level.locked}
          fixed={level.fixed === "operators" || remaining === 0}
          onChange={order => change({ order, moves: level.limit ? [...moves, order] : [] })} />
      )}
      {level.allowRight && (
        <button className="rule-button key" aria-label="Evaluate from the right"
          aria-pressed={right} onClick={() => change({ right: !right })}>
          {right ? "Right to left" : "Left to right"} <Icon name={right ? "back" : "arrow"} />
        </button>
      )}
      {level.allowTie && (
        <div className="tie-row">
          {[...order].map((op, index) => (
            <span key={op}>
              {index > 0 && (
                <button className="key" aria-label={`Tie ${order[index - 1]} and ${op}`}
                  aria-pressed={tie === index - 1} onClick={() => change({ tie: tie === index - 1 ? -1 : index - 1 })}>
                  {tie === index - 1 ? "=" : <Icon name="arrow" />}
                </button>
              )}
              {symbols[op]}
            </span>
          ))}
        </div>
      )}
      {remaining !== undefined && <p className="remaining">{remaining} {remaining === 1 ? "move" : "moves"} left</p>}
    </div>
  );
}

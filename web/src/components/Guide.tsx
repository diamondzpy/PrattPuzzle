import { useState } from "react";
import type { Level } from "../../shared/game";
import { Equation, Results } from "./Equation";
import { Icon } from "./Icons";
import { OperatorRow } from "./OperatorRow";

function hints(level: Level) {
  const tips: string[] = [];
  if (level.initial.colors) tips.push("Color comes first. Use the symbol order within each color. A lock means the order is fixed.");
  if (level.choices) tips.push("Drag a key into a slot, or tap a slot and then a key. You can reuse keys.");
  if (level.amp) tips.push("Use the left value for a and the right for b. Inside a definition, × and ÷ go before + and −.");
  if (level.initial.order.includes("%")) tips.push("% gives the nonnegative remainder. Use integers and a nonzero divisor.");
  if (level.rows.length > 1) tips.push("Use one arrangement to match both targets at once.");
  if (level.locked) tips.push("The locked key stays in place. Move the others past it.");
  if (level.limit) tips.push("Each drag uses a move. Reset to try again.");
  if (level.allowRight) tips.push("Change which side goes first when the same operator repeats.");
  if (level.allowTie) tips.push("Tap the arrow to give both operators equal priority. Ties go left to right.");
  if (level.allowGroup) tips.push("Tap an operator to group its two numbers. Tap it again to remove the parentheses.");
  if (level.rows.some(row => row.expression.includes("!"))) tips.push("Factorials go first. Multiply down to 1, so 3! = 3 × 2 × 1 = 6.");
  return tips;
}

export function Guide({ level }: { level?: Level }) {
  const [order, setOrder] = useState("-+");
  const solved = order[0] === "+";
  const tips = level ? hints(level) : [];

  return (
    <>
      <p className="instructions">Drag the keys to match the target. Leftmost goes first.</p>
      {tips.length > 0 ? tips.map(tip => <p key={tip} className="instructions">{tip}</p>) : (
        <>
          <Equation expression="8-3+2" />
          <Results target="3" result={solved ? "3" : "7"} />
          <OperatorRow order={order} onChange={setOrder} />
          <p className="tip" aria-live="polite">
            {solved ? <><Icon name="check" /> 8 − (3 + 2) = 3</> : "Move + before −."}
          </p>
        </>
      )}
    </>
  );
}

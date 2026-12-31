import { useState } from "react";
import type { Level } from "../../shared/game";
import { tips as hintText } from "../lib/hints";
import { Equation, Results } from "./Equation";
import { Icon } from "./Icons";
import { OperatorRow } from "./OperatorRow";

function hints(level: Level) {
  const tips: string[] = [];
  if (level.fixed && level.initial.colors) tips.push("The locked row stays in place.");
  if (level.choices) tips.push(hintText.define);
  if (level.amp) tips.push(hintText.custom);
  if (level.initial.order.includes("%")) tips.push("% gives the nonnegative remainder. Use integers and a nonzero divisor.");
  if (level.rows.length > 1) tips.push(hintText.dual);
  if (level.locked) tips.push("The locked key stays in place. Move the others past it.");
  if (level.limit) tips.push("Each drag uses a move. Reset to try again.");
  if (level.allowRight) tips.push("Change which side goes first when the same operator repeats.");
  if (level.allowTie) tips.push("Tap the arrow to give both operators equal priority. Ties go left to right.");
  if (level.allowGroup) tips.push(hintText.group);
  if (level.rows.some(row => row.expression.includes("!"))) tips.push(hintText.factorial);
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

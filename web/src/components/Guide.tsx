import { useState } from "react";
import { Equation, Results } from "./Equation";
import { Icon } from "./Icons";
import { OperatorRow } from "./OperatorRow";

export function Guide() {
  const [order, setOrder] = useState(["*", "+"]);
  const solved = order[0] === "+";

  return (
    <>
      <p className="instructions">
        Drag the operators to match the target. The leftmost operator goes first.
      </p>
      <Equation expression="2+3*4" />
      <Results target="20" result={solved ? "20" : "14"} />
      <OperatorRow order={order} onChange={setOrder} />
      <p className="tip" aria-live="polite">
        {solved ? <><Icon name="check" /> (2 + 3) × 4 = 20</> : "Move + before ×."}
      </p>
    </>
  );
}

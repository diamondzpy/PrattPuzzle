import { colorNames, groupPair, symbols } from "../../shared/game";
import { ColorMark } from "./OperatorRow";

type Props = {
  expression: string;
  paint?: string;
  group?: number;
  onGroup?: (index: number) => void;
};

export function Equation({ expression, paint = "", group = -1, onGroup }: Props) {
  const [first, ...rest] = groupPair(expression, group).split(/(?=[+*/%&@-])/);
  return (
    <div className={`expression-display${rest.length > 5 ? " long" : ""}${paint ? " painted" : ""}`}>
      {first}
      {rest.map((term, index) => {
        const color = paint[index];
        const op = symbols[term[0]];
        return (
          <span className="term" key={index}>
            {onGroup ? (
              <button aria-pressed={group === index} aria-label={`Group pair ${index + 1}`}
                onClick={() => onGroup(group === index ? -1 : index)}>{op}</button>
            ) : (
              <b data-color={color} aria-label={color && `${colorNames[color]} ${op}`}>
                {op}
                {color && <ColorMark color={color} />}
              </b>
            )}
            {term.slice(1)}
          </span>
        );
      })}
    </div>
  );
}

export function Results({ target, result }: { target: string; result?: string }) {
  return (
    <dl className={`result-strip${result === target ? " matched" : ""}`}>
      <div>
        <dt>Target</dt>
        <dd>{target}</dd>
      </div>
      <div>
        <dt>Current</dt>
        <dd aria-live="polite" className={result === "Undefined" ? "undefined" : ""}>
          {result ?? "—"}
        </dd>
      </div>
    </dl>
  );
}

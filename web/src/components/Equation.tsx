const symbols: Record<string, string> = { "+": "+", "-": "−", "/": "÷", "*": "×" };

export function Equation({ expression }: { expression: string }) {
  const [first, ...rest] = expression.replace(/\s/g, "").split(/(?=[+*/-])/);
  return (
    <p className={`expression-display${rest.length > 5 ? " long" : ""}`}>
      {first}
      {rest.map((term, index) => (
        <span key={index}><b>{symbols[term[0]]}</b>{term.slice(1)}</span>
      ))}
    </p>
  );
}

export function Results({ target, result }: { target: string; result: string }) {
  return (
    <dl className="result-strip">
      <div>
        <dt>Target</dt>
        <dd>{target}</dd>
      </div>
      <div>
        <dt>Current</dt>
        <dd aria-live="polite">{result || "—"}</dd>
      </div>
    </dl>
  );
}

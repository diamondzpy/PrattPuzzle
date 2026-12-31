import { symbols } from "../../shared/game";

const paths = {
  lock: "M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  skip: "M5 5v14l10-7zM19 5v14",
  bulb: "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 3h4m-3 2h2",
  check: "m4.5 12.5 5 5 10-11",
  close: "m6 6 12 12M6 18 18 6",
  reset: "M3.5 10a8.5 8.5 0 1 1 1.3 7M3.5 4v6h6",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M20.8 14.4A9 9 0 0 1 9.6 3.2a9 9 0 1 0 11.2 11.2Z",
  help: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.5 9.5a2.5 2.5 0 1 1 4.1 1.9c-.9.7-1.6.9-1.6 2M12 16.7h.01",
  trophy: "M6.5 3.5h11v5c0 4-2.5 6.5-5.5 6.5s-5.5-2.5-5.5-6.5ZM6 5H2.5c0 4 1.5 6 4.8 6.5M18 5h3.5c0 4-1.5 6-4.8 6.5M12 15v4.5m-4 1h8"
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Operator({ op }: { op: string }) {
  if (!"+-*/".includes(op)) return <span aria-hidden="true" className="special-op">{symbols[op]}</span>;
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="operator">
      <g transform={op === "*" ? "rotate(45 20 20)" : undefined} fill="currentColor">
        <rect x="4" y="17" width="32" height="6" rx="1.6" />
        {(op === "+" || op === "*") && <rect x="17" y="4" width="6" height="32" rx="1.6" />}
        {op === "/" && <><circle cx="20" cy="8" r="3.75" /><circle cx="20" cy="32" r="3.75" /></>}
      </g>
    </svg>
  );
}

import { useEffect, useState } from "react";
import type { Milestone } from "../../shared/game";
import { ColorMark } from "./OperatorRow";

const messages: Record<Milestone, string> = {
  start: "Drag the keys. Leftmost goes first.",
  four: "All four operators!",
  modulo: "17 % 5 = 2. Keep the remainder.",
  paint: "Color comes before symbol.",
  palette: "Now move the colors.",
  custom: "Meet a new operator.",
  define: "Build your own operator.",
  dual: "One order. Two targets.",
  group: "Tap a symbol to group a pair."
};

function Plane() {
  return (
    <svg className="plane" viewBox="0 0 100 74" fill="none" aria-hidden="true">
      <path d="M1 41Q12 38 22 38" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 24 97 3 35 41Z" fill="#ffb287" />
      <path d="M35 41 97 3 39 63Z" fill="#bc4315" />
      <path d="M39 63 45 46 97 3Z" fill="#ff9054" />
      <path d="M45 46 97 3 69 69Z" fill="#f25b20" />
      <path d="M10 12h17M3 17h11M13 58h11" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function Emblem({ name }: { name: Milestone }) {
  if (name === "four") return <Plane />;
  if (name === "paint" || name === "palette") {
    return <span className="swatches"><ColorMark color="B" /><ColorMark color="G" /></span>;
  }
  const glyph = { start: "↔", modulo: "%", custom: "&", define: "?", dual: "◎", group: "( )" };
  return <span className="emblem" aria-hidden="true">{glyph[name]}</span>;
}

export function Introduction({ name }: { name: Milestone }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!visible) return;
    const timeout = window.setTimeout(() => setVisible(false), 5500);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  if (!visible) return null;
  return (
    <div className={`intro${name === "four" ? " flyby" : ""}`} role="status">
      <Emblem name={name} />
      <span className="message">{messages[name]}</span>
    </div>
  );
}

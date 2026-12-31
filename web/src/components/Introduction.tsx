import { useEffect, useState, type ReactNode } from "react";
import type { Hint, Milestone } from "../../shared/game";
import { tips } from "../lib/hints";
import { Dialog } from "./Dialog";
import { Icon } from "./Icons";
import { ColorMark } from "./OperatorRow";

const messages: Record<Milestone, ReactNode> = {
  start: "Drag the keys. Leftmost goes first.",
  four: "All four operators!",
  modulo: "Operator % is the modulus, which gives the remainder (e.g. 17 % 5 = 2).",
  paint: <>Operators now have <span className="colored"><span>co</span><span>lor</span><span>ed</span></span> precedences.</>,
  palette: "Now move the colors.",
  custom: "Meet a new operator.",
  define: "Build your own operator.",
  dual: "One order. Two targets.",
  group: "Tap a symbol to group a pair.",
  factorial: "Factorials go first. 3! = 3 × 2 × 1."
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
  const glyph = { start: "↔", modulo: "%", custom: "&", define: "?", dual: "◎", group: "( )", factorial: "!" };
  return <span className="emblem" aria-hidden="true">{glyph[name]}</span>;
}

type Props = { name?: Milestone; hints: Hint[]; preview: boolean };

export function Introduction({ name, hints, preview }: Props) {
  const [visible, setVisible] = useState(!!name);
  useEffect(() => {
    if (!visible) return;
    const timeout = window.setTimeout(() => setVisible(false), 5500);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  const style = name === "four" ? "flyby" : hints.length ? "collect" : "";
  return (
    <>
      {visible && name && (
        <div className={`intro ${style}`} role="status">
          <Emblem name={name} />
          <span className="message">{messages[name]}</span>
        </div>
      )}
      {hints.length > 0 && (
        <Hints hints={hints} preview={preview} onOpen={() => setVisible(false)} />
      )}
    </>
  );
}

const titles: Record<Hint, string> = {
  modulo: "Modulus",
  paint: "Colored operators",
  palette: "Color order",
  custom: "Custom operators",
  define: "Build an operator",
  dual: "Two targets",
  group: "Parentheses",
  factorial: "Factorials"
};

function Modulus() {
  return (
    <>
      <p>Divide the first number by the second and keep the remainder. In this game, the remainder is always zero or positive.</p>
      <dl className="examples">
        <div><dt>17 % 5 = 2</dt><dd>17 = 3 × 5 + 2</dd></div>
        <div><dt>3 % 5 = 3</dt><dd>5 fits into 3 zero times.</dd></div>
        <div><dt>−7 % 5 = 3</dt><dd>−7 = (−2 × 5) + 3</dd></div>
      </dl>
      <p>Both numbers must be integers. The second can’t be zero.</p>
    </>
  );
}

function readLatest(preview: boolean) {
  try {
    return (preview ? sessionStorage : localStorage).getItem("pratt-latest-hint");
  } catch {
    return null;
  }
}

function Hints({ hints, preview, onOpen }: { hints: Hint[]; preview: boolean; onOpen: () => void }) {
  const [open, setOpen] = useState(false);
  const latest = hints[hints.length - 1];
  const [unread, setUnread] = useState(() => readLatest(preview) !== latest);

  function show() {
    onOpen();
    setOpen(true);
    setUnread(false);
    try {
      (preview ? sessionStorage : localStorage).setItem("pratt-latest-hint", latest);
    } catch {
      // The hints remain available even when browser storage is disabled.
    }
  }

  return (
    <>
      <button className="hint-button" aria-haspopup="dialog" title="Hints"
        aria-label={unread ? "Hints, new hint available" : "Hints"} onClick={show}>
        <Icon name="bulb" size={21} />
        {unread && <span className="unread" />}
      </button>
      {open && (
        <Dialog onClose={() => setOpen(false)}>
          <div className="hints">
            <h2 id="dialog-title">Hints</h2>
            {[...hints].reverse().map(name => (
              <details key={name} name="hints" open={name === latest}>
                <summary><Emblem name={name} />{titles[name]}<Icon name="arrow" size={17} /></summary>
                {name === "modulo" ? <Modulus /> : (
                  <p>{name === "paint" || name === "palette" ? messages[name] : tips[name]}</p>
                )}
              </details>
            ))}
          </div>
        </Dialog>
      )}
    </>
  );
}

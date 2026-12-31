import { useState } from "react";
import { DndContext, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { symbols, type Level } from "../../shared/game";

function Choice({ op, choose }: { op: string; choose: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: op });
  return (
    <button ref={setNodeRef} className={`choice key${isDragging ? " dragging" : ""}`}
      style={{ transform: CSS.Translate.toString(transform) }}
      onClick={choose} aria-label={`Use ${symbols[op]}`} {...attributes} {...listeners}>
      {symbols[op]}
    </button>
  );
}

type SlotProps = { index: number; op: string; selected: boolean; select: () => void };

function Slot({ index, op, selected, select }: SlotProps) {
  const { setNodeRef, isOver } = useDroppable({ id: index });
  return (
    <button ref={setNodeRef} className={`slot${isOver ? " over" : ""}`}
      aria-label={`Slot ${index + 1}, ${symbols[op]}`} aria-pressed={selected} onClick={select}>
      {symbols[op]}
    </button>
  );
}

type Props = { level: Level; slots: string; onChange: (slots: string) => void };

export function Definitions({ level, slots, onChange }: Props) {
  const [selected, setSelected] = useState(0);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  let nextSlot = 0;

  function fill(index: number, op: string) {
    onChange(slots.slice(0, index) + op + slots.slice(index + 1));
    setSelected((index + 1) % slots.length);
  }

  return (
    <DndContext sensors={sensors} onDragEnd={({ active, over }) => {
      if (over) fill(Number(over.id), String(active.id));
    }}>
      <div className="definitions">
        {[level.amp, level.diamond].map((body, i) => body && (
          <div key={i} className="formula">
            <i>a</i><b>{i ? "◇" : "&"}</b><i>b</i><span>=</span>
            {[...body].map((c, j) => {
              if (c === "?") {
                const index = nextSlot++;
                return <Slot key={j} index={index} op={slots[index]} selected={index === selected}
                  select={() => setSelected(index)} />;
              }
              if (c === "a" || c === "b") return <i key={j}>{c}</i>;
              return <span key={j}>{symbols[c] ?? c}</span>;
            })}
          </div>
        ))}
      </div>
      {level.choices && (
        <div className="choices" role="group" aria-label="Definition operators">
          {[...level.choices].map(op => <Choice key={op} op={op} choose={() => fill(selected, op)} />)}
        </div>
      )}
    </DndContext>
  );
}

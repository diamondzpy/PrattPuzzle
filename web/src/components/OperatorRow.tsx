import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import {
  SortableContext, arrayMove, horizontalListSortingStrategy, sortableKeyboardCoordinates, useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { colorNames, symbols } from "../../shared/game";
import { Icon, Operator } from "./Icons";

const names: Record<string, string> = {
  "+": "Add", "-": "Subtract", "*": "Multiply", "/": "Divide",
  "%": "Modulus", "&": "Ampersand", "@": "Diamond", ...colorNames
};

export function ColorMark({ color }: { color: string }) {
  return <span aria-hidden="true" data-color={color} className="color-mark" />;
}

function OperatorKey({ op, locked }: { op: string; locked: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: op, disabled: locked
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`operator-chip key${isDragging ? " dragging" : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      aria-label={names[op]}
      disabled={locked}
      {...attributes}
      {...listeners}
    >
      {colorNames[op] ? <ColorMark color={op} /> : <Operator op={op} />}
      {locked && <Icon name="lock" size={15} />}
    </button>
  );
}

type Props = {
  order: string;
  onChange: (order: string) => void;
  locked?: string;
  fixed?: boolean;
};

export function OperatorRow({ order, onChange, locked, fixed }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const keys = [...order];
  const label = colorNames[keys[0]] ? "Color priority" : "Operator priority";

  if (fixed) {
    return (
      <div className="fixed-row" role="group" aria-label={`Fixed ${label.toLowerCase()}: ${keys.map(k => names[k]).join(", ")}`}>
        <Icon name="lock" size={15} />
        {keys.map((op, i) => (
          <span key={op}>
            {i > 0 && <Icon name="arrow" size={15} />}
            {colorNames[op] ? <ColorMark color={op} /> : symbols[op]}
          </span>
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const movable = keys.filter(op => op !== locked);
        const to = movable.indexOf(String(over.id));
        if (to < 0) return;
        const next = arrayMove(movable, movable.indexOf(String(active.id)), to);
        if (locked) next.splice(order.indexOf(locked), 0, locked);
        onChange(next.join(""));
      }}
    >
      <SortableContext items={keys} strategy={horizontalListSortingStrategy}>
        <div className="operator-row" role="group" aria-label={label}>
          {keys.map(op => <OperatorKey key={op} op={op} locked={op === locked} />)}
        </div>
      </SortableContext>
    </DndContext>
  );
}

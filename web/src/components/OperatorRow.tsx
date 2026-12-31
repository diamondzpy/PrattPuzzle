import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import {
  SortableContext, arrayMove, horizontalListSortingStrategy, sortableKeyboardCoordinates, useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Operator } from "./Icons";

const names: Record<string, string> = {
  "+": "Add", "-": "Subtract", "*": "Multiply", "/": "Divide"
};

function OperatorKey({ op }: { op: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: op });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`operator-chip key${isDragging ? " dragging" : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      aria-label={names[op]}
      {...attributes}
      {...listeners}
    >
      <Operator op={op} />
    </button>
  );
}

type Props = {
  order: string[];
  onChange: (order: string[]) => void;
};

export function OperatorRow({ order, onChange }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const from = order.indexOf(String(active.id));
        const to = order.indexOf(String(over.id));
        onChange(arrayMove(order, from, to));
      }}
    >
      <SortableContext items={order} strategy={horizontalListSortingStrategy}>
        <div className="operator-row">
          {order.map((op) => <OperatorKey key={op} op={op} />)}
        </div>
      </SortableContext>
    </DndContext>
  );
}

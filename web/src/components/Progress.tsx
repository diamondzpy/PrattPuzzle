import { Icon } from "./Icons";

export function Progress({ count, total }: { count: number; total: number }) {
  return (
    <span className="progress" aria-label={`${count} of ${total} puzzles solved`}>
      <Icon name="trophy" />
      <b>{count}</b> / {total}
    </span>
  );
}

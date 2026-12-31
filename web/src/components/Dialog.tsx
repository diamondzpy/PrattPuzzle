import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icons";

type Props = {
  children: ReactNode;
  onClose: () => void;
};

export function Dialog({ children, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="dialog-title">
      <button className="icon-button" aria-label="Close" onClick={() => ref.current?.close()}>
        <Icon name="close" />
      </button>
      {children}
    </dialog>
  );
}

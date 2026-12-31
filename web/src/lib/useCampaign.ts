import { useEffect, useState } from "react";
import type { Hint, Level, Position } from "../../shared/game";
import { readSave, writeSave, type Save } from "./storage";

type Turn = { level: Level; total: number; results: string[]; solved: boolean; hints: Hint[] };
type Response = Turn | { level: null; total: number };

export function useCampaign() {
  const [save, setSave] = useState(readSave);
  const [turn, setTurn] = useState<Turn>();
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;
    const { history, position } = save;

    async function play() {
      const response = await fetch("/api/play", {
        method: "POST", signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history, position })
      });
      if (signal.aborted) return;
      if (response.status === 409) {
        const { validThrough } = await response.json();
        if (!signal.aborted) setSave({ history: history.slice(0, validThrough) });
        return;
      }
      if (response.status === 400 && position !== undefined) {
        setSave({ history });
        return;
      }
      if (!response.ok) throw new Error("Unable to load level");
      const data: Response = await response.json();
      if (signal.aborted) return;
      if (!data.level) {
        writeSave({ history, finished: true });
        setFinished(true);
        return;
      }
      setTurn(data);
      if (!data.solved || !position) {
        writeSave({ history, position: position ?? data.level.initial });
        return;
      }

      // Persist before celebrating so a reload during the transition is safe.
      const next: Save = { history: [...history, position], finished: data.level.id === data.total };
      writeSave(next);
      timer = window.setTimeout(() => {
        if (next.finished) setFinished(true);
        else {
          setTurn(undefined);
          setSave(next);
        }
      }, 1050);
    }

    play().catch(() => {
      if (!signal.aborted) setError(true);
    });
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [save, retry]);

  function move(position: Position) {
    if (!turn || turn.solved) return;
    setTurn({ ...turn, results: [] });
    setSave({ history: save.history, position });
  }

  function restart() {
    const fresh = { history: [] };
    writeSave(fresh);
    setTurn(undefined);
    setSave(fresh);
    setFinished(false);
  }

  return {
    turn, position: save.position ?? turn?.level.initial, move, finished, restart, error,
    retry: () => { setError(false); setRetry(n => n + 1); }
  };
}

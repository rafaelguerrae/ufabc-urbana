"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "ufabc-urbana:learn";

interface Stored {
  completed: string[];
  last: string | null;
}

// Storage can be blocked or throw (private windows, cleared data): progress is a convenience, so failures are ignored.
function read(): Stored {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Stored>) : {};
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter((id) => typeof id === "string") : [],
      last: typeof parsed.last === "string" ? parsed.last : null,
    };
  } catch {
    return { completed: [], last: null };
  }
}

function write(value: Stored) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // Ignored: see read().
  }
}

/** Lessons the learner finished and the one they were last on, remembered in this browser. */
export function useLearnProgress() {
  const [state, setState] = useState<Stored>({ completed: [], last: null });

  // Read after mount, so the server render and the first client render match.
  useEffect(() => setState(read()), []);

  const update = useCallback((change: (s: Stored) => Stored) => {
    setState((s) => {
      const next = change(s);
      write(next);
      return next;
    });
  }, []);

  const markDone = useCallback(
    (id: string) => update((s) => (s.completed.includes(id) ? s : { ...s, completed: [...s.completed, id] })),
    [update],
  );
  const setLast = useCallback((id: string | null) => update((s) => (s.last === id ? s : { ...s, last: id })), [update]);

  return { completed: state.completed, last: state.last, markDone, setLast };
}

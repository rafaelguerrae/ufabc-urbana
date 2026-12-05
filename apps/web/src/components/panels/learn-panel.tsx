"use client";

import { useEffect } from "react";

import { LESSONS } from "#lib/learn";
import { useLearnProgress } from "#lib/use-learn-progress";
import type { ComparePin, PinId } from "#components/cards/compare-card";
import { LearnHome } from "#components/learn/learn-home";
import { LearnLesson, type LessonMapProps } from "#components/learn/learn-lesson";
import { SheetPanel } from "./sheet-panel";

export interface CompareState {
  a: ComparePin;
  b: ComparePin;
  active: PinId;
  /** Set once the learner moved a pin, which completes the compare task. */
  moved: boolean;
}

interface LearnPanelProps extends LessonMapProps {
  open: boolean;
  /** Index in LESSONS, or null for the index screen. */
  lesson: number | null;
  onLessonChange: (lesson: number | null) => void;
  onClose: () => void;
}

/** The learning path: the index screen or one lesson, in the right slot (a bottom sheet on phones). */
export function LearnPanel({ open, lesson, onLessonChange, onClose, ...map }: LearnPanelProps) {
  const progress = useLearnProgress();
  const { markDone, setLast } = progress;
  const current = lesson !== null ? LESSONS[lesson] : undefined;
  const task = current?.task;
  const interactive = task?.type === "click" || task?.type === "compare" || task?.type === "free";

  // A map task counts as finished as soon as it is done; a reading lesson when the learner moves forward from it.
  useEffect(() => {
    if (current && interactive && map.done) markDone(current.id);
  }, [current, interactive, map.done, markDone]);

  useEffect(() => {
    if (current) setLast(current.id);
  }, [current, setLast]);

  const forward = (to: number | null) => {
    if (current && !interactive) markDone(current.id);
    onLessonChange(to);
  };

  return (
    <SheetPanel side="right" id="learn-panel" label="Aprender sobre ilhas de calor" open={open} onClose={onClose}>
      {lesson === null ? (
        <LearnHome completed={progress.completed} last={progress.last} onOpenLesson={onLessonChange} onClose={onClose} />
      ) : (
        <LearnLesson
          {...map}
          index={lesson}
          completed={progress.completed}
          onPrevious={() => onLessonChange(lesson - 1)}
          onNext={() => {
            const last = lesson === LESSONS.length - 1;
            // After the last lesson the index offers a fresh start instead of "Continuar".
            if (last) setLast(null);
            forward(last ? null : lesson + 1);
          }}
          onHome={() => onLessonChange(null)}
          onClose={onClose}
        />
      )}
    </SheetPanel>
  );
}

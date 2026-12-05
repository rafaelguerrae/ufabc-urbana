"use client";

import { useEffect, useState } from "react";

import { getCity, unitTitle } from "#lib/cities";
import type { DistrictPair } from "#lib/district-pair";
import { CHAPTERS, chapterOf, LESSONS, readingMinutes, REFERENCES, type MapTarget } from "#lib/learn";
import type { RasterInfo } from "#lib/raster";
import { CompareCard, type PinId } from "#components/cards/compare-card";
import { PlaceCard, type Place } from "#components/cards/place-card";
import { Button } from "#components/common/button";
import type { CompareState } from "#components/panels/learn-panel";
import { PanelHeader } from "#components/panels/panel-header";
import type { Snap } from "#components/panels/sheet-panel";
import { DistrictPairCard, type PairSide } from "./district-pair-card";
import { Illustration } from "./illustrations";
import { LessonText } from "./lesson-text";

const HINT_DELAY_MS = 8000;

export interface LessonMapProps {
  /** The unit the current click task points at, when it is available. */
  target: MapTarget | null;
  place: Place | null;
  compare: CompareState | null;
  onCompareActiveChange: (id: PinId) => void;
  pair: DistrictPair | null;
  onPairFocus: (side: PairSide) => void;
  raster: RasterInfo | null;
  /** Whether the current task was completed on the map. Read-only steps are always done. */
  done: boolean;
  /** Does the current task for the learner; absent when there is nothing to demonstrate. */
  onShowMe?: () => void;
}

interface LearnLessonProps extends LessonMapProps {
  index: number;
  completed: string[];
  onPrevious: () => void;
  /** Next lesson, or back to the index after the last one. */
  onNext: () => void;
  onHome: () => void;
  onClose: () => void;
  /** Moves the phone sheet: down to free the map for a task, up to read. */
  onRequestSnap: (snap: Snap) => void;
}

export function LearnLesson(props: LearnLessonProps) {
  const { index, completed, target, place, compare, pair, raster, done, onShowMe } = props;
  const lesson = LESSONS[index]!;
  const task = lesson.task;
  const chapter = chapterOf(lesson.id);
  const chapterNumber = CHAPTERS.indexOf(chapter) + 1;
  const last = index === LESSONS.length - 1;
  const next = LESSONS[index + 1];
  const sources = lesson.sources.flatMap((id) => REFERENCES.find((r) => r.id === id) ?? []);
  const interactive = task.type === "click" || task.type === "compare" || task.type === "free";
  const pending = interactive && !done;
  const [hintFor, setHintFor] = useState<string | null>(null);

  // After a few idle seconds on a pending task, show the extra tip. Any change on the map restarts the wait.
  useEffect(() => {
    setHintFor(null);
    if (!pending) return;
    const timer = window.setTimeout(() => setHintFor(lesson.id), HINT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [pending, lesson.id, place, compare]);

  const hint = interactive && pending && hintFor === lesson.id ? task.hint : null;

  return (
    <>
      <PanelHeader
        title={lesson.title}
        closeLabel="Fechar o Aprender"
        onClose={props.onClose}
        leading={
          <button
            type="button"
            className="-ml-1 inline-flex cursor-pointer items-center gap-0.5 rounded-md border-0 bg-transparent px-1 py-0.5 text-xs font-semibold text-foreground hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            onClick={props.onHome}
          >
            <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m15 18-6-6 6-6" />
            </svg>
            Lições
          </button>
        }
        eyebrow={
          <span className="truncate">
            · Capítulo {chapterNumber}: {chapter.title}
          </span>
        }
      >
        <div className="flex items-center gap-3">
          <ol className="flex flex-1 gap-1" aria-label={`Lição ${index + 1} de ${LESSONS.length}`}>
            {LESSONS.map((l, i) => (
              <li
                key={l.id}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i === index ? "bg-foreground" : completed.includes(l.id) ? "bg-accent" : "bg-border"}`}
                aria-hidden
              />
            ))}
          </ol>
          <p className="flex-none text-xs text-muted tabular-nums">
            {index + 1} de {LESSONS.length} · {readingMinutes(lesson)} min
          </p>
        </div>
        {/* Phones, sheet lowered: the task in a few words, so the learner knows what to do on the map. */}
        {pending && (
          <div className="hidden items-center justify-between gap-3 rounded-lg bg-accent-soft py-1.5 pr-1.5 pl-3 mobile:group-data-[snap=peek]/sheet:flex">
            <p className="min-w-0 text-sm">
              <span className="font-semibold text-accent">Sua vez:</span> {task.short}
            </p>
            <Button size="sm" variant="ghost" className="flex-none" onClick={() => props.onRequestSnap("half")}>
              Ler a lição
            </Button>
          </div>
        )}
      </PanelHeader>

      <LessonText key={lesson.id} paragraphs={lesson.body} />

      {lesson.illustration && <Illustration id={lesson.illustration} />}

      {interactive && (
        <section className={`flex flex-col gap-2 border-l-2 py-0.5 pl-4 ${done ? "border-layer-vegetation" : "border-accent"}`} aria-live="polite">
          <p className={`text-xs font-semibold ${done ? "text-layer-vegetation" : "text-accent"}`}>{done ? "Feito" : "Sua vez"}</p>
          <p className="text-base leading-snug font-semibold">{done ? task.done : task.prompt}</p>
          {task.type === "click" && target && !done && (
            <p className="text-sm text-muted">
              {unitTitle(target.unit)} · {getCity(target.city).name}
            </p>
          )}
          {hint && <p className="animate-fade rounded-lg bg-surface px-3 py-2 text-sm leading-normal text-muted">Dica: {hint}</p>}
          {pending && (
            <div className="mt-1 flex flex-wrap gap-2">
              {/* Phones: lower the sheet so the whole map is free for the task. */}
              <div className="hidden mobile:contents">
                <Button size="sm" variant="primary" onClick={() => props.onRequestSnap("peek")}>
                  Ir para o mapa
                </Button>
              </div>
              {onShowMe && (
                <Button size="sm" onClick={onShowMe}>
                  Mostrar para mim
                </Button>
              )}
            </div>
          )}
        </section>
      )}

      {(task.type === "click" || task.type === "free") && done && place && <PlaceCard place={place} raster={raster} />}
      {task.type === "compare" && compare && (
        <CompareCard a={compare.a} b={compare.b} active={compare.active} onActiveChange={props.onCompareActiveChange} />
      )}
      {task.type === "pair" &&
        (pair ? <DistrictPairCard pair={pair} onFocus={props.onPairFocus} /> : <p className="text-sm text-muted">Carregando os dados dos distritos…</p>)}

      {sources.length > 0 && (
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
            <svg className="size-3.5 transition-transform duration-150 group-open:rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m9 18 6-6-6-6" />
            </svg>
            Fontes desta lição ({sources.length})
          </summary>
          <ul className="mt-2 flex flex-col gap-2 pl-5 text-xs leading-normal">
            {sources.map((s) => (
              <li key={s.id}>
                <a className="text-muted underline underline-offset-2 hover:text-foreground" href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.citation}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}

      <nav
        className="sticky bottom-[-20px] z-3 mobile:group-data-[snap=peek]/sheet:hidden -mx-5 -mb-5 mt-auto flex flex-col gap-2 border-t border-border bg-surface px-5 pt-3 pb-4 mobile:bottom-[calc(-20px-env(safe-area-inset-bottom))] mobile:mb-[calc(-20px-env(safe-area-inset-bottom))] mobile:pb-[calc(16px+env(safe-area-inset-bottom))]"
        aria-label="Navegação entre as lições"
      >
        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" disabled={index === 0} onClick={props.onPrevious}>
            Anterior
          </Button>
          <div className="flex min-w-0 items-center gap-3">
            {next && !pending && <span className="hidden min-w-0 truncate text-xs text-muted sm:inline">A seguir: {next.title}</span>}
            <Button variant={pending ? "secondary" : "primary"} className="flex-none" onClick={props.onNext}>
              {last ? (pending ? "Pular e concluir" : "Concluir") : pending ? "Pular" : "Próxima"}
            </Button>
          </div>
        </div>
      </nav>
    </>
  );
}

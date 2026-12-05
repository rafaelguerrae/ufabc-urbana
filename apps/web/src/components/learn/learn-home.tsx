import { GLOSSARY } from "#lib/glossary";
import { CHAPTERS, LESSONS, readingMinutes } from "#lib/learn";
import { Button } from "#components/common/button";
import { PanelHeader } from "#components/panels/panel-header";
import { Definition } from "./lesson-text";

interface LearnHomeProps {
  completed: string[];
  /** Lesson the learner was last on, offered as "Continuar". */
  last: string | null;
  onOpenLesson: (index: number) => void;
  onClose: () => void;
}

/** Index of the learning path: what it is about, where to start or resume, the chapters and the glossary. */
export function LearnHome({ completed, last, onOpenLesson, onClose }: LearnHomeProps) {
  const lastIndex = last ? LESSONS.findIndex((l) => l.id === last) : -1;
  const doneCount = LESSONS.filter((l) => completed.includes(l.id)).length;
  const firstOpen = LESSONS.findIndex((l) => !completed.includes(l.id));
  const resume = lastIndex >= 0 ? lastIndex : firstOpen > 0 ? firstOpen : -1;

  return (
    <>
      <PanelHeader title="Entenda as ilhas de calor" eyebrow="Aprender" closeLabel="Fechar o Aprender" onClose={onClose} />

      <section className="flex flex-col gap-4">
        <p className="text-base leading-relaxed">
          Por que algumas partes de São Paulo, São Bernardo do Campo e Santo André são mais quentes que outras? Em{" "}
          {LESSONS.length} lições curtas, você vê no mapa o papel do concreto, das cores e da vegetação no calor da cidade.
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {resume >= 0 ? (
            <Button variant="primary" onClick={() => onOpenLesson(resume)}>
              Continuar: {LESSONS[resume]!.title}
            </Button>
          ) : (
            <Button variant="primary" onClick={() => onOpenLesson(0)}>
              Começar
            </Button>
          )}
          {doneCount > 0 && (
            <p className="text-sm text-muted tabular-nums">
              {doneCount} de {LESSONS.length} lições concluídas
            </p>
          )}
        </div>
      </section>

      <nav className="flex flex-col gap-5" aria-label="Lições">
        {CHAPTERS.map((chapter, c) => (
          <section key={chapter.id} className="flex flex-col gap-1">
            <h3 className="flex items-baseline gap-2 pb-1 font-serif text-base font-semibold">
              <span className="text-sm text-accent tabular-nums">{c + 1}</span>
              {chapter.title}
            </h3>
            <ol className="flex flex-col">
              {chapter.lessons.map((id) => {
                const index = LESSONS.findIndex((l) => l.id === id);
                const lesson = LESSONS[index]!;
                const done = completed.includes(id);
                return (
                  <li key={id}>
                    <button
                      type="button"
                      className="group -mx-2 flex w-[calc(100%+16px)] cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent px-2 py-2.5 text-left text-foreground transition-colors duration-150 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus"
                      onClick={() => onOpenLesson(index)}
                    >
                      <span
                        className={`grid size-6 flex-none place-items-center rounded-full text-xs font-semibold tabular-nums ${done ? "bg-layer-vegetation text-white" : "border border-border text-muted"}`}
                        aria-hidden
                      >
                        {done ? (
                          <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12.5 10 17 19 7" />
                          </svg>
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-medium">{lesson.title}</span>
                      <span className="flex-none text-xs text-muted tabular-nums">
                        {done ? <span className="sr-only">Concluída · </span> : null}
                        {readingMinutes(lesson)} min
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </nav>

      <details className="group border-t border-border pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between font-serif text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
          Glossário
          <svg className="size-4 text-muted transition-transform duration-150 group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </summary>
        <div className="mt-3 flex flex-col gap-2">
          {GLOSSARY.map((entry) => (
            <Definition key={entry.id} entry={entry} />
          ))}
        </div>
      </details>

      <button type="button" className="mt-auto cursor-pointer self-start border-0 bg-transparent p-0 text-sm text-muted underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" onClick={onClose}>
        Só quero explorar o mapa
      </button>
    </>
  );
}

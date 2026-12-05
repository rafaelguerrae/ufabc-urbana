"use client";

import { Fragment, useId, useState, type ReactNode } from "react";

import { getGlossaryEntry, type GlossaryEntry } from "#lib/glossary";
import { REFERENCES } from "#lib/learn";

const TERM = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

interface Open {
  paragraph: number;
  id: string;
}

/**
 * Lesson paragraphs with glossary terms. Tapping a term opens its definition right under the paragraph, inside the
 * text flow, so nothing floats over the scrolling sheet or gets clipped by it.
 */
export function LessonText({ paragraphs }: { paragraphs: string[] }) {
  const [open, setOpen] = useState<Open | null>(null);
  const baseId = useId();

  return (
    <div className="flex flex-col gap-3 text-base leading-relaxed">
      {paragraphs.map((text, i) => {
        const entry = open?.paragraph === i ? getGlossaryEntry(open.id) : undefined;
        const definitionId = `${baseId}-${i}`;
        const parts: ReactNode[] = [];
        let cursor = 0;
        for (const match of text.matchAll(TERM)) {
          const [whole, id, shown] = match;
          parts.push(text.slice(cursor, match.index));
          cursor = match.index + whole.length;
          const label = shown ?? id!;
          if (!getGlossaryEntry(id!)) {
            parts.push(label);
            continue;
          }
          const expanded = open?.paragraph === i && open.id === id;
          parts.push(
            <button
              key={match.index}
              type="button"
              className={`cursor-pointer rounded-sm border-0 bg-transparent p-0 text-left font-medium text-inherit underline decoration-accent decoration-dotted decoration-2 underline-offset-[3px] hover:decoration-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${expanded ? "bg-accent-soft decoration-solid" : ""}`}
              aria-expanded={expanded}
              aria-controls={definitionId}
              onClick={() => setOpen(expanded ? null : { paragraph: i, id: id! })}
            >
              {label}
            </button>,
          );
        }
        parts.push(text.slice(cursor));

        return (
          <Fragment key={text}>
            <p>{parts}</p>
            <div id={definitionId} className="-mt-1 empty:hidden">{entry && <Definition entry={entry} onClose={() => setOpen(null)} />}</div>
          </Fragment>
        );
      })}
    </div>
  );
}

export function Definition({ entry, onClose }: { entry: GlossaryEntry; onClose?: () => void }) {
  const source = REFERENCES.find((r) => r.id === entry.source);
  return (
    <div className="animate-fade rounded-r-lg border-l-2 border-accent bg-surface px-3.5 py-2.5 text-sm leading-normal" role="note">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-semibold">{entry.term}</p>
        {onClose && (
          <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-xs text-muted underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" onClick={onClose}>
            Fechar
          </button>
        )}
      </div>
      <p className="mt-0.5 text-foreground/90">{entry.definition}</p>
      {source && (
        <a className="mt-1 inline-block text-xs text-muted underline underline-offset-2" href={source.url} target="_blank" rel="noopener noreferrer">
          Fonte: {source.short}
        </a>
      )}
    </div>
  );
}

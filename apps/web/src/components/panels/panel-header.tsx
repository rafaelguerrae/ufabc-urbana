import type { ReactNode } from "react";

import { CloseButton } from "#components/common/button";

interface PanelHeaderProps {
  title: string;
  closeLabel: string;
  onClose: () => void;
  /** Small line above the title (for example the chapter of a lesson). */
  eyebrow?: ReactNode;
  /** Control at the start of the top row, before the eyebrow (for example a back button). */
  leading?: ReactNode;
  /** Extra row under the title (for example a progress bar). */
  children?: ReactNode;
}

/**
 * Sticky header for a SheetPanel: the title and the close button share one row and stay
 * visible while the panel content scrolls. The negative offsets cancel the sheet's padding so the bar is flush.
 */
export function PanelHeader({ title, closeLabel, onClose, eyebrow, leading, children }: PanelHeaderProps) {
  return (
    <header className="sticky top-[-20px] z-3 -mx-5 -mt-5 flex flex-col gap-2.5 border-b border-border bg-surface px-5 pt-3.5 pb-3.5 mobile:top-0 mobile:mt-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1 pt-1.5">
          {(leading || eyebrow) && (
            <div className="flex items-center gap-2 text-xs text-muted">
              {leading}
              {eyebrow}
            </div>
          )}
          <h2 className="font-serif text-xl leading-tight font-semibold text-balance mobile:text-lg">{title}</h2>
        </div>
        <CloseButton label={closeLabel} onClick={onClose} />
      </div>
      {children}
    </header>
  );
}

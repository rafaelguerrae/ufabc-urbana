import type { ButtonHTMLAttributes } from "react";

/** "selected" is the chosen option of a group of secondary buttons. */
type Variant = "primary" | "secondary" | "ghost" | "selected";
type Size = "md" | "sm";

const BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition-[background-color,border-color,color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-default disabled:opacity-40 disabled:active:scale-100 motion-reduce:transition-none";
const VARIANT: Record<Variant, string> = {
  primary: "border border-transparent bg-accent text-accent-contrast hover:bg-accent/90",
  secondary: "border border-border bg-surface text-foreground hover:bg-hover",
  ghost: "border border-transparent bg-transparent text-foreground hover:bg-hover",
  selected: "border border-foreground bg-foreground text-surface",
};
const SIZE: Record<Size, string> = {
  md: "min-h-11 px-4 text-sm",
  sm: "min-h-9 px-3 text-sm",
};

/** Class names of a button, for links or radios that must look like one. */
export function buttonClass(variant: Variant = "secondary", size: Size = "md") {
  return `${BASE} ${VARIANT[variant]} ${SIZE[size]}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "secondary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass(variant, size)} ${className ?? ""}`} {...props} />;
}

/** The X used to close panels, the same icon as the search field's clear button. */
export function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className="grid size-9 flex-none cursor-pointer mobile:-my-1 mobile:size-11 place-items-center rounded-lg border-0 bg-transparent text-muted transition-[background-color,color,scale] duration-150 hover:bg-hover hover:text-foreground active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      onClick={onClick}
      aria-label={label}
      title="Fechar (Esc)"
    >
      <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  );
}

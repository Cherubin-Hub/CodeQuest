"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

/**
 * A top-bar stat that opens a small popover on click.
 * Closes on Escape (focus goes back to the button) or a click outside. `children` gets a `close` callback.
 */
export function StatPopover({
  label,
  trigger,
  triggerClassName = "",
  panelClassName = "",
  children,
}: {
  label: string;
  trigger: React.ReactNode;
  triggerClassName?: string;
  panelClassName?: string;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Keep the panel inside the viewport: start right-aligned to the button and
  // nudge it sideways if it would spill off either edge.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    const place = () => {
      // Measure from the trigger and the unscaled width (the pop-in animation scales the panel).
      const anchor = rootRef.current?.getBoundingClientRect();
      if (!anchor) return;
      const width = panel.offsetWidth;
      const left = anchor.right - width;
      const margin = 8;
      const vw = document.documentElement.clientWidth;
      let shift = 0;
      if (left < margin) shift = margin - left;
      else if (anchor.right > vw - margin) shift = vw - margin - anchor.right;
      panel.style.translate = `${shift}px 0`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={label}
        className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-[5px] font-black tabular-nums transition-colors hover:border-faint ${
          open ? "border-faint bg-card-2" : "border-line bg-card"
        } ${triggerClassName}`}
      >
        {trigger}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label={label}
          className={`animate-pop absolute right-0 top-full z-40 mt-2 rounded-2xl border-2 border-line bg-card shadow-2xl shadow-black/40 ${panelClassName}`}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

"use client";

import { Loader2 } from "lucide-react";
import { createPortal } from "react-dom";

/** Render outside cards/popovers so their transforms cannot clip the feedback. */
export function OpeningIndicator({ label }: { label: string }) {
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-8 z-[100] flex justify-center px-4">
      <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-2xl border-2 border-primary/40 bg-card px-6 py-4 font-extrabold text-ink shadow-[var(--shadow-soft)]">
        <Loader2 size={22} aria-hidden className="animate-spin motion-reduce:animate-none text-primary" />
        {label}
      </div>
    </div>,
    document.body,
  );
}

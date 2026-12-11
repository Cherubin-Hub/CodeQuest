"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { OpeningIndicator } from "@/components/ui/OpeningIndicator";

export function JourneySubmitButton({ className, style, children }: { className: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <>
      <button
        type="submit"
        style={style}
        disabled={pending}
        aria-busy={pending}
        className={`${className} relative w-full text-left transition-colors hover:border-primary/60 disabled:cursor-wait disabled:border-primary/60`}
      >
        <span className={pending ? "opacity-20" : undefined}>{children}</span>
        {pending && (
          <span aria-hidden className="absolute inset-0 flex items-center justify-center gap-2 rounded-[inherit] bg-card/80 text-sm font-extrabold text-primary">
            <Loader2 size={18} className="animate-spin motion-reduce:animate-none" />
            Opening journey…
          </span>
        )}
      </button>
      {pending && <OpeningIndicator label="Opening journey…" />}
    </>
  );
}

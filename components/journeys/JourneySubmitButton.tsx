"use client";

import { useFormStatus } from "react-dom";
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
        {children}
      </button>
      {pending && <OpeningIndicator label="Opening journey…" />}
    </>
  );
}

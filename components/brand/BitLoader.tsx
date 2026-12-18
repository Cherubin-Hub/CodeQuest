"use client";

import { useEffect, useState } from "react";
import { Bit } from "./Bit";

const TIPS = ["Packing your backpack…", "Polishing your gems…", "Waking up Bit…", "Tip: Ctrl+Enter runs your code", "Drawing today's quest map…"];
const WORD = "CodeQuest";

/** Bit hopping while gems orbit, a waving wordmark, a striped bar and rotating tips. */
export function BitLoader({ label = "Loading…" }: { label?: string }) {
  const [tip, setTip] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTip((n) => (n + 1) % TIPS.length), 1400);
    return () => clearInterval(t);
  }, []);

  return (
    <div role="status" className="flex flex-col items-center gap-[18px]">
      {/* Announced once; the animation and rotating tips below are decorative. */}
      <span className="sr-only">{label}</span>
      <div className="relative h-[150px] w-[150px]" aria-hidden>
        <div className="ld-shadow absolute left-[50px] top-[120px] h-[9px] w-[50px] rounded-[50%] bg-black/30" />
        <div className="ld-hop absolute left-[35px] top-[30px]">
          <Bit size={80} />
        </div>
        {["💎", "⭐", "⚡"].map((g, i) => (
          <span key={g} className="ld-orbit absolute left-[67px] top-[67px] text-base" style={{ "--d": `${-i * 0.8}s` } as React.CSSProperties}>
            {g}
          </span>
        ))}
      </div>
      <div className="text-[26px] font-black" aria-hidden>
        {WORD.split("").map((c, k) => (
          <span key={k} className={`ld-wave ${k >= 4 ? "text-gem" : ""}`} style={{ "--k": k } as React.CSSProperties}>
            {c}
          </span>
        ))}
      </div>
      <div className="h-3.5 w-60 overflow-hidden rounded-full bg-locked shadow-[inset_0_2px_0_rgb(0_0_0/0.15)]" aria-hidden>
        <i className="ld-stripes ld-progress block h-full rounded-full" />
      </div>
      <p className="min-h-5 text-sm text-muted" aria-hidden>
        {TIPS[tip]}
      </p>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Bit, Wordmark } from "@/components/brand/Bit";
import { RoadMap, type RoadNode } from "@/components/journey/RoadMap";

const SAMPLE: RoadNode[] = [
  { key: "a", title: "Hello, world", status: "completed" },
  { key: "b", title: "Variables", status: "completed" },
  { key: "c", title: "Loops", status: "current" },
];

const TICKER = [
  { icon: "🔥", text: "Keep your daily streak alive" },
  { icon: "💎", text: "Earn XP and gems for every lesson" },
  { icon: "🏆", text: "Climb the weekly league" },
  { icon: "🗺️", text: "Follow your quest road, one stop at a time" },
  { icon: "⚡", text: "Run real code with instant feedback" },
];

const LANGS = ["🟨 JavaScript", "🐍 Python", "🗄️ SQL", "🌐 HTML & CSS", "⚛️ React", "🔷 TypeScript", "📱 React Native", "🟩 Node.js", "▲ Next.js"];

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/** Left panel of the login / signup card: a living quest road with Bit, behind a headline. */
export function AuthScene() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 2600);
    return () => clearInterval(t);
  }, []);
  const item = TICKER[tick % TICKER.length];

  return (
    <section className="relative hidden overflow-hidden border-r-2 border-line bg-panel md:block">
      {/* The road, scaled to fit, slightly faded so the copy stays readable. */}
      <div inert className="absolute inset-x-0 top-[40px] origin-top scale-[0.62]">
        <RoadMap nodes={SAMPLE} delayFrom={2} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-50% via-panel/80 via-65% to-panel" />

      <div className="relative flex h-full flex-col justify-between p-8">
        <div className="auth-in flex items-center gap-2 self-start text-[21px]" style={delay(0)}>
          <Bit size={34} />
          <Wordmark />
        </div>

        <div>
          {/* Tagline, not a heading: the form's "Welcome back!" is the page heading (this panel is hidden on phones). */}
          <p className="auth-in text-balance text-3xl font-black leading-tight" style={delay(120)}>
            Level up your coding skills, <span className="text-gem">one quest at a time.</span>
          </p>
          <div
            key={tick}
            className="auth-ticker mt-4 inline-flex items-center gap-2 rounded-full border-2 border-line bg-card px-3.5 py-2 text-sm font-extrabold"
          >
            <span className="text-lg" aria-hidden>
              {item.icon}
            </span>
            {item.text}
          </div>
          <div className="auth-in mt-5 overflow-hidden" style={delay(260)}>
            <div className="auth-marquee flex w-max gap-2">
              {/* The list is doubled for a seamless loop; the copy is hidden from screen readers. */}
              {[...LANGS, ...LANGS].map((l, i) => (
                <span key={i} aria-hidden={i >= LANGS.length || undefined} className="rounded-full border-2 border-line bg-card px-3 py-1 text-xs font-extrabold text-ink/90">
                  {l}
                </span>
              ))}
            </div>
          </div>
          <p className="auth-in mt-4 text-xs font-bold text-muted" style={delay(360)}>
            Bite-sized lessons. Real code. Instant feedback.
          </p>
        </div>
      </div>
    </section>
  );
}

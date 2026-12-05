"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { buildScene, type SceneLesson } from "@/components/journey/questScenes";
import { useTheme } from "@/components/theme/ThemeProvider";

const SAMPLE: SceneLesson[] = [
  { title: "Hello, world", status: "completed", mastery: false },
  { title: "Variables", status: "completed", mastery: false },
  { title: "If and else", status: "completed", mastery: false },
  { title: "Loops", status: "current", mastery: false },
  { title: "Functions", status: "locked", mastery: false },
  { title: "Loop mastery", status: "locked", mastery: true },
];

const TICKER = [
  { icon: "🔥", text: "Keep your daily streak alive" },
  { icon: "💎", text: "Earn XP and gems for every lesson" },
  { icon: "🏆", text: "Climb the weekly league" },
  { icon: "🗺️", text: "Pick from 12 animated map themes" },
  { icon: "⚡", text: "Run real code with instant feedback" },
];

const noop = () => () => {};

const LANGS = ["🟨 JavaScript", "🐍 Python", "🗄️ SQL", "⚛️ React", "🔷 TypeScript", "📱 React Native"];

/** Left panel of the login / signup card: the learner's chosen quest map, alive behind a headline. */
export function AuthScene() {
  const { quest, light } = useTheme();
  // The scene depends on the resolved light/dark mode, which only the browser knows.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 2600);
    return () => clearInterval(t);
  }, []);
  const scene = useMemo(() => buildScene(quest === "classic" ? "island" : quest, SAMPLE, light, "auth"), [quest, light]);
  const item = TICKER[tick % TICKER.length];

  return (
    <section className="relative hidden overflow-hidden md:block">
      {mounted && (
        <svg
          viewBox={`0 0 ${scene.w} ${scene.h}`}
          preserveAspectRatio="xMidYMid slice"
          className="auth-pan absolute inset-0 h-full w-full font-sans"
          aria-hidden
          dangerouslySetInnerHTML={{ __html: scene.svg }}
        />
      )}
      {/* Fade the map toward the bottom so the copy stays readable. */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-15% via-bg/75 via-55% to-bg" />
      <div className="relative flex h-full flex-col justify-between p-8">
        <div className="auth-in flex items-center gap-2 self-start rounded-2xl bg-card/85 px-3 py-2 backdrop-blur" style={{ "--d": "0ms" } as React.CSSProperties}>
          <LogoMark size={30} />
          <span className="text-xl font-black text-primary">
            Code<span className="text-ink">Quest</span>
          </span>
        </div>

        <div>
          <h1 className="auth-in text-3xl font-black leading-tight" style={{ "--d": "120ms" } as React.CSSProperties}>
            Level up your coding skills, <span className="text-primary">one quest at a time.</span>
          </h1>
          <div
            key={tick}
            className="auth-ticker mt-4 inline-flex items-center gap-2 rounded-xl border border-line bg-card/90 px-3 py-2 text-sm font-extrabold backdrop-blur"
          >
            <span className="text-lg">{item.icon}</span>
            {item.text}
          </div>
          <div className="auth-in mt-5 overflow-hidden" style={{ "--d": "260ms" } as React.CSSProperties}>
            <div className="auth-marquee flex w-max gap-2">
              {[...LANGS, ...LANGS].map((l, i) => (
                <span key={i} className="rounded-full border border-line bg-card/80 px-3 py-1 text-xs font-extrabold text-ink/90">
                  {l}
                </span>
              ))}
            </div>
          </div>
          <p className="auth-in mt-4 text-xs font-bold text-muted" style={{ "--d": "360ms" } as React.CSSProperties}>
            Bite-sized lessons. Real code. Instant feedback.
          </p>
        </div>
      </div>
    </section>
  );
}

/** Code symbols drifting in the page background. */
export function FloatingGlyphs() {
  const glyphs = ["{ }", "</>", "=>", "( )", "[ ]", "#", "&&", "fn", ";", "++", "</>", "{ }"];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {glyphs.map((g, i) => (
        <span
          key={i}
          className="auth-glyph absolute font-mono font-black text-primary/15"
          style={
            {
              left: `${(i * 83) % 100}%`,
              top: `${(i * 47) % 100}%`,
              fontSize: `${18 + ((i * 7) % 26)}px`,
              "--d": `${-i * 1.7}s`,
              "--t": `${14 + (i % 5) * 3}s`,
            } as React.CSSProperties
          }
        >
          {g}
        </span>
      ))}
    </div>
  );
}

import type { LessonKind, LessonStatus } from "@/lib/types";

const PALETTE = {
  completed: { top: "#22c55e", side: "#15803d", edge: "#4ade80" },
  mastery: { top: "#e0a526", side: "#a16207", edge: "#fcd34d" },
  current: { top: "#2aa7dd", side: "#1a6f96", edge: "#7dd3fc" },
  locked: { top: "#3a3b3f", side: "#2a2b2e", edge: "#4b4d52" },
};

/** Isometric 3D-ish tile used for lessons on the journey map. */
export function LessonTile({ status, kind, size = 30 }: { status: LessonStatus; kind: LessonKind; size?: number }) {
  const key = status === "locked" ? "locked" : kind !== "theory_practice" ? "mastery" : status === "completed" ? "completed" : "current";
  const c = PALETTE[key];
  const icon =
    status === "locked" ? "lock" : status === "completed" && kind === "theory_practice" ? "check" : "play";

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      {/* base / side */}
      <path d="M16 9 30 16v5L16 28 2 21v-5Z" fill={c.side} />
      {/* top face */}
      <path d="M16 4 30 11.5 16 19 2 11.5Z" fill={c.top} />
      <path d="M16 4 30 11.5 16 19 2 11.5Z" fill="none" stroke={c.edge} strokeOpacity="0.5" strokeWidth="0.8" />
      <g transform="translate(16 11.5) scale(1 0.62)">
        {icon === "check" && (
          <path d="M-5 0-1.5 3.5 5.5-3.5" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {icon === "play" && <path d="M-3-5 5 0-3 5Z" fill="#fff" />}
        {icon === "lock" && (
          <g fill="none" stroke="#9ea3a9" strokeWidth="1.8">
            <rect x="-4.5" y="-1" width="9" height="6.5" rx="1.5" fill="#9ea3a9" stroke="none" />
            <path d="M-2.6-1v-2.2a2.6 2.6 0 0 1 5.2 0V-1" />
          </g>
        )}
      </g>
      {/* side shading */}
      <path d="M16 19v9L2 21v-9.5Z" fill="#000" opacity="0.12" />
    </svg>
  );
}

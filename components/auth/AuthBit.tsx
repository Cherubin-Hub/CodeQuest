"use client";

/**
 * Bit, reacting to the form: its eyes follow the caret while you type your email or username,
 * it covers its eyes while you type a password, and peeks when the password is shown.
 */
export function AuthBit({
  look,
  cover,
  peek,
  size = 96,
}: {
  /** -1 (left) … 1 (right); null = idle. */
  look: number | null;
  cover: boolean;
  peek: boolean;
  size?: number;
}) {
  const dx = look === null ? 0 : look * 4;
  const dy = look === null ? 0 : 2.5;
  const arm = (side: -1 | 1) => {
    const up = cover && !(peek && side === 1);
    return {
      // Swing each arm from Bit's side up over the matching eye.
      transform: up ? `translate(${side * -17.5}px, -9px) rotate(${side * -12}deg) scale(1.25)` : "none",
      transformBox: "fill-box" as const,
      transformOrigin: "center bottom",
      transition: "transform 260ms cubic-bezier(.3,1.5,.5,1)",
    };
  };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="overflow-visible">
      <ellipse cx="32" cy="60" rx="14" ry="3" fill="#000" opacity="0.2" className="auth-shadow" />
      <g className="auth-hover">
        <line x1="32" y1="12" x2="32" y2="5" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="32" cy="5" r="3.2" fill="#fde047" className="auth-blink-light" />
        <rect x="12" y="12" width="40" height="36" rx="13" fill="#1f8fc2" />
        <rect x="12" y="10" width="40" height="36" rx="13" fill="#38bdf8" />
        <rect x="18" y="17" width="28" height="19" rx="8" fill="#0c2a3a" />
        <g style={{ transform: `translate(${dx}px, ${dy}px)`, transition: "transform 180ms ease-out" }}>
          <g className="auth-eyes">
            <circle cx="26" cy="26.5" r="3.4" fill="#7dd3fc" />
            <circle cx="38" cy="26.5" r="3.4" fill="#7dd3fc" />
            <circle cx="27" cy="25.5" r="1.1" fill="#fff" />
            <circle cx="39" cy="25.5" r="1.1" fill="#fff" />
          </g>
        </g>
        <path
          d={cover && !peek ? "M28 32.5q4 -2 8 0" : "M28 31.5q4 3 8 0"}
          stroke="#7dd3fc"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          style={{ transition: "d 200ms" }}
        />
        <rect x="5" y="25" width="7" height="13" rx="3.5" fill="#1f8fc2" style={arm(-1)} />
        <rect x="52" y="25" width="7" height="13" rx="3.5" fill="#1f8fc2" style={arm(1)} />
      </g>
    </svg>
  );
}

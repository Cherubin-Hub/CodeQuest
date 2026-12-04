/** "Bit" — CodeQuest's original mascot: a little floating robot-byte with an antenna. */
export function Mascot({ size = 64, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="58" rx="14" ry="3" fill="#000" opacity="0.25" />
      <line x1="32" y1="12" x2="32" y2="5" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="5" r="3.2" fill="#fde047" />
      <rect x="12" y="12" width="40" height="36" rx="13" fill="#1f8fc2" />
      <rect x="12" y="10" width="40" height="36" rx="13" fill="#38bdf8" />
      <rect x="18" y="17" width="28" height="19" rx="8" fill="#0c2a3a" />
      <circle cx="26" cy="26.5" r="3.4" fill="#7dd3fc" />
      <circle cx="38" cy="26.5" r="3.4" fill="#7dd3fc" />
      <circle cx="27" cy="25.5" r="1.1" fill="#fff" />
      <circle cx="39" cy="25.5" r="1.1" fill="#fff" />
      <path d="M28 31.5q4 3 8 0" stroke="#7dd3fc" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <rect x="6" y="24" width="6" height="12" rx="3" fill="#1f8fc2" />
      <rect x="52" y="24" width="6" height="12" rx="3" fill="#1f8fc2" />
      <rect x="22" y="40" width="20" height="3" rx="1.5" fill="#1f8fc2" opacity="0.6" />
    </svg>
  );
}

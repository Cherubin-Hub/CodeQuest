import Link from "next/link";

export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="cq-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#1f8fc2" />
        </linearGradient>
      </defs>
      <rect x="2" y="4" width="28" height="26" rx="8" fill="#145b7d" />
      <rect x="2" y="2" width="28" height="26" rx="8" fill="url(#cq-g)" />
      <path d="M12 10 7 15l5 5M20 10l5 5-5 5" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.5 9.5 14.5 20.5" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 px-2" aria-label="CodeQuest home">
      <LogoMark />
      <span className="text-[1.6rem] font-black tracking-tight text-primary">
        Code<span className="text-ink">Quest</span>
      </span>
    </Link>
  );
}

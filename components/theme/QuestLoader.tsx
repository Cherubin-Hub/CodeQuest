"use client";

import { useTheme } from "@/components/theme/ThemeProvider";
import { questTheme, type QuestKey } from "@/lib/theme";

const ART: Record<QuestKey, string> = {
  island: [0, 1, 2].map((i) => `<g class="q-pp" style="animation-delay:${i * 0.3}s"><polygon points="${20 + i * 45},64 ${40 + i * 45},54 ${60 + i * 45},64 ${40 + i * 45},74" fill="#10b981"/><polygon points="${20 + i * 45},64 ${40 + i * 45},74 ${40 + i * 45},82 ${20 + i * 45},72" fill="#047857"/></g>`).join(""),
  stars: `<circle cx="80" cy="50" r="22" fill="#8b5cf6"/><ellipse cx="80" cy="50" rx="46" ry="11" fill="none" stroke="#c4b5fd" stroke-width="3"/><g style="transform-origin:80px 50px;animation:q-spin 1.6s linear infinite"><circle cx="126" cy="50" r="6" fill="#f5b301"/></g>`,
  tower: [0, 1, 2, 3].map((i) => `<g class="q-pp" style="animation-delay:${i * 0.25}s"><rect x="${30 + i * 28}" y="44" width="8" height="34" rx="2" fill="#78350f"/><path d="M${34 + i * 28} 26 q8 10 0 18 q-8 -8 0 -18z" fill="#f97316" class="q-tw"/></g>`).join(""),
  pixel: `<g shape-rendering="crispEdges" class="q-bob"><rect x="66" y="30" width="28" height="24" fill="#38bdf8"/><rect x="72" y="36" width="6" height="6" fill="#fff"/><rect x="82" y="36" width="6" height="6" fill="#fff"/><rect x="68" y="54" width="8" height="10" fill="#0369a1"/><rect x="84" y="54" width="8" height="10" fill="#0369a1"/></g><rect x="40" y="70" width="80" height="10" fill="#16a34a"/>`,
  metro: `<rect x="10" y="70" width="140" height="5" rx="2" fill="#94a3b8"/><rect x="40" y="40" width="80" height="26" rx="9" fill="#0ea5e9"><animate attributeName="x" from="-90" to="40" dur="1.1s" repeatCount="indefinite"/></rect>`,
  tree: `<path d="M80 92 V50 M80 66 L50 36 M80 66 L110 36" stroke="#22c55e" stroke-width="6" fill="none" stroke-linecap="round" class="q-dr"/><circle cx="80" cy="42" r="9" fill="#f5b301" class="q-pp" style="animation-delay:.8s"/>`,
  board: `<g transform="translate(80 52)"><g class="q-spn" style="animation-duration:1s"><rect x="-26" y="-26" width="52" height="52" rx="12" fill="#fff" stroke="#f97362" stroke-width="4"/><circle cx="-11" cy="-11" r="5" fill="#f97362"/><circle cx="0" cy="0" r="5" fill="#f97362"/><circle cx="11" cy="11" r="5" fill="#f97362"/></g></g>`,
  garden: `<rect x="40" y="82" width="80" height="12" rx="6" fill="#a16207"/><path d="M80 84 V46" stroke="#16a34a" stroke-width="6" class="q-dr"/><ellipse cx="68" cy="50" rx="12" ry="7" fill="#22c55e" class="q-pp" style="animation-delay:.6s"/><ellipse cx="92" cy="44" rx="12" ry="7" fill="#22c55e" class="q-pp" style="animation-delay:.8s"/>`,
  circuit: `<rect x="50" y="30" width="60" height="44" rx="8" fill="#10b981"/><text x="80" y="58" text-anchor="middle" font-size="13" font-weight="900" fill="#052e16" font-family="ui-monospace,monospace">BOOT</text><path d="M10 52 H50 M110 52 H150" stroke="#facc15" stroke-width="5" class="q-fl"/>`,
  race: [0, 1, 2].map((i) => `<circle cx="${50 + i * 30}" cy="52" r="11" fill="${i < 2 ? "#ef4444" : "#22c55e"}" class="q-pp" style="animation-delay:${i * 0.35}s"/>`).join(""),
  dive: [0, 1, 2, 3, 4].map((i) => `<circle cx="${60 + i * 10}" cy="96" r="${4 + (i % 3) * 2}" fill="none" stroke="#22d3ee" stroke-width="3" class="q-bub" style="animation-delay:${i * 0.25}s;animation-duration:1.5s"/>`).join(""),
  comic: [0, 1, 2].map((i) => `<rect x="${20 + i * 42}" y="22" width="36" height="62" fill="#fff" stroke="#111" stroke-width="4" class="q-pp" style="animation-delay:${i * 0.3}s"/>`).join(""),
  classic: [0, 1, 2].map((i) => `<rect x="30" y="${24 + i * 22}" width="100" height="14" rx="7" fill="#2aa7dd" opacity="${1 - i * 0.25}" class="q-pp" style="animation-delay:${i * 0.2}s"/>`).join(""),
};

/** Theme-matched loading animation: the chosen map's own mini scene, caption and a striped progress bar. */
export function QuestLoader({ quest, className = "" }: { quest?: QuestKey; className?: string }) {
  const { quest: current } = useTheme();
  const key = quest ?? current;
  const t = questTheme(key);
  return (
    <div role="status" aria-busy="true" className={`grid place-items-center rounded-2xl border border-line bg-card py-14 ${className}`}>
      <div className="text-center">
        <svg width="160" height="104" viewBox="0 0 160 104" aria-hidden dangerouslySetInnerHTML={{ __html: ART[key] }} />
        <p className="mt-2 text-lg font-black">{t.loading}</p>
        <p className="mt-1 text-sm font-bold text-muted">Tip: short daily sessions beat long weekly ones.</p>
        <div className="mx-auto mt-4 h-3 w-56 overflow-hidden rounded-full bg-card-2">
          <div className="q-loadbar h-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

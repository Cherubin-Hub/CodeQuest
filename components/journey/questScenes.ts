// Builds the SVG for one chapter of the quest map in each visual theme.
// Every scene lays out any number of lessons and returns hit boxes so the map
// component can put real, focusable buttons on top of the drawing.

import type { LessonStatus } from "@/lib/types";
import type { QuestKey } from "@/lib/theme";

export type SceneLesson = { title: string; status: LessonStatus; mastery: boolean };
export type Hit = { x: number; y: number; w: number; h: number };
export type Scene = { w: number; h: number; svg: string; hits: Hit[] };

type State = "done" | "now" | "lock";
type Ctx = { L: SceneLesson[]; light: boolean; uid: string; n: number; cur: number };
type Pt = [number, number];

const W = 600;

// ---------- helpers ----------
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const short = (s: string, n: number) => esc(s.length > n ? s.slice(0, n - 1) + "…" : s);
const st = (l: SceneLesson): State => (l.status === "completed" ? "done" : l.status === "current" ? "now" : "lock");
const delay = (i: number) => `style="animation-delay:${(0.08 + i * 0.07).toFixed(2)}s"`;
const T = (x: number, y: number, t: string, size = 13, fill = "currentColor", weight = 800, anchor = "middle", extra = "") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${t}</text>`;
const RING = (x: number, y: number, r: number, c: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="5" class="q-pr"/>`;
const BUBBLE = (x: number, y: number, t: string, light: boolean) =>
  `<g class="q-bob"><rect x="${x - 36}" y="${y - 16}" width="72" height="26" rx="9" fill="${light ? "#fff" : "#1f232d"}" stroke="${light ? "#e6dccb" : "#3a3f4d"}" stroke-width="2"/>${T(x, y + 2, t, 12, "#22c55e", 900)}</g>`;

/** Bit, the CodeQuest mascot. The float animation sits on the inner group so it doesn't fight the position transform. */
export const BIT = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="q-bob"><rect x="-3" y="-34" width="6" height="10" rx="3" fill="#7dd3fc"/><circle cx="0" cy="-36" r="5" fill="#f5b301"/><rect x="-24" y="-24" width="48" height="40" rx="14" fill="#38bdf8"/><rect x="-17" y="-16" width="34" height="20" rx="8" fill="#0c4a6e"/><circle cx="-8" cy="-6" r="4" fill="#a5f3fc"/><circle cx="8" cy="-6" r="4" fill="#a5f3fc"/><rect x="-14" y="18" width="10" height="8" rx="3" fill="#0284c7"/><rect x="4" y="18" width="10" height="8" rx="3" fill="#0284c7"/></g></g>`;

/** Smooth curve through points (Catmull-Rom → cubic Bézier). */
function smooth(pts: Pt[]) {
  if (pts.length === 0) return "";
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const line = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
const snake = (n: number, sp: number, amp: number, freq: number, phase: number, top = 85, cx = 300): Pt[] =>
  Array.from({ length: n }, (_, i) => [Math.round(cx + amp * Math.sin(i * freq + phase)), top + i * sp]);
/** Index of the last lesson the learner has reached (current, else last completed). */
const reached = (c: Ctx) => (c.cur >= 0 ? c.cur : c.L.filter((l) => l.status === "completed").length - 1);
const box = (p: Pt, w: number, h: number): Hit => ({ x: p[0] - w / 2, y: p[1] - h / 2, w, h });
const icon = (s: State, m: boolean) => (s === "done" ? "✓" : s === "now" ? "★" : m ? "👑" : "🔒");

// ---------- scenes ----------
type Builder = (c: Ctx) => Scene;

const island: Builder = (c) => {
  const { light: Lt, n } = c, P = snake(n, 115, 140, 1.3, -0.9, 90), h = 90 + (n - 1) * 115 + 95, r = reached(c);
  const ink = Lt ? "#0c4a6e" : "#dbeafe";
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#bfe6fb" : "#0d2a44"}"/>`;
  for (let i = 0; i < h / 38; i++)
    o += `<path d="M${(i * 97) % 560} ${20 + ((i * 61) % (h - 30))} q10 -6 20 0 t20 0" stroke="${Lt ? "#fff" : "#1e4a6e"}" stroke-width="3" fill="none" class="q-tw" style="animation-delay:${(i % 7) * 0.3}s"/>`;
  o += `<path d="${smooth(P)}" fill="none" stroke="${Lt ? "#8cc7e6" : "#2b5577"}" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round"/>`;
  if (r > 0) o += `<path d="${smooth(P.slice(0, r + 1))}" fill="none" stroke="#f5b301" stroke-width="5" class="q-fl"/>`;
  const pal = { done: ["#10b981", "#047857", "#065f46"], now: ["#f5b301", "#b7791f", "#92400e"], lock: ["#64748b", "#475569", "#334155"], boss: ["#8b5cf6", "#6d28d9", "#4c1d95"] };
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l), k = s === "lock" && l.mastery ? "boss" : s, col = pal[k], z = 50;
    o += `<g class="q-pp" ${delay(i)}><polygon points="${x - z},${y} ${x},${y - z / 2} ${x + z},${y} ${x},${y + z / 2}" fill="${col[0]}"/><polygon points="${x - z},${y} ${x},${y + z / 2} ${x},${y + z / 2 + 16} ${x - z},${y + 16}" fill="${col[1]}"/><polygon points="${x + z},${y} ${x},${y + z / 2} ${x},${y + z / 2 + 16} ${x + z},${y + 16}" fill="${col[2]}"/>`;
    o += s === "now" ? "" : T(x, y + 6, icon(s, l.mastery), 16, "#fff", 900);
    o += `</g>`;
    if (s === "now")
      o += RING(x, y, 26, "#fff") + `<circle cx="${x}" cy="${y}" r="19" fill="#fff"/>${T(x, y + 6, "★", 18, "#b7791f", 900)}` +
        `<g class="q-sw"><rect x="${x + 30}" y="${y - 52}" width="4" height="46" fill="${ink}"/><polygon points="${x + 34},${y - 52} ${x + 64},${y - 41} ${x + 34},${y - 30}" fill="#f97362"/></g>` +
        BUBBLE(x, y - 58, "START", Lt) + BIT(x < 300 ? x + 140 : x - 140, y + 6, 0.85);
    o += T(x, y + 52, short(l.title, 26), 12, ink);
  });
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 110, 70)) };
};

const stars: Builder = (c) => {
  const { light: Lt, n } = c, P = snake(n, 100, 170, 1.9, 0.4, 80), h = 80 + (n - 1) * 100 + 80, r = reached(c);
  const ink = Lt ? "#3730a3" : "#c7d2fe";
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#dbe7ff" : "#0b0b1f"}"/>`;
  for (let i = 0; i < h / 7; i++)
    o += `<circle cx="${(i * 137) % W}" cy="${(i * 89) % h}" r="${((i % 3) * 0.7 + 0.6).toFixed(1)}" fill="${Lt ? "#8aa3d8" : "#fff"}" class="q-tw" style="animation-delay:${(i % 9) * 0.3}s"/>`;
  o += `<circle cx="540" cy="60" r="34" fill="#7c3aed" opacity=".85"/><ellipse cx="540" cy="60" rx="58" ry="12" fill="none" stroke="#c4b5fd" stroke-width="4" transform="rotate(-14 540 60)"/>`;
  o += `<path d="${line(P)}" fill="none" stroke="${Lt ? "#a5b4fc" : "#3b3b6b"}" stroke-width="3" stroke-dasharray="4 8"/>`;
  if (r > 0) o += `<path d="${line(P.slice(0, r + 1))}" fill="none" stroke="${Lt ? "#7c3aed" : "#c4b5fd"}" stroke-width="3" class="q-dr"/>`;
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l);
    if (s === "now") {
      o += RING(x, y, 24, "#f5b301") +
        `<path class="q-pp" ${delay(i)} d="M${x} ${y - 22} L${x + 7} ${y - 7} L${x + 22} ${y - 7} L${x + 10} ${y + 3} L${x + 14} ${y + 20} L${x} ${y + 10} L${x - 14} ${y + 20} L${x - 10} ${y + 3} L${x - 22} ${y - 7} L${x - 7} ${y - 7}Z" fill="#f5b301"/>` +
        BUBBLE(x, y - 44, "START", Lt) + BIT(x < 300 ? x + 120 : x - 120, y + 8, 0.8);
    } else if (s === "lock" && l.mastery) {
      o += `<path class="q-pp" ${delay(i)} d="M${x} ${y - 14} L${x + 12} ${y} L${x} ${y + 14} L${x - 12} ${y}Z" fill="${Lt ? "#c4b5fd" : "#4c3d8f"}"/>`;
    } else {
      o += `<circle class="q-pp" ${delay(i)} cx="${x}" cy="${y}" r="${s === "done" ? 13 : 9}" fill="${s === "done" ? "#c4b5fd" : Lt ? "#a5b4fc" : "#3b3b6b"}"/>`;
      if (s === "done") o += T(x, y + 5, "✓", 12, "#4c1d95", 900);
    }
    o += T(x, y + 36, short(l.title, 26), 12, s === "lock" ? (Lt ? "#7c83b8" : "#6b6fa0") : ink);
  });
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 90, 70)) };
};

const tower: Builder = (c) => {
  const { light: Lt, n } = c, FH = 60, h = 130 + n * FH + 30, top = 100;
  const stone = Lt ? "#d6c7ad" : "#2a2433";
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#efe6d6" : "#17141c"}"/>`;
  o += `<rect x="175" y="${top}" width="250" height="${h - top}" fill="${stone}"/><polygon points="155,${top + 2} 300,${top - 80} 445,${top + 2}" fill="#f97362"/>`;
  for (let i = 0; i < 10; i++) o += `<rect x="${175 + i * 25}" y="${top - 12}" width="14" height="14" fill="${stone}"/>`;
  const P: Pt[] = [];
  c.L.forEach((l, i) => {
    const y = h - 30 - (i + 1) * FH + 5, s = st(l);
    P.push([300, y + 25]);
    const fill = s === "done" ? "#22c55e" : s === "now" ? "#f5b301" : l.mastery ? (Lt ? "#c4b5fd" : "#3b2f5c") : Lt ? "#c2b294" : "#3a3245";
    const label = s === "lock" && l.mastery ? `👹 Boss · ${short(l.title, 18)}` : `${s === "done" ? "✓ " : s === "lock" ? "🔒 " : ""}${short(l.title, 22)}`;
    o += `<g class="q-pp" ${delay(i)}><rect x="195" y="${y}" width="210" height="50" rx="8" fill="${fill}"/>${T(300, y + 30, label, 13, s === "lock" ? (Lt ? "#6b5d45" : "#a59bb5") : "#1b1405")}</g>`;
    o += `<rect x="158" y="${y + 10}" width="7" height="28" rx="2" fill="#78350f"/><rect x="435" y="${y + 10}" width="7" height="28" rx="2" fill="#78350f"/>`;
    if (s !== "lock")
      o += `<path d="M161.5 ${y - 8} q9 10 0 18 q-9 -8 0 -18z" fill="#f97316" class="q-tw" style="animation-delay:${i * 0.2}s"/><path d="M438.5 ${y - 8} q9 10 0 18 q-9 -8 0 -18z" fill="#f97316" class="q-tw" style="animation-delay:${i * 0.2 + 0.5}s"/>`;
    if (s === "now") o += `<rect x="189" y="${y - 6}" width="222" height="62" rx="12" fill="none" stroke="#f5b301" stroke-width="4" class="q-pr"/>` + BIT(510, y + 30, 0.9) + BUBBLE(510, y - 30, "CLIMB!", Lt);
  });
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 210, 50)) };
};

const pixel: Builder = (c) => {
  const { light: Lt, n } = c, P = snake(n, 105, 170, 1.3, -0.7, 95), h = 95 + (n - 1) * 105 + 110;
  let o = `<g shape-rendering="crispEdges"><rect width="${W}" height="${h}" fill="${Lt ? "#8fd3ff" : "#1d1b3a"}"/>`;
  for (let i = 0; i < h / 140; i++) {
    const x = (i * 211) % 520, y = 30 + i * 140;
    o += `<g fill="${Lt ? "#fff" : "#3b3870"}"><rect x="${x}" y="${y}" width="64" height="16"/><rect x="${x + 12}" y="${y - 12}" width="38" height="12"/></g>`;
  }
  o += `<rect x="0" y="${h - 30}" width="${W}" height="30" fill="#9a5b2e"/><rect x="0" y="${h - 38}" width="${W}" height="10" fill="#16a34a"/>`;
  for (let i = 0; i < n - 1; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[i + 1];
    for (let k = 1; k < 6; k++) o += `<rect x="${x1 + ((x2 - x1) * k) / 6 - 3}" y="${y1 + 20 + ((y2 - y1) * k) / 6 - 3}" width="6" height="6" fill="${Lt ? "#fff" : "#4b4790"}"/>`;
  }
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l), col = s === "done" ? "#16a34a" : s === "now" ? "#facc15" : l.mastery ? "#dc2626" : "#6b7280";
    o += `<g class="q-pp" ${delay(i)}><rect x="${x - 44}" y="${y + 6}" width="88" height="28" fill="${col}"/><rect x="${x - 44}" y="${y + 6}" width="88" height="6" fill="#0003"/>${T(x, y + 28, s === "lock" && l.mastery ? "BOSS" : `1-${i + 1}`, 12, "#111", 900, "middle", 'font-family="ui-monospace,monospace"')}</g>`;
    if (s === "done") o += `<g class="q-tw" style="animation-delay:${i * 0.2}s"><rect x="${x - 7}" y="${y - 22}" width="14" height="18" fill="#facc15"/><rect x="${x - 3}" y="${y - 18}" width="6" height="10" fill="#ca8a04"/></g>`;
    if (s === "lock" && !l.mastery) o += `<rect x="${x - 9}" y="${y - 18}" width="18" height="14" fill="${Lt ? "#475569" : "#4b5563"}"/><rect x="${x - 6}" y="${y - 26}" width="12" height="10" fill="none" stroke="${Lt ? "#475569" : "#4b5563"}" stroke-width="3"/>`;
    if (s === "now")
      o += `<g class="q-bob"><rect x="${x - 14}" y="${y - 36}" width="28" height="24" fill="#38bdf8"/><rect x="${x - 8}" y="${y - 30}" width="6" height="6" fill="#fff"/><rect x="${x + 2}" y="${y - 30}" width="6" height="6" fill="#fff"/><rect x="${x - 12}" y="${y - 12}" width="8" height="10" fill="#0369a1"/><rect x="${x + 4}" y="${y - 12}" width="8" height="10" fill="#0369a1"/><rect x="${x - 2}" y="${y - 46}" width="4" height="10" fill="#facc15"/></g>` +
        `<rect x="${x - 50}" y="${y}" width="100" height="40" fill="none" stroke="#facc15" stroke-width="4" class="q-pr"/>`;
    o += T(x, y + 52, short(l.title, 24), 12, Lt ? "#1e3a8a" : "#e0e7ff", 800);
  });
  return { w: W, h, svg: o + "</g>", hits: P.map((p) => box([p[0], p[1] + 10], 100, 64)) };
};

const metro: Builder = (c) => {
  const { light: Lt, n, uid } = c, xs = [140, 300, 460, 460, 300, 140], r = reached(c);
  const P: Pt[] = Array.from({ length: n }, (_, i) => [xs[i % 6], 80 + i * 95]);
  const h = 80 + (n - 1) * 95 + 80, grid = Lt ? "#ece7dc" : "#1c2029";
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#fbfaf7" : "#13161d"}"/>`;
  for (let x = 0; x < W; x += 40) o += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${grid}"/>`;
  for (let y = 0; y < h; y += 40) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${grid}"/>`;
  o += `<path d="M40 ${h * 0.3} H220 L380 ${h * 0.7} H560" fill="none" stroke="#f97362" stroke-width="10" stroke-linecap="round" opacity=".3"/>`;
  o += `<path id="${uid}-m" d="${line(P)}" fill="none" stroke="${Lt ? "#cbd5e1" : "#334155"}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (r > 0) o += `<path d="${line(P.slice(0, r + 1))}" fill="none" stroke="#0ea5e9" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" class="q-dr"/>`;
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l), on = s !== "lock";
    if (s === "now") o += RING(x, y, 18, "#0ea5e9");
    o += `<circle class="q-pp" ${delay(i)} cx="${x}" cy="${y}" r="${s === "now" ? 15 : 11}" fill="${Lt ? "#fff" : "#13161d"}" stroke="${on ? "#0ea5e9" : l.mastery ? "#a855f7" : "#64748b"}" stroke-width="5"/>`;
    const right = x <= 300;
    o += T(right ? x + 26 : x - 26, y + 5, `${s === "done" ? "✓ " : l.mastery && !on ? "👑 " : ""}${short(l.title, 24)}`, 13, on ? (Lt ? "#0f172a" : "#e2e8f0") : Lt ? "#94a3b8" : "#64748b", 800, right ? "start" : "end");
  });
  if (n > 1) o += `<rect x="-16" y="-8" width="32" height="16" rx="6" fill="#f5b301"><animateMotion dur="${n * 1.2}s" repeatCount="indefinite" rotate="auto"><mpath href="#${uid}-m"/></animateMotion></rect>`;
  if (c.cur >= 0) { const [x, y] = P[c.cur]; o += BUBBLE(x, y - 34, "NEXT STOP", Lt) + BIT(x <= 300 ? 520 : 80, y, 0.8); }
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 120, 60)) };
};

const tree: Builder = (c) => {
  const { light: Lt, n } = c, P = snake(n, 100, 150, 1.2, -0.6, 80), h = 80 + (n - 1) * 100 + 90;
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#eef5ea" : "#101820"}"/>`;
  P.forEach(([x, y], i) => {
    if (i % 2) return;
    const sx = x < 300 ? x + 130 : x - 130;
    o += `<line x1="${x}" y1="${y}" x2="${sx}" y2="${y - 40}" stroke="${Lt ? "#d5e0cc" : "#1c2833"}" stroke-width="5"/><circle cx="${sx}" cy="${y - 40}" r="10" fill="${Lt ? "#dfe8d6" : "#1f2a35"}"/>`;
  });
  for (let i = 0; i < n - 1; i++) {
    const a = c.L[i], b = c.L[i + 1], done = st(a) === "done" && st(b) === "done", next = st(a) === "done" && st(b) === "now";
    o += `<line x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[i + 1][0]}" y2="${P[i + 1][1]}" stroke="${done ? "#22c55e" : next ? "#f5b301" : Lt ? "#cbd5c0" : "#26323d"}" stroke-width="8" stroke-linecap="round" ${next ? 'class="q-fl"' : ""}/>`;
  }
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l), fill = s === "done" ? "#22c55e" : s === "now" ? "#f5b301" : l.mastery ? "#7c3aed" : Lt ? "#dfe8d6" : "#1f2a35";
    if (s === "now") o += RING(x, y, 32, "#f5b301");
    o += `<g class="q-pp" ${delay(i)}><polygon points="${x},${y - 30} ${x + 26},${y - 15} ${x + 26},${y + 15} ${x},${y + 30} ${x - 26},${y + 15} ${x - 26},${y - 15}" fill="${fill}" stroke="${Lt ? "#fff" : "#0b1117"}" stroke-width="3"/>${T(x, y + 6, s === "now" ? "↻" : icon(s, l.mastery), 16, s === "lock" && !l.mastery ? (Lt ? "#7d8c72" : "#5b6b78") : "#fff", 900)}</g>`;
    o += T(x, y + 48, short(l.title, 24), 12, s === "lock" ? (Lt ? "#7d8c72" : "#5b6b78") : Lt ? "#14532d" : "#dcfce7");
    if (s === "now") o += BIT(x < 300 ? x + 130 : x - 130, y + 10, 0.85);
  });
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 80, 80)) };
};

const board: Builder = (c) => {
  const { light: Lt, n } = c, rows = Math.ceil(n / 4), h = 80 + (rows - 1) * 120 + 80;
  const P: Pt[] = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / 4), col = row % 2 ? 3 - (i % 4) : i % 4;
    return [120 + col * 120, 80 + row * 120];
  });
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#fff4e0" : "#1a1626"}"/>`;
  o += `<path d="${line(P)}" fill="none" stroke="${Lt ? "#ecd9b4" : "#2b2540"}" stroke-width="22" stroke-linejoin="round"/>`;
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l), fill = s === "done" ? "#22c55e" : s === "now" ? "#f5b301" : l.mastery ? "#dc2626" : Lt ? "#f1e4c8" : "#2b2540";
    o += `<g class="q-pp" ${delay(i)}><rect x="${x - 46}" y="${y - 46}" width="92" height="92" rx="16" fill="${fill}" stroke="${Lt ? "#fff" : "#120f1b"}" stroke-width="4"/>${s === "now" ? "" : T(x, y + 2, s === "done" ? "✓" : l.mastery ? "👑" : String(i + 1), 20, s === "lock" && !l.mastery ? (Lt ? "#a89270" : "#6d6489") : "#fff", 900)}${T(x, y + 30, short(l.title, 12), 10, s === "lock" && !l.mastery ? (Lt ? "#a89270" : "#6d6489") : "#fff", 800)}</g>`;
    if (s === "now")
      o += RING(x, y, 44, "#f5b301") + `<g class="q-bob"><circle cx="${x}" cy="${y - 14}" r="13" fill="#f97362" stroke="#fff" stroke-width="3"/><rect x="${x - 12}" y="${y - 2}" width="24" height="17" rx="6" fill="#f97362" stroke="#fff" stroke-width="3"/></g>`;
  });
  o += `<g transform="translate(565 40)"><g class="q-spn" style="animation-duration:5s"><rect x="-17" y="-17" width="34" height="34" rx="8" fill="#fff" stroke="#f97362" stroke-width="3"/><circle cx="-7" cy="-7" r="3.5" fill="#f97362"/><circle cx="0" cy="0" r="3.5" fill="#f97362"/><circle cx="7" cy="7" r="3.5" fill="#f97362"/></g></g>`;
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 92, 92)) };
};

const garden: Builder = (c) => {
  const { light: Lt, n } = c, SP = 92, h = 110 + n * SP + 50;
  const P: Pt[] = Array.from({ length: n }, (_, i) => [300 + (i % 2 ? 125 : -125), h - 95 - i * SP]);
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#eaf6e4" : "#0f1a17"}"/>`;
  o += Lt ? `<circle cx="540" cy="60" r="34" fill="#fde68a"/>` : `<circle cx="540" cy="60" r="28" fill="#e5e7eb"/><circle cx="529" cy="52" r="28" fill="#0f1a17"/>`;
  o += `<ellipse cx="300" cy="${h + 20}" rx="320" ry="70" fill="${Lt ? "#86c46b" : "#183a2c"}"/>`;
  o += `<path d="M300 ${h - 20} C285 ${h * 0.7} 315 ${h * 0.4} 300 ${P[n - 1][1] - 30}" stroke="#7c4a1e" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l), side = x < 300 ? -1 : 1;
    o += `<path d="M300 ${y + 26} Q${300 + side * 60} ${y + 20} ${x - side * 10} ${y + 4}" stroke="#7c4a1e" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    o += `<g class="q-pp" ${delay(i)}><circle cx="${x - side * 18}" cy="${y - 10}" r="30" fill="#16a34a"/><circle cx="${x + side * 14}" cy="${y - 4}" r="26" fill="#22c55e"/></g>`;
    if (s === "done") o += `<circle cx="${x}" cy="${y}" r="15" fill="#f97362" class="q-pp" ${delay(i + 2)}/><path d="M${x} ${y - 15} q4 -8 10 -8" stroke="#166534" stroke-width="3" fill="none"/>`;
    else if (s === "now") o += RING(x, y, 18, Lt ? "#f59e0b" : "#fff") + `<circle cx="${x}" cy="${y}" r="15" fill="#f5b301" class="q-pp" ${delay(i + 2)}/>`;
    else o += `<circle cx="${x}" cy="${y}" r="9" fill="${l.mastery ? "#a78bfa" : Lt ? "#bbf7d0" : "#14532d"}"/>`;
    o += T(x + side * 50, y + 5, short(l.title, 18), 12, s === "lock" ? (Lt ? "#6b8f5e" : "#4d7c62") : Lt ? "#14532d" : "#dcfce7", 800, side < 0 ? "end" : "start");
  });
  o += BIT(110, h - 50, 0.9);
  for (let i = 0; i < 5; i++) o += `<circle cx="${150 + i * 10}" cy="${h - 70 + (i % 2) * 6}" r="2.5" fill="#7dd3fc" class="q-tw" style="animation-delay:${i * 0.3}s"/>`;
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 90, 80)) };
};

const circuit: Builder = (c) => {
  const { light: Lt, n, uid } = c, P: Pt[] = Array.from({ length: n }, (_, i) => [i % 2 ? 440 : 160, 80 + i * 105]);
  const h = 80 + (n - 1) * 105 + 80;
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#e8f5ee" : "#04211a"}"/>`;
  for (let i = 0; i < h / 12; i++) o += `<circle cx="${(i * 71) % W}" cy="${(i * 113) % h}" r="2" fill="${Lt ? "#b6dcc6" : "#0b3b2e"}"/>`;
  for (let i = 0; i < n - 1; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[i + 1], ym = (y1 + y2) / 2, d = `M${x1} ${y1} V${ym} H${x2} V${y2}`;
    const a = st(c.L[i]), b = st(c.L[i + 1]), on = a === "done" && b === "done", live = a === "done" && b === "now";
    o += `<path ${live ? `id="${uid}-c"` : ""} d="${d}" fill="none" stroke="${on ? "#10b981" : live ? "#facc15" : Lt ? "#b6dcc6" : "#0f4a3a"}" stroke-width="8" stroke-linecap="round" ${live ? 'class="q-fl"' : ""}/>`;
  }
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l), fill = s === "done" ? "#10b981" : s === "now" ? "#facc15" : l.mastery ? "#a855f7" : Lt ? "#cfe5d8" : "#0f3a2f";
    if (s === "now") o += `<rect x="${x - 86}" y="${y - 38}" width="172" height="76" rx="14" fill="none" stroke="#facc15" stroke-width="4" class="q-pr"/>`;
    let pins = "";
    for (const k of [-45, -15, 15, 45]) pins += `<rect x="${x + k - 3}" y="${y - 38}" width="6" height="10" fill="#94a3b8"/><rect x="${x + k - 3}" y="${y + 28}" width="6" height="10" fill="#94a3b8"/>`;
    const ink = s === "lock" && !l.mastery ? (Lt ? "#5f8a72" : "#3f7a64") : "#052e16";
    o += `<g class="q-pp" ${delay(i)}>${pins}<rect x="${x - 75}" y="${y - 28}" width="150" height="56" rx="8" fill="${fill}"/>${T(x, y - 4, s === "lock" && l.mastery ? "CPU · BOSS" : `L${i + 1}${s === "done" ? " ✓" : s === "lock" ? " 🔒" : ""}`, 13, ink, 900, "middle", 'font-family="ui-monospace,monospace"')}${T(x, y + 15, short(l.title, 20), 11, ink, 800)}</g>`;
  });
  if (c.cur > 0) o += `<circle r="7" fill="#fde047"><animateMotion dur="2.4s" repeatCount="indefinite"><mpath href="#${uid}-c"/></animateMotion></circle>`;
  if (c.cur >= 0) { const [x, y] = P[c.cur]; o += BIT(x < 300 ? x + 170 : x - 170, y + 8, 0.8); }
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 150, 60)) };
};

const race: Builder = (c) => {
  const { light: Lt, n, uid } = c, P = snake(n, 105, 160, 1.25, -0.8, 80), h = 80 + (n - 1) * 105 + 80, r = reached(c);
  const road = smooth([[P[0][0], P[0][1] - 60], ...P, [P[n - 1][0], P[n - 1][1] + 60]]);
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#cfe8b8" : "#1b2a17"}"/>`;
  o += `<path d="${road}" fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round"/><path id="${uid}-r" d="${road}" fill="none" stroke="${Lt ? "#555" : "#3a3a3a"}" stroke-width="50" stroke-linecap="round"/><path d="${road}" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="14 14"/>`;
  if (r > 0) o += `<path d="${smooth(P.slice(0, r + 1))}" fill="none" stroke="#ef4444" stroke-width="6" class="q-dr" opacity=".9"/>`;
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l);
    if (s === "now") o += RING(x, y, 24, "#fde047");
    o += `<g class="q-pp" ${delay(i)}><circle cx="${x}" cy="${y}" r="19" fill="${s === "done" ? "#22c55e" : s === "now" ? "#fde047" : "#e5e7eb"}" stroke="#111" stroke-width="3"/>${T(x, y + 5, s === "done" ? "✓" : s === "now" ? String(i + 1) : l.mastery ? "🏆" : "🔒", 13, "#111", 900)}</g>`;
    const right = x < 300;
    o += T(right ? x + 44 : x - 44, y + 5, short(l.title, 20), 12, Lt ? "#1a2e05" : "#ecfccb", 800, right ? "start" : "end");
  });
  const car = (col: string, dur: number, begin: number) =>
    `<g><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" rotate="auto"><mpath href="#${uid}-r"/></animateMotion><rect x="-16" y="-8" width="32" height="16" rx="6" fill="${col}"/><rect x="2" y="-5" width="7" height="10" rx="2" fill="#bae6fd"/></g>`;
  o += car("#ef4444", n * 1.6, 0) + car("#3b82f6", n * 1.5, -2) + car("#a855f7", n * 1.7, -4);
  if (c.cur >= 0) { const [x, y] = P[c.cur]; o += BIT(x < 300 ? x + 200 : x - 200, y + 8, 0.75); }
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 70, 70)) };
};

const dive: Builder = (c) => {
  const { light: Lt, n } = c, P = snake(n, 98, 140, 1.3, -0.5, 80, 330), h = 80 + (n - 1) * 98 + 100;
  let o = `<rect width="${W}" height="${h}" fill="${Lt ? "#c9f1fb" : "#031a2e"}"/><rect y="${h / 2}" width="${W}" height="${h / 2}" fill="${Lt ? "#8fdcef" : "#021220"}" opacity=".7"/>`;
  for (let i = 0; i < 5; i++) o += `<path d="M${i * 130} 0 L${i * 130 + 60} 0 L${i * 130 + 120} ${h} L${i * 130 + 40} ${h}Z" fill="#fff" opacity="${Lt ? 0.16 : 0.04}"/>`;
  o += `<path d="M0 ${h - 30} Q80 ${h - 55} 160 ${h - 32} T330 ${h - 36} T${W} ${h - 44} V${h} H0Z" fill="${Lt ? "#f2d59b" : "#173a4a"}"/>`;
  const frac = n > 1 ? Math.max(0, reached(c)) / (n - 1) : 1;
  o += `<rect x="34" y="40" width="12" height="${h - 90}" rx="6" fill="${Lt ? "#a5e3f2" : "#0b3350"}"/><rect x="34" y="40" width="12" height="${Math.max(12, (h - 90) * frac)}" rx="6" fill="#22d3ee"/>`;
  o += `<path d="${line(P)}" fill="none" stroke="${Lt ? "#fff" : "#0e4a6b"}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  c.L.forEach((l, i) => {
    const [x, y] = P[i], s = st(l);
    o += T(60, y + 4, `${(i + 1) * 20} m`, 11, Lt ? "#0e7490" : "#67e8f9", 800, "start");
    if (s === "lock" && l.mastery)
      o += `<g class="q-pp" ${delay(i)}><rect x="${x - 28}" y="${y - 18}" width="56" height="36" rx="8" fill="#a16207"/><rect x="${x - 28}" y="${y - 18}" width="56" height="12" rx="6" fill="#ca8a04"/>${T(x, y + 12, "🔒", 13)}</g>`;
    else {
      if (s === "now") o += RING(x, y, 20, "#fff");
      o += `<circle class="q-pp" ${delay(i)} cx="${x}" cy="${y}" r="${s === "now" ? 17 : 13}" fill="${s === "done" ? "#fff" : s === "now" ? "#22d3ee" : Lt ? "#7cc9de" : "#0b3350"}"/>`;
      if (s === "done") o += T(x, y + 5, "✓", 13, "#0891b2", 900);
    }
    const right = x < 330;
    o += T(right ? x + 32 : x - 32, y + 5, short(l.title, 20), 12, Lt ? "#164e63" : "#cffafe", 800, right ? "start" : "end");
    if (s === "now") {
      const sx = x < 330 ? x + 150 : x - 150;
      o += `<g transform="translate(${sx} ${y})"><g class="q-bob"><ellipse cx="0" cy="0" rx="36" ry="18" fill="#f5b301"/><rect x="-10" y="-30" width="18" height="15" rx="4" fill="#f5b301"/><circle cx="13" cy="0" r="7" fill="#bae6fd" stroke="#b45309" stroke-width="3"/><circle cx="-7" cy="0" r="6" fill="#bae6fd" stroke="#b45309" stroke-width="3"/><path d="M-36 0 l-12 -8 v16z" fill="#b45309"/></g></g>`;
      for (let k = 0; k < 6; k++) o += `<circle cx="${sx - 20 + ((k * 17) % 50)}" cy="${y + 20 + ((k * 29) % 60)}" r="${2 + (k % 3) * 2}" fill="none" stroke="#e0f2fe" stroke-width="2" class="q-bub" style="animation-delay:${k * 0.6}s"/>`;
    }
  });
  o += `<g class="q-sw"><path d="M560 ${h - 40} q-10 -40 0 -80 q10 -40 0 -80" stroke="#16a34a" stroke-width="8" fill="none"/></g>`;
  return { w: W, h, svg: o, hits: P.map((p) => box(p, 70, 60)) };
};

const comic: Builder = (c) => {
  const { light: Lt, n, uid } = c, rows = Math.ceil(n / 2), h = 20 + rows * 150;
  const ink = Lt ? "#111" : "#f5f5f5", paper = Lt ? "#fffaf0" : "#232323";
  let o = `<defs><pattern id="${uid}-ht" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2" fill="${Lt ? "#fcd34d" : "#44403c"}"/></pattern></defs><rect width="${W}" height="${h}" fill="${Lt ? "#fef3c7" : "#1a1a1a"}"/>`;
  const hits: Hit[] = [];
  const lastDone = c.L.map((l) => l.status).lastIndexOf("completed");
  c.L.forEach((l, i) => {
    const s = st(l), x = i % 2 ? 310 : 20, y = 20 + Math.floor(i / 2) * 150, w = 270, hh = 130;
    hits.push({ x, y, w, h: hh });
    o += `<g class="q-pp" ${delay(i)}><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${s === "lock" ? `url(#${uid}-ht)` : paper}" stroke="${ink}" stroke-width="5"/></g>`;
    o += `<rect x="${x + 10}" y="${y + 10}" width="${s === "done" ? 96 : 84}" height="24" fill="${l.mastery ? "#a855f7" : "#facc15"}" stroke="${ink}" stroke-width="3"/>${T(x + 14, y + 27, `${l.mastery ? "FINALE" : `PAGE ${i + 1}`}${s === "done" ? " ✓" : ""}`, 12, "#111", 900, "start")}`;
    if (s === "lock") o += T(x + w / 2, y + 82, "🔒", 26) + T(x + w / 2, y + 112, short(l.title, 30), 12, ink, 800);
    else if (s === "now") {
      o += `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${hh + 8}" fill="none" stroke="#facc15" stroke-width="5" class="q-pr"/>` + BIT(x + 48, y + 92, 0.8);
      o += `<path d="M${x + 92} ${y + 48} h160 a10 10 0 0 1 10 10 v40 a10 10 0 0 1 -10 10 h-140 l-18 16 v-16 h-2 a10 10 0 0 1 -10 -10 v-40 a10 10 0 0 1 10 -10z" fill="#fff" stroke="#111" stroke-width="3"/>`;
      o += T(x + 172, y + 72, short(l.title, 22), 12, "#111", 900) + T(x + 172, y + 92, "Ready, hero?", 12, "#555", 800);
    } else {
      o += T(x + w / 2, y + 80, short(l.title, 28), 14, ink, 900);
      if (i === lastDone)
        o += `<g transform="translate(${x + w - 44} ${y + 36})"><g class="q-pp"><polygon points="0,-30 9,-12 29,-17 16,0 29,17 9,12 0,30 -9,12 -29,17 -16,0 -29,-17 -9,-12" fill="#ef4444" stroke="${ink}" stroke-width="3"/>${T(0, 5, "POW!", 11, "#fff", 900)}</g></g>`;
    }
  });
  return { w: W, h, svg: o, hits };
};

const BUILDERS: Record<Exclude<QuestKey, "classic">, Builder> = {
  island, stars, tower, pixel, metro, tree, board, garden, circuit, race, dive, comic,
};

export function buildScene(key: Exclude<QuestKey, "classic">, lessons: SceneLesson[], light: boolean, uid: string): Scene {
  const ctx: Ctx = { L: lessons, light, uid, n: lessons.length, cur: lessons.findIndex((l) => l.status === "current") };
  return BUILDERS[key](ctx);
}

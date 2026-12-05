// Shared geometry for the quest road (used by client components and server skeletons).

export const ROAD_W = 420;
const GAP = 136;
const TOP = 80;

export function roadPoints(count: number) {
  return Array.from({ length: count }, (_, i) => ({ x: ROAD_W / 2 + Math.sin(i * 1.05 + 0.3) * 105, y: TOP + i * GAP }));
}

export function roadHeight(count: number) {
  return TOP + Math.max(0, count - 1) * GAP + 70;
}

export function curve(pts: { x: number; y: number }[], upto: number) {
  if (!pts.length) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i <= upto && i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const my = (a.y + b.y) / 2;
    d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
  }
  return d;
}

"use client";

import { forwardRef } from "react";
import { Bit } from "@/components/brand/Bit";
import { ROAD_W, curve, roadHeight, roadPoints } from "./roadGeometry";

export type RoadNode = {
  key: string;
  title: string;
  status: "completed" | "current" | "locked";
  /** Mastery challenges show as a treasure chest. */
  chest?: boolean;
  /** A level's final project shows as a trophy. */
  trophy?: boolean;
};

const pct = (x: number) => `${(x / ROAD_W) * 100}%`;

/**
 * A winding road of lesson stops: done stops are teal, the current one is a big amber stop with
 * pulsing rings and a START bubble, locked ones are grey, mastery challenges are chests and a
 * level's final project is a trophy.
 */
export const RoadMap = forwardRef<HTMLButtonElement, {
  nodes: RoadNode[];
  onPick?: (index: number) => void;
  /** Delay offset for the entrance animation. */
  delayFrom?: number;
  children?: React.ReactNode;
  className?: string;
  id?: string;
}>(function RoadMap({ nodes, onPick, delayFrom = 3, children, className = "", id }, currentRef) {
  const pts = roadPoints(nodes.length);
  const h = roadHeight(nodes.length);
  const cur = nodes.findIndex((n) => n.status === "current");
  const doneUpto = cur >= 0 ? cur : nodes.filter((n) => n.status === "completed").length - 1;
  const side = cur >= 0 && pts[cur].x > ROAD_W / 2 ? -1 : 1;

  return (
    <div id={id} className={`relative mx-auto w-full max-w-[420px] ${className}`} style={{ height: h }}>
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${ROAD_W} ${h}`} preserveAspectRatio="none" aria-hidden>
        <path className="qr-road qr-draw" d={curve(pts, nodes.length)} pathLength={1} vectorEffect="non-scaling-stroke" />
        {doneUpto > 0 && <path className="qr-road-done qr-draw" d={curve(pts, doneUpto)} pathLength={1} vectorEffect="non-scaling-stroke" />}
        <path className="qr-dash" d={curve(pts, nodes.length)} vectorEffect="non-scaling-stroke" />
      </svg>

      {nodes.map((n, i) => {
        const cls = ["qr-node qr-pop", n.status === "locked" && "locked", n.status === "current" && "current", n.chest && "chest", n.trophy && "trophy"].filter(Boolean).join(" ");
        const icon = n.trophy ? "🏆" : n.chest ? "🎁" : n.status === "completed" ? "✓" : n.status === "current" ? "★" : "🔒";
        const state = n.status === "completed" ? "completed" : n.status === "current" ? "up next" : "locked";
        return (
          <button
            key={n.key}
            ref={n.status === "current" ? currentRef : undefined}
            type="button"
            className={cls}
            style={{ left: pct(pts[i].x), top: pts[i].y, "--i": delayFrom + i } as React.CSSProperties}
            aria-label={`${n.title} (${state})`}
            onClick={(e) => {
              e.stopPropagation();
              onPick?.(i);
            }}
          >
            <span aria-hidden>{icon}</span>
            {n.status === "current" && (
              <span className="qr-bubble" aria-hidden>
                START
              </span>
            )}
          </button>
        );
      })}

      {cur >= 0 && (
        <div className="pointer-events-none absolute" style={{ left: pct(pts[cur].x + side * 95 - 37), top: pts[cur].y - 45 }}>
          <Bit size={74} className="qr-float" />
        </div>
      )}
      {children}
    </div>
  );
});

/** Where a popover for stop `i` should sit inside the map. */
export function popoverPosition(count: number, i: number): React.CSSProperties {
  const p = roadPoints(count)[i];
  return { left: `clamp(0px, calc(${pct(p.x)} - 125px), calc(100% - 250px))`, top: p.y + 52 };
}

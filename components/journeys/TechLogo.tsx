import type { CatalogTopic } from "@/lib/catalog";

/**
 * A topic's tile: the official logo on a brand-tinted tile, or the styled badge for topics
 * without one. Dark single-colour logos (`mono`) are drawn white on a solid brand tile.
 * Inside a `.tech-card`, the tile springs on hover (see globals.css).
 */
export function TechLogo({ topic, size = 44, className = "" }: { topic: CatalogTopic; size?: number; className?: string }) {
  const solid = !topic.logo || topic.mono;
  return (
    <span
      className={`tech-tile relative grid shrink-0 place-items-center overflow-hidden ${topic.light ? "light" : solid ? "solid" : ""} ${className}`}
      style={
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          "--brand": topic.color,
          color: topic.ink ?? "#fff",
        } as React.CSSProperties
      }
      aria-hidden
    >
      {topic.logo ? (
        // Plain <img>: SVGs from /public render as images (no scripts) and need no optimisation.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={topic.logo}
          alt=""
          width={Math.round(size * 0.64)}
          height={Math.round(size * 0.64)}
          className={`tech-logo relative z-[1] ${topic.mono ? "mono" : ""}`}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : (
        <span className="tech-logo relative z-[1] font-black leading-none" style={{ fontSize: Math.round(size * (topic.badge.length > 2 ? 0.26 : 0.34)) }}>
          {topic.badge}
        </span>
      )}
    </span>
  );
}

import { AVATAR_COLORS } from "@/lib/game";

export function Avatar({ name, seed, size = 36 }: { name: string; seed: string; size?: number }) {
  const color = AVATAR_COLORS[seed] ?? AVATAR_COLORS.blue;
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-black text-white"
      style={{ width: size, height: size, background: color, fontSize: size * 0.42, boxShadow: "inset 0 -3px 0 rgb(0 0 0 / 0.2)" }}
      aria-hidden
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

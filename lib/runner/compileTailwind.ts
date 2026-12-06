// Zero-network Tailwind CSS (v3/v4) compiler for sandboxed HTML lessons and the content verifier.
// Supports utility classes, arbitrary values [...], responsive breakpoints (sm/md/lg/xl/2xl),
// state & structural variants (hover, focus, active, disabled, dark, group-hover, peer-checked, etc.),
// and <style> @theme / @layer / @apply / @import "tailwindcss" blocks.
// Only erasable TypeScript syntax here so Node can import it directly.

const PALETTE: Record<string, Record<string, string>> = {
  slate: { "50": "#f8fafc", "100": "#f1f5f9", "200": "#e2e8f0", "300": "#cbd5e1", "400": "#94a3b8", "500": "#64748b", "600": "#475569", "700": "#334155", "800": "#1e293b", "900": "#0f172a", "950": "#020617" },
  gray: { "50": "#f9fafb", "100": "#f3f4f6", "200": "#e5e7eb", "300": "#d1d5db", "400": "#9ca3af", "500": "#6b7280", "600": "#4b5563", "700": "#374151", "800": "#1f2937", "900": "#111827", "950": "#030712" },
  zinc: { "50": "#fafafa", "100": "#f4f4f5", "200": "#e4e4e7", "300": "#d4d4d8", "400": "#a1a1aa", "500": "#71717a", "600": "#52525b", "700": "#3f3f46", "800": "#27272a", "900": "#18181b", "950": "#09090b" },
  neutral: { "50": "#fafafa", "100": "#f5f5f5", "200": "#e5e5e5", "300": "#d4d4d4", "400": "#a3a3a3", "500": "#737373", "600": "#525252", "700": "#404040", "800": "#262626", "900": "#171717", "950": "#0a0a0a" },
  stone: { "50": "#fafaf9", "100": "#f5f5f4", "200": "#e7e5e4", "300": "#d6d3d1", "400": "#a8a29e", "500": "#78716c", "600": "#57534e", "700": "#44403c", "800": "#292524", "900": "#1c1917", "950": "#0c0a09" },
  red: { "50": "#fef2f2", "100": "#fee2e2", "200": "#fecaca", "300": "#fca5a5", "400": "#f87171", "500": "#ef4444", "600": "#dc2626", "700": "#b91c1c", "800": "#991b1b", "900": "#7f1d1d", "950": "#450a0a" },
  orange: { "50": "#fff7ed", "100": "#ffedd5", "200": "#fed7aa", "300": "#fdba74", "400": "#fb923c", "500": "#f97316", "600": "#ea580c", "700": "#c2410c", "800": "#9a3412", "900": "#7c2d12", "950": "#431407" },
  amber: { "50": "#fffbeb", "100": "#fef3c7", "200": "#fde68a", "300": "#fcd34d", "400": "#fbbf24", "500": "#f59e0b", "600": "#d97706", "700": "#b45309", "800": "#92400e", "900": "#78350f", "950": "#451a03" },
  yellow: { "50": "#fefce8", "100": "#fef9c3", "200": "#fef08a", "300": "#fde047", "400": "#facc15", "500": "#eab308", "600": "#ca8a04", "700": "#a16207", "800": "#854d0e", "900": "#713f12", "950": "#422006" },
  lime: { "50": "#f7fee7", "100": "#ecfccb", "200": "#d9f99d", "300": "#bef264", "400": "#a3e635", "500": "#84cc16", "600": "#65a30d", "700": "#4d7c0f", "800": "#3f6212", "900": "#365314", "950": "#1a2e05" },
  green: { "50": "#f0fdf4", "100": "#dcfce7", "200": "#bbf7d0", "300": "#86efac", "400": "#4ade80", "500": "#22c55e", "600": "#16a34a", "700": "#15803d", "800": "#166534", "900": "#14532d", "950": "#052e16" },
  emerald: { "50": "#ecfdf5", "100": "#d1fae5", "200": "#a7f3d0", "300": "#6ee7b7", "400": "#34d399", "500": "#10b981", "600": "#059669", "700": "#047857", "800": "#065f46", "900": "#064e3b", "950": "#022c22" },
  teal: { "50": "#f0fdfa", "100": "#ccfbf1", "200": "#99f6e4", "300": "#5eead4", "400": "#2dd4bf", "500": "#14b8a6", "600": "#0d9488", "700": "#0f766e", "800": "#115e59", "900": "#134e4a", "950": "#042f2e" },
  cyan: { "50": "#ecfeff", "100": "#cffafe", "200": "#a5f3fc", "300": "#67e8f9", "400": "#22d3ee", "500": "#06b6d4", "600": "#0891b2", "700": "#0e7490", "800": "#155e75", "900": "#164e63", "950": "#083344" },
  sky: { "50": "#f0f9ff", "100": "#e0f2fe", "200": "#bae6fd", "300": "#7dd3fc", "400": "#38bdf8", "500": "#0ea5e9", "600": "#0284c7", "700": "#0369a1", "800": "#075985", "900": "#0c4a6e", "950": "#082f49" },
  blue: { "50": "#eff6ff", "100": "#dbeafe", "200": "#bfdbfe", "300": "#93c5fd", "400": "#60a5fa", "500": "#3b82f6", "600": "#2563eb", "700": "#1d4ed8", "800": "#1e40af", "900": "#1e3a8a", "950": "#172554" },
  indigo: { "50": "#eef2ff", "100": "#e0e7ff", "200": "#c7d2fe", "300": "#a5b4fc", "400": "#818cf8", "500": "#6366f1", "600": "#4f46e5", "700": "#4338ca", "800": "#3730a3", "900": "#312e81", "950": "#1e1b4b" },
  violet: { "50": "#f5f3ff", "100": "#ede9fe", "200": "#ddd6fe", "300": "#c4b5fd", "400": "#a78bfa", "500": "#8b5cf6", "600": "#7c3aed", "700": "#6d28d9", "800": "#5b21b6", "900": "#4c1d95", "950": "#2e1065" },
  purple: { "50": "#faf5ff", "100": "#f3e8ff", "200": "#e9d5ff", "300": "#d8b4fe", "400": "#c084fc", "500": "#a855f7", "600": "#9333ea", "700": "#7e22ce", "800": "#6b21a8", "900": "#581c87", "950": "#3b0764" },
  fuchsia: { "50": "#fdf4ff", "100": "#fae8ff", "200": "#f5d0fe", "300": "#f0abfc", "400": "#e879f9", "500": "#d946ef", "600": "#c026d3", "700": "#a21caf", "800": "#86198f", "900": "#701a75", "950": "#4a044e" },
  pink: { "50": "#fdf2f8", "100": "#fce7f3", "200": "#fbcfe8", "300": "#f9a8d4", "400": "#f472b6", "500": "#ec4899", "600": "#db2777", "700": "#be185d", "800": "#9d174d", "900": "#831843", "950": "#500724" },
  rose: { "50": "#fff1f2", "100": "#ffe4e6", "200": "#fecdd3", "300": "#fda4af", "400": "#fb7185", "500": "#f43f5e", "600": "#e11d48", "700": "#be123c", "800": "#9f1239", "900": "#881337", "950": "#4c0519" },
};

const SPECIAL_COLORS: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
  transparent: "transparent",
  current: "currentColor",
  inherit: "inherit",
};

const TEXT_SIZES: Record<string, [string, string]> = {
  xs: ["0.75rem", "1rem"],
  sm: ["0.875rem", "1.25rem"],
  base: ["1rem", "1.5rem"],
  lg: ["1.125rem", "1.75rem"],
  xl: ["1.25rem", "1.75rem"],
  "2xl": ["1.5rem", "2rem"],
  "3xl": ["1.875rem", "2.25rem"],
  "4xl": ["2.25rem", "2.5rem"],
  "5xl": ["3rem", "1"],
  "6xl": ["3.75rem", "1"],
  "7xl": ["4.5rem", "1"],
  "8xl": ["6rem", "1"],
  "9xl": ["8rem", "1"],
};

const FONT_WEIGHTS: Record<string, string> = {
  thin: "100",
  extralight: "200",
  light: "300",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
};

const LINE_HEIGHTS: Record<string, string> = {
  none: "1",
  tight: "1.25",
  snug: "1.375",
  normal: "1.5",
  relaxed: "1.625",
  loose: "2",
};

const TRACKING: Record<string, string> = {
  tighter: "-0.05em",
  tight: "-0.025em",
  normal: "0em",
  wide: "0.025em",
  wider: "0.05em",
  widest: "0.1em",
};

const CONTAINER_SIZES: Record<string, string> = {
  "3xs": "16rem",
  "2xs": "18rem",
  xs: "20rem",
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
  "3xl": "48rem",
  "4xl": "56rem",
  "5xl": "64rem",
  "6xl": "72rem",
  "7xl": "80rem",
};

const RADII: Record<string, string> = {
  none: "0px",
  xs: "0.125rem",
  sm: "0.25rem",
  DEFAULT: "0.25rem",
  md: "0.375rem",
  lg: "0.5rem",
  xl: "0.75rem",
  "2xl": "1rem",
  "3xl": "1.5rem",
  full: "9999px",
};

const SHADOWS: Record<string, string> = {
  none: "none",
  xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  sm: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  DEFAULT: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
  inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
};

const BREAKPOINTS: Record<string, string> = {
  sm: "(min-width: 640px)",
  md: "(min-width: 768px)",
  lg: "(min-width: 1024px)",
  xl: "(min-width: 1280px)",
  "2xl": "(min-width: 1536px)",
};

const STATIC_RULES: Record<string, Record<string, string>> = {
  block: { display: "block" },
  "inline-block": { display: "inline-block" },
  inline: { display: "inline" },
  flex: { display: "flex" },
  "inline-flex": { display: "inline-flex" },
  grid: { display: "grid" },
  "inline-grid": { display: "inline-grid" },
  table: { display: "table" },
  hidden: { display: "none" },
  static: { position: "static" },
  fixed: { position: "fixed" },
  absolute: { position: "absolute" },
  relative: { position: "relative" },
  sticky: { position: "sticky" },
  visible: { visibility: "visible" },
  invisible: { visibility: "hidden" },
  italic: { "font-style": "italic" },
  "not-italic": { "font-style": "normal" },
  underline: { "text-decoration-line": "underline" },
  "line-through": { "text-decoration-line": "line-through" },
  "no-underline": { "text-decoration-line": "none" },
  uppercase: { "text-transform": "uppercase" },
  lowercase: { "text-transform": "lowercase" },
  capitalize: { "text-transform": "capitalize" },
  "normal-case": { "text-transform": "none" },
  truncate: { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" },
  antialiased: { "-webkit-font-smoothing": "antialiased" },
  "font-sans": { "font-family": "ui-sans-serif, system-ui, sans-serif" },
  "font-serif": { "font-family": "ui-serif, Georgia, serif" },
  "font-mono": { "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace" },
  "text-left": { "text-align": "left" },
  "text-center": { "text-align": "center" },
  "text-right": { "text-align": "right" },
  "text-justify": { "text-align": "justify" },
  "box-border": { "box-sizing": "border-box" },
  "box-content": { "box-sizing": "content-box" },
  "flex-row": { "flex-direction": "row" },
  "flex-row-reverse": { "flex-direction": "row-reverse" },
  "flex-col": { "flex-direction": "column" },
  "flex-col-reverse": { "flex-direction": "column-reverse" },
  "flex-wrap": { "flex-wrap": "wrap" },
  "flex-nowrap": { "flex-wrap": "nowrap" },
  "flex-wrap-reverse": { "flex-wrap": "wrap-reverse" },
  "flex-1": { flex: "1 1 0%" },
  "flex-auto": { flex: "1 1 auto" },
  "flex-initial": { flex: "0 1 auto" },
  "flex-none": { flex: "none" },
  grow: { "flex-grow": "1" },
  "grow-0": { "flex-grow": "0" },
  shrink: { "flex-shrink": "1" },
  "shrink-0": { "flex-shrink": "0" },
  "items-start": { "align-items": "flex-start" },
  "items-end": { "align-items": "flex-end" },
  "items-center": { "align-items": "center" },
  "items-baseline": { "align-items": "baseline" },
  "items-stretch": { "align-items": "stretch" },
  "justify-start": { "justify-content": "flex-start" },
  "justify-end": { "justify-content": "flex-end" },
  "justify-center": { "justify-content": "center" },
  "justify-between": { "justify-content": "space-between" },
  "justify-around": { "justify-content": "space-around" },
  "justify-evenly": { "justify-content": "space-evenly" },
  "self-auto": { "align-self": "auto" },
  "self-start": { "align-self": "flex-start" },
  "self-end": { "align-self": "flex-end" },
  "self-center": { "align-self": "center" },
  "self-stretch": { "align-self": "stretch" },
  "place-items-center": { "place-items": "center" },
  "place-items-start": { "place-items": "start" },
  "place-items-end": { "place-items": "end" },
  "place-content-center": { "place-content": "center" },
  "place-content-between": { "place-content": "space-between" },
  "border-solid": { "border-style": "solid" },
  "border-dashed": { "border-style": "dashed" },
  "border-dotted": { "border-style": "dotted" },
  "border-none": { "border-style": "none" },
  "overflow-auto": { overflow: "auto" },
  "overflow-hidden": { overflow: "hidden" },
  "overflow-visible": { overflow: "visible" },
  "overflow-scroll": { overflow: "scroll" },
  "overflow-x-auto": { "overflow-x": "auto" },
  "overflow-y-auto": { "overflow-y": "auto" },
  "object-contain": { "object-fit": "contain" },
  "object-cover": { "object-fit": "cover" },
  "object-fill": { "object-fit": "fill" },
  "object-center": { "object-position": "center" },
  "aspect-auto": { "aspect-ratio": "auto" },
  "aspect-square": { "aspect-ratio": "1 / 1" },
  "aspect-video": { "aspect-ratio": "16 / 9" },
  "cursor-pointer": { cursor: "pointer" },
  "cursor-default": { cursor: "default" },
  "cursor-not-allowed": { cursor: "not-allowed" },
  "select-none": { "user-select": "none" },
  "select-text": { "user-select": "text" },
  "select-all": { "user-select": "all" },
  "pointer-events-none": { "pointer-events": "none" },
  "pointer-events-auto": { "pointer-events": "auto" },
  "sr-only": { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)" },
  container: { width: "100%", "max-width": "80rem" },
  "outline-none": { outline: "2px solid transparent", "outline-offset": "2px" },
  transition: { "transition-property": "color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter", "transition-duration": "150ms", "transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)" },
  "transition-all": { "transition-property": "all", "transition-duration": "150ms", "transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)" },
  "transition-colors": { "transition-property": "color, background-color, border-color, fill, stroke", "transition-duration": "150ms", "transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)" },
  "transition-opacity": { "transition-property": "opacity", "transition-duration": "150ms", "transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)" },
  "transition-transform": { "transition-property": "transform", "transition-duration": "150ms", "transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)" },
  "transition-none": { "transition-property": "none" },
  "ease-linear": { "transition-timing-function": "linear" },
  "ease-in": { "transition-timing-function": "cubic-bezier(0.4, 0, 1, 1)" },
  "ease-out": { "transition-timing-function": "cubic-bezier(0, 0, 0.2, 1)" },
  "ease-in-out": { "transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)" },
  "animate-none": { animation: "none" },
  "animate-spin": { animation: "spin 1s linear infinite" },
  "animate-ping": { animation: "ping 1s cubic-bezier(0, 0, 0.2, 1) infinite" },
  "animate-pulse": { animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" },
  "animate-bounce": { animation: "bounce 1s infinite" },
  "backdrop-blur-sm": { "backdrop-filter": "blur(4px)" },
  "backdrop-blur": { "backdrop-filter": "blur(8px)" },
  "backdrop-blur-md": { "backdrop-filter": "blur(12px)" },
  "backdrop-blur-lg": { "backdrop-filter": "blur(16px)" },
};

const GRADIENT_DIRS: Record<string, string> = {
  "to-t": "to top",
  "to-tr": "to top right",
  "to-r": "to right",
  "to-br": "to bottom right",
  "to-b": "to bottom",
  "to-bl": "to bottom left",
  "to-l": "to left",
  "to-tl": "to top left",
};

export type ThemeVars = {
  colors: Record<string, string>;
  spacing: Record<string, string>;
  fonts: Record<string, string>;
};

export type CompiledUtility = {
  rawClass: string;
  baseClass: string;
  variants: string[];
  important: boolean;
  decls: Record<string, string>;
  childSelector?: string; // e.g. " > :not(:first-child)" for space-y / divide-y
  selectorSuffix?: string;
  pseudoClass?: string;
  media?: string;
  dark?: boolean;
  groupHover?: boolean;
  peerChecked?: boolean;
};

function unwrapArbitrary(s: string): string | null {
  if (s.startsWith("[") && s.endsWith("]") && s.length > 2) {
    return s.slice(1, -1).replace(/_/g, " ");
  }
  return null;
}

function hexToRgba(hex: string, alphaVal: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgb(${r} ${g} ${b} / ${alphaVal})`;
}

export function resolveColor(token: string, theme?: ThemeVars): string | null {
  const slashIdx = token.indexOf("/");
  let base = token;
  let alphaStr: string | null = null;
  if (slashIdx !== -1 && !token.startsWith("[")) {
    base = token.slice(0, slashIdx);
    alphaStr = token.slice(slashIdx + 1);
  }
  const arb = unwrapArbitrary(base);
  let resolved: string | null = null;
  if (arb) {
    resolved = arb;
  } else if (theme?.colors[base]) {
    resolved = theme.colors[base];
  } else if (SPECIAL_COLORS[base]) {
    resolved = SPECIAL_COLORS[base];
  } else {
    const dash = base.lastIndexOf("-");
    if (dash > 0) {
      const name = base.slice(0, dash);
      const shade = base.slice(dash + 1);
      if (PALETTE[name]?.[shade]) resolved = PALETTE[name][shade];
    }
  }
  if (!resolved) return null;
  if (alphaStr) {
    const arbA = unwrapArbitrary(alphaStr);
    const a = arbA ? parseFloat(arbA) : Number(alphaStr) / 100;
    if (!Number.isNaN(a) && resolved.startsWith("#")) return hexToRgba(resolved, a);
  }
  return resolved;
}

export function resolveSpacing(token: string, theme?: ThemeVars): string | null {
  if (theme?.spacing[token]) return theme.spacing[token];
  if (token === "0") return "0px";
  if (token === "px") return "1px";
  const arb = unwrapArbitrary(token);
  if (arb) return arb;
  if (/^\d+(?:\.\d+)?$/.test(token)) {
    const rem = Number(token) * 0.25;
    return `${rem}rem`;
  }
  return null;
}

export function resolveSize(token: string, theme?: ThemeVars): string | null {
  const sp = resolveSpacing(token, theme);
  if (sp) return sp;
  const kw: Record<string, string> = {
    auto: "auto",
    full: "100%",
    screen: "100vw",
    min: "min-content",
    max: "max-content",
    fit: "fit-content",
  };
  if (kw[token]) return kw[token];
  if (/^\d+\/\d+$/.test(token)) {
    const [a, b] = token.split("/").map(Number);
    if (b) return `${((a / b) * 100).toFixed(6).replace(/\.?0+$/, "")}%`;
  }
  if (CONTAINER_SIZES[token]) return CONTAINER_SIZES[token];
  return null;
}

function splitTopColons(cls: string): string[] {
  const parts: string[] = [];
  let cur = "";
  let bracket = 0;
  for (let i = 0; i < cls.length; i++) {
    const ch = cls[i];
    if (ch === "[") bracket++;
    else if (ch === "]") bracket = Math.max(0, bracket - 1);
    if (ch === ":" && bracket === 0) {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  return parts;
}

function resolveBaseUtility(raw: string, theme?: ThemeVars): Omit<CompiledUtility, "rawClass" | "baseClass" | "variants" | "important"> | null {
  let neg = false;
  let core = raw;
  if (core.startsWith("-")) {
    neg = true;
    core = core.slice(1);
  }
  const signed = (v: string) => (neg ? `-${v}` : v);

  if (!neg && STATIC_RULES[core]) {
    return { decls: { ...STATIC_RULES[core] } };
  }

  // Arbitrary property: [mask-type:luminance]
  if (!neg && core.startsWith("[") && core.endsWith("]")) {
    const inner = core.slice(1, -1);
    const colon = inner.indexOf(":");
    if (colon > 0) {
      return { decls: { [inner.slice(0, colon).trim()]: inner.slice(colon + 1).trim().replace(/_/g, " ") } };
    }
  }

  // Padding & margin
  const pmMatch = /^(px|py|pt|pr|pb|pl|mx|my|mt|mr|mb|ml|p|m)-(.+)$/.exec(core);
  if (pmMatch) {
    const [, prefix, valTok] = pmMatch;
    const isAuto = valTok === "auto" && prefix.startsWith("m");
    const val = isAuto ? "auto" : resolveSpacing(valTok, theme);
    if (val) {
      const sVal = isAuto ? "auto" : signed(val);
      const prop = prefix[0] === "p" ? "padding" : "margin";
      const side = prefix.slice(1);
      if (!side) return { decls: { [prop]: sVal } };
      if (side === "x") return { decls: { [`${prop}-left`]: sVal, [`${prop}-right`]: sVal, [`${prop}-inline`]: sVal } };
      if (side === "y") return { decls: { [`${prop}-top`]: sVal, [`${prop}-bottom`]: sVal, [`${prop}-block`]: sVal } };
      const map: Record<string, string> = { t: "top", r: "right", b: "bottom", l: "left" };
      if (map[side]) return { decls: { [`${prop}-${map[side]}`]: sVal } };
    }
  }

  // Space between
  const spMatch = /^(space-x|space-y)-(.+)$/.exec(core);
  if (spMatch) {
    const [, axis, valTok] = spMatch;
    const val = resolveSpacing(valTok, theme);
    if (val) {
      const prop = axis === "space-x" ? "margin-left" : "margin-top";
      return { decls: { [prop]: signed(val) }, childSelector: " > :not(:first-child)" };
    }
  }

  // Gap
  const gapMatch = /^(gap-x|gap-y|gap)-(.+)$/.exec(core);
  if (!neg && gapMatch) {
    const [, propKey, valTok] = gapMatch;
    const val = resolveSpacing(valTok, theme);
    if (val) {
      if (propKey === "gap") return { decls: { gap: val } };
      if (propKey === "gap-x") return { decls: { "column-gap": val } };
      return { decls: { "row-gap": val } };
    }
  }

  // Sizing: w-, h-, size-, min-w-, max-w-, min-h-, max-h-
  const sizeMatch = /^(w|h|size|min-w|max-w|min-h|max-h)-(.+)$/.exec(core);
  if (!neg && sizeMatch) {
    const [, kind, valTok] = sizeMatch;
    if (valTok === "screen" && (kind === "h" || kind === "min-h" || kind === "max-h")) {
      const prop = kind === "h" ? "height" : kind === "min-h" ? "min-height" : "max-height";
      return { decls: { [prop]: "100vh" } };
    }
    const val = resolveSize(valTok, theme);
    if (val) {
      if (kind === "size") return { decls: { width: val, height: val } };
      const propMap: Record<string, string> = {
        w: "width",
        h: "height",
        "min-w": "min-width",
        "max-w": "max-width",
        "min-h": "min-height",
        "max-h": "max-height",
      };
      return { decls: { [propMap[kind]]: val } };
    }
  }

  // Positioning: inset, top, right, bottom, left, z
  const posMatch = /^(inset-x|inset-y|inset|top|right|bottom|left)-(.+)$/.exec(core);
  if (posMatch) {
    const [, kind, valTok] = posMatch;
    const val = valTok === "auto" ? "auto" : resolveSize(valTok, theme);
    if (val) {
      const sVal = val === "auto" ? "auto" : signed(val);
      if (kind === "inset") return { decls: { inset: sVal } };
      if (kind === "inset-x") return { decls: { left: sVal, right: sVal } };
      if (kind === "inset-y") return { decls: { top: sVal, bottom: sVal } };
      return { decls: { [kind]: sVal } };
    }
  }
  if (core.startsWith("z-")) {
    const zt = core.slice(2);
    const zv = unwrapArbitrary(zt) ?? (zt === "auto" || /^\d+$/.test(zt) ? zt : null);
    if (zv) return { decls: { "z-index": zv === "auto" ? "auto" : signed(zv) } };
  }

  // Typography: text-*, font-*, leading-*, tracking-*, line-clamp-*
  if (!neg && core.startsWith("text-")) {
    const rest = core.slice(5);
    if (TEXT_SIZES[rest]) {
      const [fs, lh] = TEXT_SIZES[rest];
      return { decls: { "font-size": fs, "line-height": lh } };
    }
    const arb = unwrapArbitrary(rest);
    if (arb && /^[\d.]/.test(arb)) return { decls: { "font-size": arb } };
    const col = resolveColor(rest, theme);
    if (col) return { decls: { color: col } };
  }
  if (!neg && core.startsWith("font-")) {
    const rest = core.slice(5);
    if (FONT_WEIGHTS[rest]) return { decls: { "font-weight": FONT_WEIGHTS[rest] } };
    if (theme?.fonts[rest]) return { decls: { "font-family": theme.fonts[rest] } };
  }
  if (!neg && core.startsWith("leading-")) {
    const rest = core.slice(8);
    if (LINE_HEIGHTS[rest]) return { decls: { "line-height": LINE_HEIGHTS[rest] } };
    const sp = resolveSpacing(rest, theme);
    if (sp) return { decls: { "line-height": sp } };
  }
  if (core.startsWith("tracking-")) {
    const rest = core.slice(9);
    if (TRACKING[rest]) return { decls: { "letter-spacing": TRACKING[rest] } };
    const arb = unwrapArbitrary(rest);
    if (arb) return { decls: { "letter-spacing": signed(arb) } };
  }
  if (!neg && /^line-clamp-(\d+|none)$/.test(core)) {
    const n = core.slice(11);
    if (n === "none") return { decls: { overflow: "visible", display: "block", "-webkit-line-clamp": "none" } };
    return { decls: { overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical", "-webkit-line-clamp": n } };
  }

  // Backgrounds & gradients
  if (!neg && core.startsWith("bg-")) {
    const rest = core.slice(3);
    if (rest.startsWith("gradient-") || rest.startsWith("linear-")) {
      const dirKey = rest.replace(/^gradient-/, "").replace(/^linear-/, "");
      const dir = GRADIENT_DIRS[dirKey];
      if (dir) {
        return { decls: { "background-image": `linear-gradient(${dir}, var(--tw-gradient-from, transparent), var(--tw-gradient-to, transparent))` } };
      }
    }
    const col = resolveColor(rest, theme);
    if (col) return { decls: { "background-color": col } };
  }
  if (!neg && (core.startsWith("from-") || core.startsWith("via-") || core.startsWith("to-"))) {
    const dash = core.indexOf("-");
    const stop = core.slice(0, dash);
    const col = resolveColor(core.slice(dash + 1), theme);
    if (col) return { decls: { [`--tw-gradient-${stop}`]: col } };
  }

  // Borders
  if (!neg && core === "border") return { decls: { "border-width": "1px", "border-style": "solid" } };
  if (!neg && /^border-(0|2|4|8)$/.test(core)) {
    return { decls: { "border-width": `${core.slice(7)}px`, "border-style": "solid" } };
  }
  const bSide = /^border-(t|r|b|l|x|y)(?:-(0|2|4|8))?$/.exec(core);
  if (!neg && bSide) {
    const side = bSide[1];
    const w = `${bSide[2] ?? "1"}px`;
    if (side === "x") return { decls: { "border-left-width": w, "border-right-width": w, "border-style": "solid" } };
    if (side === "y") return { decls: { "border-top-width": w, "border-bottom-width": w, "border-style": "solid" } };
    const map: Record<string, string> = { t: "top", r: "right", b: "bottom", l: "left" };
    return { decls: { [`border-${map[side]}-width`]: w, "border-style": "solid" } };
  }
  if (!neg && core.startsWith("border-")) {
    const col = resolveColor(core.slice(7), theme);
    if (col) return { decls: { "border-color": col } };
  }

  // Divide
  if (!neg && /^divide-(x|y)(?:-(0|2|4|8))?$/.test(core)) {
    const m = /^divide-(x|y)(?:-(0|2|4|8))?$/.exec(core)!;
    const w = `${m[2] ?? "1"}px`;
    return {
      decls: m[1] === "y" ? { "border-top-width": w, "border-style": "solid" } : { "border-left-width": w, "border-style": "solid" },
      childSelector: " > :not(:first-child)",
    };
  }
  if (!neg && core.startsWith("divide-")) {
    const col = resolveColor(core.slice(7), theme);
    if (col) return { decls: { "border-color": col }, childSelector: " > :not(:first-child)" };
  }

  // Rounded
  if (!neg && (core === "rounded" || core.startsWith("rounded-"))) {
    const rest = core === "rounded" ? "DEFAULT" : core.slice(8);
    if (RADII[rest]) return { decls: { "border-radius": RADII[rest] } };
    const arb = unwrapArbitrary(rest);
    if (arb) return { decls: { "border-radius": arb } };
    const sideMatch = /^(t|r|b|l|tl|tr|br|bl)(?:-(.+))?$/.exec(rest);
    if (sideMatch) {
      const rVal = RADII[sideMatch[2] ?? "DEFAULT"] ?? unwrapArbitrary(sideMatch[2] ?? "");
      if (rVal) {
        const s = sideMatch[1];
        const cornerMap: Record<string, string[]> = {
          t: ["border-top-left-radius", "border-top-right-radius"],
          r: ["border-top-right-radius", "border-bottom-right-radius"],
          b: ["border-bottom-left-radius", "border-bottom-right-radius"],
          l: ["border-top-left-radius", "border-bottom-left-radius"],
          tl: ["border-top-left-radius"],
          tr: ["border-top-right-radius"],
          br: ["border-bottom-right-radius"],
          bl: ["border-bottom-left-radius"],
        };
        const d: Record<string, string> = {};
        for (const p of cornerMap[s]) d[p] = rVal;
        return { decls: d };
      }
    }
  }

  // Ring
  if (!neg && core === "ring") return { decls: { "box-shadow": "0 0 0 3px var(--tw-ring-color, rgb(59 130 246 / 0.5))" } };
  if (!neg && /^ring-(0|1|2|4|8)$/.test(core)) {
    const w = core.slice(5);
    return { decls: { "box-shadow": w === "0" ? "0 0 0 0px transparent" : `0 0 0 ${w}px var(--tw-ring-color, rgb(59 130 246 / 0.5))` } };
  }
  if (!neg && core.startsWith("ring-")) {
    const col = resolveColor(core.slice(5), theme);
    if (col) return { decls: { "--tw-ring-color": col, "box-shadow": `0 0 0 2px ${col}` } };
  }

  // Shadows & opacity & blur
  if (!neg && (core === "shadow" || core.startsWith("shadow-"))) {
    const rest = core === "shadow" ? "DEFAULT" : core.slice(7);
    if (SHADOWS[rest]) return { decls: { "box-shadow": SHADOWS[rest] } };
  }
  if (!neg && /^opacity-(\d+)$/.test(core)) {
    const n = Number(core.slice(8));
    if (n >= 0 && n <= 100) return { decls: { opacity: String(n / 100) } };
  }
  if (!neg && (core === "blur" || core.startsWith("blur-"))) {
    const rest = core === "blur" ? "DEFAULT" : core.slice(5);
    const map: Record<string, string> = { none: "0", sm: "4px", DEFAULT: "8px", md: "12px", lg: "16px", xl: "24px" };
    if (map[rest]) return { decls: { filter: `blur(${map[rest]})` } };
  }

  // Grid
  if (!neg && /^grid-cols-(\d+|none)$/.test(core)) {
    const v = core.slice(10);
    return { decls: { "grid-template-columns": v === "none" ? "none" : `repeat(${v}, minmax(0, 1fr))` } };
  }
  if (!neg && /^grid-rows-(\d+|none)$/.test(core)) {
    const v = core.slice(10);
    return { decls: { "grid-template-rows": v === "none" ? "none" : `repeat(${v}, minmax(0, 1fr))` } };
  }
  if (!neg && /^col-span-(\d+|full)$/.test(core)) {
    const v = core.slice(9);
    return { decls: { "grid-column": v === "full" ? "1 / -1" : `span ${v} / span ${v}` } };
  }
  if (!neg && /^row-span-(\d+|full)$/.test(core)) {
    const v = core.slice(9);
    return { decls: { "grid-row": v === "full" ? "1 / -1" : `span ${v} / span ${v}` } };
  }
  if (!neg && /^col-start-(\d+|auto)$/.test(core)) {
    return { decls: { "grid-column-start": core.slice(10) } };
  }
  if (!neg && /^order-(\d+)$/.test(core)) {
    return { decls: { order: core.slice(6) } };
  }

  // Transforms & transitions
  if (!neg && /^duration-(\d+)$/.test(core)) {
    return { decls: { "transition-duration": `${core.slice(9)}ms` } };
  }
  if (!neg && /^delay-(\d+)$/.test(core)) {
    return { decls: { "transition-delay": `${core.slice(6)}ms` } };
  }
  if (!neg && /^scale-(\d+)$/.test(core)) {
    return { decls: { transform: `scale(${Number(core.slice(6)) / 100})` } };
  }
  if (/^rotate-(\d+)$/.test(core)) {
    return { decls: { transform: `rotate(${signed(core.slice(7) + "deg")})` } };
  }
  const trMatch = /^translate-(x|y)-(.+)$/.exec(core);
  if (trMatch) {
    const val = resolveSize(trMatch[2], theme);
    if (val) return { decls: { transform: `translate${trMatch[1].toUpperCase()}(${signed(val)})` } };
  }

  return null;
}

export function compileUtility(token: string, theme?: ThemeVars): CompiledUtility | null {
  let clean = token.trim();
  if (!clean) return null;
  let important = false;
  if (clean.startsWith("!")) {
    important = true;
    clean = clean.slice(1);
  } else if (clean.endsWith("!")) {
    important = true;
    clean = clean.slice(0, -1);
  }

  const parts = splitTopColons(clean);
  const baseClass = parts.pop() || "";
  if (!baseClass) return null;

  const base = resolveBaseUtility(baseClass, theme);
  if (!base) return null;

  let media: string | undefined;
  let dark = false;
  let groupHover = false;
  let peerChecked = false;
  const pseudos: string[] = [];

  for (const v of parts) {
    if (BREAKPOINTS[v]) media = media ? `${media} and ${BREAKPOINTS[v]}` : BREAKPOINTS[v];
    else if (v === "dark") dark = true;
    else if (v === "group-hover") groupHover = true;
    else if (v === "peer-checked") peerChecked = true;
    else if (v === "before" || v === "after" || v === "placeholder") pseudos.push(`::${v}`);
    else if (["hover", "focus", "focus-visible", "active", "disabled", "checked", "first", "last", "odd", "even"].includes(v)) {
      const pseudoMap: Record<string, string> = {
        first: ":first-child",
        last: ":last-child",
        odd: ":nth-child(odd)",
        even: ":nth-child(even)",
      };
      pseudos.push(pseudoMap[v] ?? `:${v}`);
    } else {
      return null;
    }
  }

  return {
    rawClass: token,
    baseClass,
    variants: parts,
    important,
    ...base,
    selectorSuffix: pseudos.join(""),
    media,
    dark,
    groupHover,
    peerChecked,
  };
}

function escapeSelector(cls: string): string {
  return cls.replace(/([^\w-])/g, "\\$1");
}

function formatDecls(decls: Record<string, string>, important: boolean): string {
  return Object.entries(decls)
    .map(([k, v]) => `${k}: ${v}${important ? " !important" : ""};`)
    .join(" ");
}

function extractBalancedBraces(src: string, openIdx: number): number {
  let depth = 0;
  let q: string | null = null;
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === q) q = null;
      continue;
    }
    if (ch === "'" || ch === '"') { q = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function processStyleBlocks(html: string): {
  strippedHtml: string;
  theme: ThemeVars;
  customCss: string;
  problems: string[];
} {
  const theme: ThemeVars = { colors: {}, spacing: {}, fonts: {} };
  const problems: string[] = [];
  const customRules: string[] = [];

  const expandApplies = (cssText: string): string =>
    cssText.replace(/@apply\s+([^;{}]+);?/g, (_, list: string) => {
      const tokens = list.trim().split(/\s+/).filter(Boolean);
      const out: string[] = [];
      for (const tok of tokens) {
        const comp = compileUtility(tok, theme);
        if (!comp) {
          problems.push(`Unknown utility in @apply: ${tok}`);
        } else if (comp.variants.length === 0 && !comp.childSelector) {
          out.push(formatDecls(comp.decls, comp.important));
        }
      }
      return out.join(" ");
    });

  const strippedHtml = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, rawCss: string) => {
    // Strip Tailwind v4 @import "tailwindcss"; cleanly
    let css = rawCss.replace(/@import\s+["']tailwindcss["']\s*;?/gi, "");
    // Extract @theme blocks
    css = css.replace(/@theme\s*\{/g, () => "@__CQ_THEME_OPEN__{");
    while (true) {
      const idx = css.indexOf("@__CQ_THEME_OPEN__{");
      if (idx === -1) break;
      const openIdx = css.indexOf("{", idx);
      const closeIdx = extractBalancedBraces(css, openIdx);
      if (closeIdx === -1) {
        problems.push("Unclosed @theme block in <style>");
        break;
      }
      const body = css.slice(openIdx + 1, closeIdx);
      const rootVars: string[] = [];
      for (const decl of body.split(";")) {
        const c = decl.indexOf(":");
        if (c === -1) continue;
        const prop = decl.slice(0, c).trim();
        const val = decl.slice(c + 1).trim();
        if (!prop.startsWith("--") || !val) continue;
        rootVars.push(`${prop}: ${val};`);
        if (prop.startsWith("--color-")) theme.colors[prop.slice(8)] = val;
        else if (prop.startsWith("--spacing-")) theme.spacing[prop.slice(10)] = val;
        else if (prop.startsWith("--font-")) theme.fonts[prop.slice(7)] = val;
      }
      if (rootVars.length) customRules.push(`:root { ${rootVars.join(" ")} }`);
      css = css.slice(0, idx) + css.slice(closeIdx + 1);
    }
    // Unwrap @layer ... { ... } while expanding @apply inside
    css = expandApplies(css).replace(/@layer\s+[^{]+\{([\s\S]*?)\}/g, "$1");
    if (css.trim()) customRules.push(css.trim());
    return "";
  });

  return { strippedHtml, theme, customCss: customRules.join("\n"), problems };
}

function collectClassTokens(html: string): string[] {
  const seen = new Set<string>();
  const re = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const val = (m[1] ?? m[2] ?? m[3] ?? "").trim();
    for (const tok of val.split(/\s+/)) {
      if (tok) seen.add(tok);
    }
  }
  return Array.from(seen);
}

const PREFLIGHT_CSS = [
  "*, *::before, *::after { box-sizing: border-box; border-width: 0; border-style: solid; border-color: #e5e7eb; }",
  "body { margin: 0; line-height: 1.5; font-family: ui-sans-serif, system-ui, sans-serif; }",
  "h1, h2, h3, h4, h5, h6 { font-size: inherit; font-weight: inherit; margin: 0; }",
  "p, ul, ol { margin: 0; padding: 0; }",
  "ul, ol { list-style: none; }",
  "button, input, select, textarea { font-family: inherit; font-size: 100%; color: inherit; margin: 0; padding: 0; }",
  "button { background-color: transparent; background-image: none; cursor: pointer; }",
  "img, svg { display: block; max-width: 100%; }",
].join("\n");

/**
 * Compiles all Tailwind utility classes and <style> directives inside an HTML snippet.
 * Safe in both browser and Node jsdom without network requests.
 */
export function compileTailwindDocument(htmlSource: string): {
  css: string;
  utilitiesCss: string;
  customCss: string;
  htmlWithCss: string;
  problems: string[];
  theme: ThemeVars;
} {
  const { strippedHtml, theme, customCss, problems } = processStyleBlocks(htmlSource);
  const tokens = collectClassTokens(strippedHtml);
  const rules: string[] = [];

  for (const tok of tokens) {
    const comp = compileUtility(tok, theme);
    if (!comp) continue;
    const esc = `.${escapeSelector(comp.rawClass)}`;
    let sel = esc;
    if (comp.groupHover) sel = `.group:hover ${sel}`;
    if (comp.peerChecked) sel = `.peer:checked ~ ${sel}`;
    if (comp.selectorSuffix) sel = `${sel}${comp.selectorSuffix}`;
    if (comp.childSelector) sel = `${sel}${comp.childSelector}`;
    const declStr = formatDecls(comp.decls, comp.important);

    const buildRule = (s: string) => `${s} { ${declStr} }`;
    if (comp.dark) {
      const darkSel = `.dark ${sel}`;
      const rDark = buildRule(darkSel);
      const rMedia = `@media (prefers-color-scheme: dark) { ${buildRule(sel)} }`;
      if (comp.media) {
        rules.push(`@media ${comp.media} { ${rDark} }`);
        rules.push(`@media ${comp.media} and (prefers-color-scheme: dark) { ${buildRule(sel)} }`);
      } else {
        rules.push(rDark);
        rules.push(rMedia);
      }
    } else if (comp.media) {
      rules.push(`@media ${comp.media} { ${buildRule(sel)} }`);
    } else {
      rules.push(buildRule(sel));
    }
  }

  const utilitiesCss = rules.join("\n");
  const fullCss = [PREFLIGHT_CSS, utilitiesCss, customCss].filter(Boolean).join("\n");
  const styleTag = `<style data-tailwind="compiled">\n${fullCss}\n</style>`;

  let htmlWithCss: string;
  if (/<\/head>/i.test(strippedHtml)) {
    htmlWithCss = strippedHtml.replace(/<\/head>/i, `${styleTag}\n</head>`);
  } else {
    htmlWithCss = `${styleTag}\n${strippedHtml}`;
  }

  return { css: fullCss, utilitiesCss, customCss, htmlWithCss, problems, theme };
}

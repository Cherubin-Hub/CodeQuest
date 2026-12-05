"use client";

import { useTheme } from "@/components/theme/ThemeProvider";

/** Sun and moon switch between dark and light mode. */
export function ModeKnob() {
  const { light, setMode } = useTheme();
  return (
    <button
      type="button"
      className="mode-knob"
      aria-pressed={light}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      title={light ? "Dark mode" : "Light mode"}
      onClick={() => setMode(light ? "dark" : "light")}
    >
      <span />
    </button>
  );
}

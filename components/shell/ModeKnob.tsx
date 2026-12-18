"use client";

import { useTheme } from "@/components/theme/ThemeProvider";

/** Sun and moon switch between dark and light mode. */
export function ModeKnob() {
  const { light, setMode } = useTheme();
  return (
    <button
      type="button"
      className="mode-knob"
      // A toggle keeps one name; aria-pressed carries the state ("Light mode, pressed").
      aria-pressed={light}
      aria-label="Light mode"
      title={light ? "Dark mode" : "Light mode"}
      onClick={() => setMode(light ? "dark" : "light")}
    >
      <span aria-hidden />
    </button>
  );
}

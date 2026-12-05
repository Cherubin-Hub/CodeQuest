"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

/** Dark / light switch for the signed-out pages. */
export function AuthModeToggle() {
  const { light, setMode } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setMode(light ? "dark" : "light")}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      className="btn-3d grid h-10 w-10 place-items-center rounded-xl border border-line bg-card text-ink"
    >
      {light ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}

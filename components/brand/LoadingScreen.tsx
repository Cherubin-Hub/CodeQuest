"use client";

import { BitLoader } from "./BitLoader";

/**
 * The full-screen CodeQuest loader (Bit, wordmark, striped bar, tips) used for every wait:
 * page loads, opening a journey or lesson, and logging in. It fades in after a short delay,
 * so quick loads don't flash.
 */
export function LoadingScreen({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="auth-overlay fixed inset-0 z-[100] grid place-items-center bg-bg/90 p-4 backdrop-blur-sm">
      <BitLoader label={label} />
    </div>
  );
}

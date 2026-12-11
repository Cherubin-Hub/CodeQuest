"use client";

import { createPortal } from "react-dom";
import { LoadingScreen } from "@/components/brand/LoadingScreen";

/** The full-screen loader, rendered outside cards/popovers so their transforms cannot clip it. */
export function OpeningIndicator({ label }: { label: string }) {
  return createPortal(<LoadingScreen label={label} />, document.body);
}

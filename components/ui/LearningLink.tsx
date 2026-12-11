"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";
import { OpeningIndicator } from "./OpeningIndicator";

function PendingIndicator() {
  const { pending } = useLinkStatus();
  return pending ? <OpeningIndicator label="Opening lesson…" /> : null;
}

/** Keep native Link behavior and show feedback while navigation is pending. */
export function LearningLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <PendingIndicator />
    </Link>
  );
}

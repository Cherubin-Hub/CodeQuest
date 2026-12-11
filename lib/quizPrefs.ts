"use client";

import { useSyncExternalStore } from "react";

// Lesson-quiz preferences, saved on this device (like the colour mode).
const SKIP_KEY = "cq:skip-quizzes";
const doneKey = (slug: string) => `cq:quiz:${slug}`;
const EVENT = "cq-quiz-prefs";

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function setSkipQuizzes(skip: boolean) {
  write(SKIP_KEY, skip ? "1" : null);
}

/** Remember that the learner finished this lesson's quiz, so it isn't asked again. */
export function markQuizDone(slug: string) {
  write(doneKey(slug), "1");
}

/** Whether the learner turned quizzes off on this device. `null` until known (server render). */
export function useSkipQuizzes(): boolean | null {
  return useSyncExternalStore(
    subscribe,
    () => read(SKIP_KEY) === "1",
    () => null,
  );
}

/**
 * Whether to offer this lesson's quiz before the editor: "show", "skip" (turned off or already
 * taken), or "pending" during the server render, before the device's settings can be read.
 */
export function useQuizGate(slug: string): "show" | "skip" | "pending" {
  return useSyncExternalStore(
    subscribe,
    () => (read(SKIP_KEY) === "1" || read(doneKey(slug)) === "1" ? "skip" : "show"),
    () => "pending",
  );
}

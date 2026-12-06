"use client";

import { useEffect, useState } from "react";
import { compileTailwindDocument } from "@/lib/runner/compileTailwind";

// No scripts, no network (except images over https and data: URLs), so learner pages stay inert.
const CSP =
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; font-src data:\">";

/**
 * Live preview for HTML & CSS lessons: the learner's page in a fully sandboxed iframe
 * (no scripts, no same-origin access), refreshed shortly after they stop typing.
 */
export function HtmlPreview({ code, tailwind = false }: { code: string; tailwind?: boolean }) {
  // Starts empty and fills in on the client: the editor may restore a saved draft that the server
  // never saw, so rendering `code` during SSR would mismatch on hydration.
  const [doc, setDoc] = useState<string | null>(null);
  const first = doc === null;
  useEffect(() => {
    const t = setTimeout(() => setDoc(code), first ? 0 : 350);
    return () => clearTimeout(t);
  }, [code, first]);
  const rawBody = (doc ?? "").replace(/^\s*<!doctype[^>]*>/i, "");
  const body = tailwind && doc !== null ? compileTailwindDocument(rawBody).htmlWithCss : rawBody;
  return (
    <iframe
      title="Page preview"
      sandbox=""
      // The doctype goes first (standards mode even for fragments); the learner's own doctype is dropped
      // so the CSP meta can sit before their markup. The parser still merges their <html lang> into the root.
      srcDoc={"<!DOCTYPE html>" + CSP + body}
      className="h-full w-full rounded-lg border border-line bg-white"
    />
  );
}

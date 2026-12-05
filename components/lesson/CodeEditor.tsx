"use client";

import { useEffect, useRef } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { setDiagnostics } from "@codemirror/lint";
import type { CodeMarker } from "@/lib/runner/harness";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql, SQLite } from "@codemirror/lang-sql";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { EditorView } from "@codemirror/view";

const theme = EditorView.theme({
    "&": { backgroundColor: "#1a1b1d", fontSize: "14px", height: "100%" },
    ".cm-gutters": { backgroundColor: "#1a1b1d", borderRight: "1px solid #36373b" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#24262a" },
    ".cm-scroller": { fontFamily: "var(--font-mono)" },
});

const EXTENSIONS = {
  javascript: [javascript(), theme],
  python: [python(), theme],
  sql: [sql({ dialect: SQLite, upperCaseKeywords: true }), theme],
  react: [javascript({ jsx: true }), theme],
  typescript: [javascript({ typescript: true }), theme],
  "react-native": [javascript({ jsx: true }), theme],
};

export default function CodeEditor({
  value,
  onChange,
  language = "javascript",
  markers,
}: {
  value: string;
  onChange: (v: string) => void;
  language?: keyof typeof EXTENSIONS;
  /** Errors to underline (TypeScript type errors from the last run). */
  markers?: CodeMarker[];
}) {
  const editor = useRef<ReactCodeMirrorRef>(null);
  useEffect(() => {
    const view = editor.current?.view;
    if (!view) return;
    const len = view.state.doc.length;
    const diagnostics = (markers ?? [])
      .filter((m) => m.from <= len)
      .map((m) => ({ from: m.from, to: Math.min(Math.max(m.to, m.from + 1), len), severity: "error" as const, message: m.message }));
    view.dispatch(setDiagnostics(view.state, diagnostics));
  }, [markers]);
  return (
    <CodeMirror
      ref={editor}
      value={value}
      onChange={onChange}
      theme={vscodeDark}
      extensions={EXTENSIONS[language]}
      height="100%"
      className="h-full"
      basicSetup={{ foldGutter: false, highlightActiveLine: true, autocompletion: true }}
      aria-label="Code editor"
    />
  );
}

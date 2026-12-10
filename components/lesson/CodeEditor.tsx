"use client";

import { useEffect, useRef } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { setDiagnostics } from "@codemirror/lint";
import type { CodeMarker } from "@/lib/runner/harness";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql, SQLite, PostgreSQL } from "@codemirror/lang-sql";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { vscodeDark, vscodeLight } from "@uiw/codemirror-theme-vscode";
import { useTheme } from "@/components/theme/ThemeProvider";
import { EditorView } from "@codemirror/view";

const theme = EditorView.theme({
    // Theme tokens, so the editor follows dark / light mode.
    "&": { backgroundColor: "var(--color-sunken)", fontSize: "14px", height: "100%" },
    ".cm-gutters": { backgroundColor: "var(--color-sunken)", borderRight: "1px solid var(--color-line)" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "var(--color-card-2)" },
    ".cm-scroller": { fontFamily: "var(--font-mono)" },
});

const EXTENSIONS = {
  javascript: [javascript(), theme],
  python: [python(), theme],
  sql: [sql({ dialect: SQLite, upperCaseKeywords: true }), theme],
  react: [javascript({ jsx: true }), theme],
  typescript: [javascript({ typescript: true }), theme],
  "react-native": [javascript({ jsx: true }), theme],
  html: [html(), theme],
  tailwind: [html(), theme],
  node: [javascript(), theme],
  nextjs: [javascript({ jsx: true }), theme],
  angular: [javascript({ typescript: true }), theme],
  vue: [html(), theme],
  php: [html(), theme],
  django: [python(), theme],
  aspnet: [javascript({ typescript: true }), theme],
  terminal: [theme],
  powershell: [theme],
  git: [theme],
  docker: [theme],
  kubernetes: [theme],
  dart: [javascript({ typescript: true }), theme],
  flutter: [javascript({ typescript: true }), theme],
  swift: [javascript({ typescript: true }), theme],
  swiftui: [javascript({ typescript: true }), theme],
  kotlin: [javascript({ typescript: true }), theme],
  java: [javascript({ typescript: true }), theme],
  csharp: [javascript({ typescript: true }), theme],
  go: [javascript({ typescript: true }), theme],
  ruby: [python(), theme],
  lua: [theme],
  postgresql: [sql({ dialect: PostgreSQL, upperCaseKeywords: true }), theme],
  r: [python(), theme],
  excel: [theme],
  powerbi: [theme],
  prompt: [theme],
  // Per-file modes for multi-file lessons.
  jsx: [javascript({ jsx: true }), theme],
  ts: [javascript({ typescript: true }), theme],
  tsx: [javascript({ jsx: true, typescript: true }), theme],
  py: [python(), theme],
  cs: [javascript({ typescript: true }), theme],
  css: [css(), theme],
  text: [theme],
};

export type EditorLanguage = keyof typeof EXTENSIONS;

/** The editor mode for a file in a multi-file lesson. */
export function languageForFile(name: string): EditorLanguage {
  if (/\.(c|m)?js$|\.json$/.test(name)) return "javascript";
  if (/\.jsx$/.test(name)) return "jsx";
  if (/\.ts$/.test(name)) return "ts";
  if (/\.tsx$/.test(name)) return "tsx";
  if (/\.css$/.test(name)) return "css";
  if (/\.py$/.test(name) || /\.rb$/.test(name)) return "py";
  if (/\.cs$/.test(name) || /\.dart$/.test(name) || /\.swift$/.test(name) || /\.kt$/.test(name) || /\.java$/.test(name) || /\.go$/.test(name)) return "ts";
  if (/\.html?$/.test(name) || /\.vue$/.test(name) || /\.php$/.test(name)) return "html";
  return "text";
}

export default function CodeEditor({
  value,
  onChange,
  language = "javascript",
  markers,
  readOnly = false,
}: {
  value: string;
  onChange: (v: string) => void;
  language?: EditorLanguage;
  readOnly?: boolean;
  /** Errors to underline (TypeScript type errors from the last run). */
  markers?: CodeMarker[];
}) {
  const editor = useRef<ReactCodeMirrorRef>(null);
  const { light } = useTheme();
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
      theme={light ? vscodeLight : vscodeDark}
      extensions={EXTENSIONS[language]}
      readOnly={readOnly}
      editable={!readOnly}
      height="100%"
      className="h-full"
      basicSetup={{ foldGutter: false, highlightActiveLine: true, autocompletion: true }}
      aria-label="Code editor"
    />
  );
}

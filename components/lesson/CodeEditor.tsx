"use client";

import CodeMirror from "@uiw/react-codemirror";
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
};

export default function CodeEditor({
  value,
  onChange,
  language = "javascript",
}: {
  value: string;
  onChange: (v: string) => void;
  language?: keyof typeof EXTENSIONS;
}) {
  return (
    <CodeMirror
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

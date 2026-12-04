"use client";

import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { EditorView } from "@codemirror/view";

const extensions = [
  javascript(),
  EditorView.theme({
    "&": { backgroundColor: "#1a1b1d", fontSize: "14px", height: "100%" },
    ".cm-gutters": { backgroundColor: "#1a1b1d", borderRight: "1px solid #36373b" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#24262a" },
    ".cm-scroller": { fontFamily: "var(--font-mono)" },
  }),
];

export default function CodeEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={vscodeDark}
      extensions={extensions}
      height="100%"
      className="h-full"
      basicSetup={{ foldGutter: false, highlightActiveLine: true, autocompletion: true }}
      aria-label="Code editor"
    />
  );
}

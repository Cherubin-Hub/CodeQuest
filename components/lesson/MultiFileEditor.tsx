"use client";

import { useId, useMemo, useState } from "react";
import { FilePlus2, Lock, X } from "lucide-react";
import CodeEditor, { languageForFile } from "./CodeEditor";
import { cleanName, joinFiles, splitFiles, DEFAULT_FILE } from "@/lib/runner/files";

/**
 * The editor for Node.js and Next.js lessons: one tab per file. Learners can add files (a new
 * route is a new file in Next.js) and remove ones they added. The lesson's data files (its setup)
 * are shown as read-only tabs.
 */
export default function MultiFileEditor({
  value,
  onChange,
  language,
  setup,
  starter,
}: {
  value: string;
  onChange: (v: string) => void;
  language: "node" | "nextjs" | "angular" | "vue" | "php" | "django" | "aspnet" | "terminal" | "powershell" | "git" | "docker" | "kubernetes" | "dart" | "flutter" | "swift" | "swiftui" | "kotlin" | "java" | "csharp" | "go" | "ruby" | "lua";
  setup: string;
  /** The lesson's starter code: its files can't be deleted (Reset brings everything back anyway). */
  starter: string;
}) {
  const def = DEFAULT_FILE[language];
  const files = useMemo(() => splitFiles(value, def), [value, def]);
  const fixtures = useMemo(() => (setup.trim() ? splitFiles(setup, "data.txt").filter((f) => !f.name.startsWith(".cq-")) : []), [setup]);
  const [active, setActive] = useState<string>(() => files[0]?.name ?? def);
  const [adding, setAdding] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const errorId = useId();

  const learnerFile = files.find((f) => f.name === active);
  const fixture = learnerFile ? null : fixtures.find((f) => f.name === active);
  const current = learnerFile ?? fixture ?? files[0];
  const starterNames = useMemo(() => new Set(splitFiles(starter, def).map((f) => f.name)), [starter, def]);

  const update = (content: string) => {
    onChange(joinFiles(files.map((f) => (f.name === current.name ? { ...f, content } : f)), def));
  };
  const remove = (name: string) => {
    const rest = files.filter((f) => f.name !== name);
    onChange(joinFiles(rest, def));
    if (active === name) setActive(rest[0]?.name ?? def);
  };
  const add = () => {
    const name = cleanName(draftName);
    const taken = files.some((f) => f.name === name) || fixtures.some((f) => f.name === name);
    if (!name) return setAdding(false);
    if (!/^(?:[\w@.()[\]\-/]+\.[\w]+|[\w./-]+)$/.test(name) || /\/\//.test(name) || name.endsWith("/")) return setNameError("Use a filename like config.yaml or Dockerfile");
    if (taken) return setNameError("That file already exists");
    onChange(joinFiles([...files, { name, content: "" }], def));
    setActive(name);
    setAdding(false);
    setDraftName("");
    setNameError(null);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-line bg-panel px-1.5 py-1 font-mono text-xs">
        {files.map((f) => (
          <div
            key={f.name}
            className={`group flex shrink-0 items-center rounded-md ${f.name === current.name ? "bg-sunken text-ink" : "text-muted hover:bg-card hover:text-ink"}`}
          >
            <button type="button" onClick={() => setActive(f.name)} aria-pressed={f.name === current.name} className="px-2 py-1" title={f.name}>
              {f.name}
            </button>
            {files.length > 1 && !starterNames.has(f.name) && (
              <button
                type="button"
                onClick={() => remove(f.name)}
                className="mr-1 rounded p-0.5 text-faint opacity-0 hover:text-red-400 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100"
                aria-label={`Delete ${f.name}`}
                title="Delete file"
              >
                <X size={12} />
              </button>
            )}
          </div>
        ))}
        {fixtures.map((f) => (
          <button
            key={"fixture:" + f.name}
            type="button"
            onClick={() => setActive(f.name)}
            aria-pressed={f.name === current.name}
            title={`${f.name} (part of the lesson, read-only)`}
            className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 ${f.name === current.name ? "bg-sunken text-ink" : "text-faint hover:bg-card hover:text-muted"}`}
          >
            <Lock size={11} aria-label="Read-only" /> {f.name}
          </button>
        ))}
        {adding ? (
          <form
            className="flex shrink-0 items-center gap-1 pl-1"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <input
              autoFocus
              value={draftName}
              onChange={(e) => {
                setDraftName(e.target.value);
                setNameError(null);
              }}
              onKeyDown={(e) => e.key === "Escape" && setAdding(false)}
              onBlur={() => !draftName && setAdding(false)}
              placeholder={language === "nextjs" ? "app/about/page.jsx" : language === "angular" ? "app/greeting.component.ts" : language === "vue" ? "components/Badge.vue" : language === "php" ? "src/Helper.php" : language === "django" ? "models.py" : language === "aspnet" ? "Models/Todo.cs" : language === "terminal" ? "deploy.sh" : language === "powershell" ? "Report.ps1" : language === "git" ? ".gitignore" : language === "docker" ? "compose.yaml" : language === "kubernetes" ? "service.yaml" : language === "dart" ? "lib/helper.dart" : language === "flutter" ? "lib/widgets/card.dart" : language === "swift" ? "Models.swift" : language === "swiftui" ? "DetailView.swift" : language === "kotlin" ? "Models.kt" : language === "java" ? "Models.java" : language === "csharp" ? "Models.cs" : language === "go" ? "models.go" : language === "ruby" ? "models.rb" : language === "lua" ? "models.lua" : "utils.js"}
              aria-label="New file name"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? errorId : undefined}
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="none"
              className="w-44 rounded border border-line bg-sunken px-1.5 py-0.5 text-ink outline-none focus:border-primary"
            />
            {nameError && (
              <span id={errorId} role="alert" className="font-sans text-[11px] text-red-300">
                {nameError}
              </span>
            )}
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="ml-0.5 flex shrink-0 items-center gap-1 rounded-md px-2 py-1 font-sans font-bold text-faint hover:bg-card hover:text-ink"
            title="New file"
          >
            <FilePlus2 size={13} /> New file
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1">
        <CodeEditor
          key={current.name + (fixture ? ":ro" : "")}
          value={current.content}
          onChange={fixture ? () => {} : update}
          language={languageForFile(current.name)}
          readOnly={!!fixture}
        />
      </div>
    </div>
  );
}

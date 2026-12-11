"use client";

import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import type { LessonTest, RunResult } from "@/lib/runner/harness";
import { LOAD_TIMEOUT_MS, RUN_TIMEOUT_MS, sandboxDocument, type SandboxMessage } from "@/lib/runner/reactSandbox";
import { nextSandboxDocument } from "@/lib/runner/nextSandbox";
import { angularSandboxDocument } from "@/lib/runner/angularSandbox";
import { vueSandboxDocument } from "@/lib/runner/vueSandbox";
import { flutterSandboxDocument } from "@/lib/runner/flutterSandbox";
import { swiftuiSandboxDocument } from "@/lib/runner/swiftuiSandbox";
import { splitFiles, DEFAULT_FILE } from "@/lib/runner/files";
import { javascriptSandboxDocument } from "@/lib/runner/javascriptSandbox";
import { getJavaScriptLab } from "@/lib/runner/javascriptLab";

export type ReactPreviewHandle = { run: (code: string, tests: LessonTest[], setup?: string) => Promise<RunResult> };

// What the sandbox page receives: compiled React code, or (Next.js) every file of the project.
type RunRequest = { tests: LessonTest[] } & Record<string, unknown>;

type Pending = { request: RunRequest; resolve: (r: RunResult) => void; timer: ReturnType<typeof setTimeout>; ready: boolean };

/**
 * Live preview for React lessons. Every run gets a brand-new sandboxed iframe (a fresh
 * page), which grades the code, then leaves the learner's app running so they can use it.
 */
export function ReactPreview({
  ref,
  onLog,
  native = false,
  next = false,
  angular = false,
  vue = false,
  flutter = false,
  swiftui = false,
  javascript = false,
}: {
  ref: Ref<ReactPreviewHandle>;
  onLog: (line: string) => void;
  /** React Native lessons: react-native-web on a phone-sized screen. */
  native?: boolean;
  /** Next.js lessons: the App Router simulation with a small browser bar. */
  next?: boolean;
  /** Angular lessons: standalone component & router simulation with a small browser bar. */
  angular?: boolean;
  /** Vue lessons: Composition API & Vue Router simulation with a small browser bar. */
  vue?: boolean;
  /** Flutter lessons: phone-framed Material widget preview. */
  flutter?: boolean;
  /** SwiftUI lessons: iPhone-framed declarative SwiftUI View preview. */
  swiftui?: boolean;
  javascript?: boolean;
}) {
  const [frameKey, setFrameKey] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const pending = useRef<Pending | null>(null);
  useEffect(() => () => {
    const p = pending.current;
    if (p) {
      clearTimeout(p.timer);
      pending.current = null;
      p.resolve(failed(p.request.tests, "Lesson preview closed."));
    }
  }, []);
  const srcDoc = useMemo(
    () => (javascript ? javascriptSandboxDocument() : flutter ? flutterSandboxDocument() : swiftui ? swiftuiSandboxDocument() : vue ? vueSandboxDocument() : angular ? angularSandboxDocument() : next ? nextSandboxDocument() : sandboxDocument(native)),
    [native, next, angular, vue, flutter, swiftui, javascript],
  );
  // Next.js, Angular, Vue, Flutter and SwiftUI runs start a fresh app for every test, so they get a little longer.
  const runTimeout = next || angular || vue || flutter || swiftui ? 2 * RUN_TIMEOUT_MS : RUN_TIMEOUT_MS;
  const loadTimeout = angular ? 2 * LOAD_TIMEOUT_MS : LOAD_TIMEOUT_MS;
  const onLogRef = useRef(onLog);
  useEffect(() => {
    onLogRef.current = onLog;
  }, [onLog]);

  const settle = useCallback((result: RunResult) => {
    const p = pending.current;
    if (!p) return;
    clearTimeout(p.timer);
    pending.current = null;
    p.resolve(result);
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      const msg = e.data as SandboxMessage;
      const p = pending.current;
      if (msg?.type === "cq-ready" && p && !p.ready) {
        p.ready = true;
        clearTimeout(p.timer);
        p.timer = setTimeout(() => {
          setFrameKey((k) => k + 1); // throw away the stuck page
          settle(failed(p.request.tests, `Timed out after ${runTimeout / 1000}s — is your code stuck in a loop?`, true));
        }, runTimeout);
        frameRef.current.contentWindow?.postMessage({ type: "cq-run", ...p.request }, "*");
      } else if (msg?.type === "cq-result" && p?.ready) {
        settle(msg.result);
      } else if (msg?.type === "cq-log" && !p) {
        onLogRef.current(msg.line);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [settle, runTimeout]);

  useImperativeHandle(
    ref,
    () => ({
      run: async (code, tests, setup = "") => {
        let request: RunRequest;
        if (javascript) {
          const config = getJavaScriptLab(setup);
          if (!config) throw new Error("Missing JavaScript lab configuration");
          const files = config.runtime === "modules" ? (await import("@/lib/runner/compileModules")).compileModules(code, "", "node") : undefined;
          request = { code, tests, config, files };
        } else if (flutter || swiftui) {
          const defKey = flutter ? "flutter" : "swiftui";
          const learner = splitFiles(code, DEFAULT_FILE[defKey]);
          const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
          request = { files: [...learner, ...fixtures], source: code, tests };
        } else if (vue) {
          const { compileVue } = await import("@/lib/runner/compileVue");
          request = { files: compileVue(code, setup), source: code, tests };
        } else if (angular) {
          const learner = splitFiles(code, DEFAULT_FILE.angular).map((f) => ({ ...f, learner: true }));
          const fixtures = setup.trim() ? splitFiles(setup, "data.txt").map((f) => ({ ...f, learner: false })) : [];
          request = { files: [...learner, ...fixtures], source: code, tests };
        } else if (next) {
          const { compileModules } = await import("@/lib/runner/compileModules");
          request = { files: compileModules(code, setup, "nextjs"), source: code, tests };
        } else {
          const { compileReact } = await import("@/lib/runner/compileReact");
          const c = compileReact(code);
          request = { compiled: c.code, source: code, tests, compileError: c.error };
        }
        if (pending.current) settle(failed(pending.current.request.tests, "Cancelled by a newer run."));
        return new Promise<RunResult>((resolve) => {
          const timer = setTimeout(() => {
            setFrameKey((k) => k + 1);
            settle(failed(tests, `${javascript ? "JavaScript lab" : vue ? "Vue" : angular ? "Angular" : "React"} took too long to load. Check your connection and try again.`, true));
          }, loadTimeout);
          pending.current = { request, resolve, timer, ready: false };
          setFrameKey((k) => k + 1); // a new key mounts a fresh iframe, which posts cq-ready
        });
      },
    }),
    [settle, next, angular, vue, flutter, swiftui, javascript, loadTimeout],
  );

  if (frameKey === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-center font-sans text-sm text-faint">
        Press Run to see your app here.
      </div>
    );
  }
  return (
    <iframe
      key={frameKey}
      ref={frameRef}
      title={javascript ? "JavaScript browser lab" : "Preview of your React app"}
      srcDoc={srcDoc}
      sandbox="allow-scripts allow-forms allow-modals"
      className="h-full w-full rounded-lg border border-line bg-white"
    />
  );
}

function failed(tests: LessonTest[], error: string, timedOut = false): RunResult {
  return { logs: [], error, timedOut, results: tests.map((t) => ({ name: t.name, passed: false })) };
}

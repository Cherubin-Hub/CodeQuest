import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { compileReact } from "../lib/runner/compileReact.ts";
import { REACT_RUNNER } from "../lib/runner/reactHarness.ts";
import type { LessonTest, RunResult } from "../lib/runner/harness.ts";

type Result = RunResult & { unmount: () => void };
const invoke = new Function(`${REACT_RUNNER}; return __cq_react_run;`)() as
  (env: object, compiled: string, source: string, tests: LessonTest[], error: string | null) => Promise<Result>;

async function check(source: string, expressions: string[], inspect: (result: Result) => void) {
  const dom = new JSDOM('<div id="root"></div>', { url: "https://lesson.test", pretendToBeVisual: true });
  const globals = globalThis as unknown as Record<string, unknown>;
  const original = new Map<string, PropertyDescriptor | undefined>();
  for (const key of ["window", "document", "HTMLElement", "Node", "Event", "FormData"]) {
    original.set(key, Object.getOwnPropertyDescriptor(globals, key));
    Object.defineProperty(globals, key, { configurable: true, writable: true, value: key === "window" ? dom.window : (dom.window as unknown as Record<string, unknown>)[key] });
  }
  const require = createRequire(import.meta.url);
  const env = { React: require("react"), ReactDOM: require("react-dom"), createRoot: require("react-dom/client").createRoot, document: dom.window.document, window: dom.window };
  let result: Result | undefined;
  try {
    const compiled = compileReact(source);
    assert.equal(compiled.error, null);
    result = await invoke(env, compiled.code, source, expressions.map((value, i) => ({ type: "expr", name: `Contract ${i + 1}`, value })), null);
    inspect(result);
  } finally {
    result?.unmount();
    // React may schedule a final task after unmount. Let it finish while the
    // fixture's browser globals still exist.
    await new Promise(resolve => setTimeout(resolve, 30));
    dom.window.close();
    for (const [key, descriptor] of original) {
      if (descriptor) Object.defineProperty(globals, key, descriptor); else delete globals[key];
    }
  }
}

test("a recovered render error is logged and its boundary fallback can pass", async () => {
  await check(`import React, { Component } from "react";
    class Boundary extends Component {
      state = { failed: false };
      static getDerivedStateFromError() { return { failed: true }; }
      render() { return this.state.failed ? <p role="alert">Recovered</p> : this.props.children; }
    }
    function Broken() { throw new Error("fixture failure"); }
    function App() { return <><h1>Available</h1><Boundary><Broken /></Boundary></>; }`,
  ['text("h1") === "Available" && text("[role=alert]") === "Recovered"'], result => {
    assert.equal(result.error, undefined);
    assert.ok(result.results.every(r => r.passed));
    assert.ok(result.logs.some(line => line.includes("Boundary caught: Error: fixture failure")));
  });
});

test("an uncaught render error still fails grading", async () => {
  await check('function App() { throw new Error("uncaught failure"); }', ['true'], result => {
    assert.match(result.error ?? "", /uncaught failure/);
    assert.equal(result.results[0].passed, false);
  });
});

test("form Actions receive FormData and expose pending status to descendants", async () => {
  await check(`import React, { useActionState } from "react";
    import { useFormStatus } from "react-dom";
    let finish;
    function Submit() { const { pending } = useFormStatus(); return <button disabled={pending}>{pending ? "Saving" : "Save"}</button>; }
    function App() {
      const [message, action] = useActionState(async (previous, data) => {
        await new Promise(resolve => { finish = resolve; });
        return "Saved " + data.get("name");
      }, "Ready");
      return <><form action={action}><input name="name" aria-label="Name" /><Submit /></form><p>{message}</p></>;
    }`, ['await (async () => { await type("input", "Ada"); await submit(); const pending = $("button").disabled && text("button") === "Saving"; finish(); await wait(60); return pending && text("p") === "Saved Ada" && !$("button").disabled; })()'], result => {
    assert.equal(result.error, undefined);
    assert.deepEqual(result.results.map(r => r.passed), [true]);
  });
});

test("optimistic changes roll back after an Action rejects", async () => {
  await check(`import React, { useState, useOptimistic, useTransition } from "react";
    let rejectSave;
    function App() {
      const [confirmed] = useState(0);
      const [optimistic, add] = useOptimistic(confirmed, (n, delta) => n + delta);
      const [pending, start] = useTransition();
      const [error, setError] = useState("");
      function save() { start(async () => { add(1); try { await new Promise((resolve, reject) => { rejectSave = reject; }); } catch { start(() => setError("Reverted")); } }); }
      return <><p id="count">{optimistic}</p><p id="error">{error}</p><button disabled={pending} onClick={save}>Save</button></>;
    }`, ['await (async () => { await click("button"); const pending = text("#count") === "1" && $("button").disabled; rejectSave(new Error("offline")); await wait(60); return pending && text("#count") === "0" && text("#error") === "Reverted" && !$("button").disabled; })()'], result => {
    assert.equal(result.error, undefined);
    assert.deepEqual(result.results.map(r => r.passed), [true]);
  });
});

import type { LessonTest, RunResult } from "./harness";
import { REACT_RUNNER } from "./reactHarness";

/** Keep in sync with the `react` / `react-dom` dependencies used by the content checker. */
export const REACT_VERSION = "19.3.1";
/** Keep in sync with the `react-native-web` devDependency used by the content checker. */
export const RN_WEB_VERSION = "0.21.4";
const CDN = "https://esm.sh";

/** First run downloads React (~300 KB); later runs come from the browser cache. */
export const LOAD_TIMEOUT_MS = 30_000;
export const RUN_TIMEOUT_MS = 5_000;

/**
 * The document loaded into the preview iframe. The iframe is sandboxed without
 * allow-same-origin, so learner code can't reach the app's cookies or storage, and the
 * CSP allows scripts only from the React CDN and blocks network requests and form posts.
 * The development build gives learners React's helpful warnings (missing keys etc.).
 * `native`: React Native lessons. "react-native" imports react-native-web, and the app is
 * shown on a phone-sized screen.
 */
export function sandboxDocument(native = false) {
  const react = `${CDN}/react@${REACT_VERSION}?dev`;
  const reactDom = `${CDN}/react-dom@${REACT_VERSION}?dev`;
  const reactDomClient = `${CDN}/react-dom@${REACT_VERSION}/client?dev`;
  // `deps` makes react-native-web share the exact React copy imported above.
  const rnWeb = `${CDN}/react-native-web@${RN_WEB_VERSION}?dev&deps=react@${REACT_VERSION},react-dom@${REACT_VERSION}`;
  const phone = native
    ? `
  html, body { height: 100%; }
  body { background: #eceef2; padding: 12px; box-sizing: border-box; }
  #root { display: flex; flex-direction: column; max-width: 380px; height: 100%; margin: 0 auto; background: #fff;
    border-radius: 26px; border: 8px solid #1d1e20; overflow: auto; box-sizing: border-box; }`
    : "";
  const csp = [
    "default-src 'none'",
    `script-src ${CDN} 'unsafe-inline' 'unsafe-eval'`,
    "style-src 'unsafe-inline'",
    "img-src data: https:",
    "font-src data:",
    "connect-src 'none'",
    "form-action 'none'",
  ].join("; ");
  return `<!doctype html>
<html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<style>
  body { margin: 0; padding: 14px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #1d1e20; background: #fff; line-height: 1.4; }
  button { font: inherit; cursor: pointer; }
  input, select, textarea { font: inherit; }${phone}
</style>
</head><body><div id="root"></div>
<script type="module">
import React from ${JSON.stringify(react)};
import * as ReactDOMNs from ${JSON.stringify(reactDom)};
import { createRoot } from ${JSON.stringify(reactDomClient)};
${native ? `import * as RNNs from ${JSON.stringify(rnWeb)};
` : ""}${REACT_RUNNER}
const ReactDOM = ReactDOMNs.default || ReactDOMNs;
const env = { React, ReactDOM, createRoot, document, window${native ? ", modules: { \"react-native\": RNNs.default && RNNs.default.View ? RNNs.default : RNNs }" : ""} };
function post(msg) { parent.postMessage(msg, "*"); }
let busy = false;
window.addEventListener("message", async (e) => {
  const d = e.data;
  if (e.source !== parent || !d || d.type !== "cq-run" || busy) return;
  busy = true;
  let res;
  try {
    res = await __cq_react_run(env, d.compiled, d.source, d.tests, d.compileError);
  } catch (err) {
    post({ type: "cq-result", result: { logs: [], error: String(err && err.message || err), results: d.tests.map((t) => ({ name: t.name, passed: false })) } });
    return;
  }
  post({ type: "cq-result", result: { logs: res.logs, error: res.error, results: res.results } });
  // Leave a fresh, interactive copy of the app in the preview, and stream its console output.
  for (const m of ["log", "info", "warn", "error", "debug"]) {
    console[m] = function () { post({ type: "cq-log", line: __cq_react_line(arguments) }); };
  }
  if (res.App && !res.error) res.mount(res.App).catch((err) => post({ type: "cq-log", line: __cq_react_errmsg(err) }));
});
window.addEventListener("error", (e) => post({ type: "cq-log", line: "Error: " + e.message }));
window.addEventListener("unhandledrejection", (e) => post({ type: "cq-log", line: __cq_react_errmsg(e.reason) }));
post({ type: "cq-ready" });
</script>
</body></html>`;
}

export type SandboxMessage =
  | { type: "cq-ready" }
  | { type: "cq-result"; result: RunResult }
  | { type: "cq-log"; line: string };

export type RunRequest = { compiled: string; source: string; tests: LessonTest[]; compileError: string | null };

import { SWIFTUI_RUNNER } from "./swiftuiHarness";

/**
 * iPhone-framed preview sandbox for SwiftUI lessons (Views, @State/@Binding,
 * stacks, lists, modifiers & NavigationStack).
 */
export function swiftuiSandboxDocument() {
  const csp = [
    "default-src 'none'",
    "script-src 'unsafe-inline' 'unsafe-eval'",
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
  html, body { height: 100%; }
  body { margin: 0; padding: 12px; box-sizing: border-box; background: #eceef2; font-family: -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif; color: #1d1e20; line-height: 1.4; }
  #root { display: flex; flex-direction: column; max-width: 380px; height: 100%; margin: 0 auto; background: #fff; border-radius: 26px; border: 8px solid #1d1e20; padding: 14px; overflow: auto; box-sizing: border-box; gap: 8px; }
  button, input, select, textarea { font: inherit; }
</style>
</head><body><div id="root"></div>
<script>
${SWIFTUI_RUNNER}
const env = { document, window };
function post(msg) { parent.postMessage(msg, "*"); }
let busy = false;
window.addEventListener("message", async (e) => {
  const d = e.data;
  if (e.source !== parent || !d || d.type !== "cq-run" || busy) return;
  busy = true;
  let res;
  try {
    res = await __cq_swiftui_run(env, d.files, d.source, d.tests);
  } catch (err) {
    post({ type: "cq-result", result: { logs: [], error: String(err && err.message || err), results: d.tests.map((t) => ({ name: t.name, passed: false })) } });
    return;
  }
  post({ type: "cq-result", result: { logs: res.logs, error: res.error, results: res.results } });
  res.start((line) => post({ type: "cq-log", line })).catch((err) => post({ type: "cq-log", line: String(err && err.message || err) }));
});
window.addEventListener("error", (e) => post({ type: "cq-log", line: "Error: " + e.message }));
window.addEventListener("unhandledrejection", (e) => post({ type: "cq-log", line: "Error: " + (e.reason && e.reason.message || e.reason) }));
post({ type: "cq-ready" });
</script>
</body></html>`;
}

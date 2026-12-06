import { ANGULAR_RUNNER } from "./angularHarness";
import { TS_VERSION } from "./runTypeScript";

const TS_SCRIPT = `https://cdn.jsdelivr.net/npm/typescript@${TS_VERSION}/lib/typescript.js`;

/**
 * The preview page for Angular lessons: loads the TypeScript compiler (for decorators &
 * standalone components), runs the Angular template/signal/router simulation, and shows
 * a small browser bar (localhost:4200) so learners can see routes change.
 * Same sandbox and CSP model: no same-origin access, no network, no form posts.
 */
export function angularSandboxDocument() {
  const csp = [
    "default-src 'none'",
    "script-src https://cdn.jsdelivr.net 'unsafe-inline' 'unsafe-eval'",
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
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #1d1e20; background: #fff; line-height: 1.4; display: flex; flex-direction: column; }
  #cq-bar { display: flex; align-items: center; gap: 6px; padding: 6px 8px; background: #eef0f3; border-bottom: 1px solid #d9dce1; font: 12px system-ui, sans-serif; }
  #cq-bar button { border: 0; background: transparent; border-radius: 6px; width: 24px; height: 24px; cursor: pointer; color: #4b5563; font-size: 14px; }
  #cq-bar button:hover { background: #dfe3e8; }
  #cq-bar form { flex: 1; display: flex; }
  #cq-addr { flex: 1; min-width: 0; border: 1px solid #d0d4da; background: #fff; border-radius: 999px; padding: 3px 10px; font: 12px ui-monospace, monospace; color: #374151; }
  #cq-title { max-width: 35%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #6b7280; }
  #root { flex: 1; overflow: auto; padding: 14px; }
  button, input, select, textarea { font: inherit; }
</style>
</head><body>
<div id="cq-bar">
  <button type="button" id="cq-back" title="Back">&#8592;</button>
  <button type="button" id="cq-reload" title="Reload">&#8635;</button>
  <form id="cq-go"><input id="cq-addr" spellcheck="false" aria-label="Address" value="localhost:4200/"></form>
  <span id="cq-title">Angular</span>
</div>
<div id="root"></div>
<script src=${JSON.stringify(TS_SCRIPT)}></script>
<script>
${ANGULAR_RUNNER}
const addr = document.getElementById("cq-addr");
let onNav = () => {};
const chrome = {
  setUrl(u) { addr.value = "localhost:4200" + u; },
  setTitle(t) { document.getElementById("cq-title").textContent = t; },
  onNavigate(cb) { onNav = cb; },
};
document.getElementById("cq-back").onclick = () => onNav("back");
document.getElementById("cq-reload").onclick = () => onNav(addr.value.replace(/^(https?:\\/\\/)?localhost:4200/, "") || "/");
document.getElementById("cq-go").onsubmit = (e) => { e.preventDefault(); onNav(addr.value.replace(/^(https?:\\/\\/)?localhost:4200/, "") || "/"); };
const env = { ts: window.ts, document, window, chrome };
function post(msg) { parent.postMessage(msg, "*"); }
let busy = false;
window.addEventListener("message", async (e) => {
  const d = e.data;
  if (e.source !== parent || !d || d.type !== "cq-run" || busy) return;
  busy = true;
  if (!window.ts) {
    post({ type: "cq-result", result: { logs: [], error: "Couldn't load the TypeScript compiler. Check your connection and try again.", results: d.tests.map((t) => ({ name: t.name, passed: false })) } });
    return;
  }
  let res;
  try {
    res = await __cq_angular_run(env, d.files, d.source, d.tests);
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

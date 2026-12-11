import { RUNNER_SOURCE } from "./harness.ts";
import { JS_LAB_SOURCE } from "./javascriptLab.ts";

export function javascriptSandboxDocument() {
  const script = `${RUNNER_SOURCE}\n${JS_LAB_SOURCE}\n
self.onmessage = async function(e) {
  if (e.source !== parent || !e.data || e.data.type !== "cq-run") return;
  var d = e.data;
  document.getElementById("lab").innerHTML = d.config.html || "";
  var host = { document: document, Event: Event, CustomEvent: CustomEvent, MouseEvent: MouseEvent, KeyboardEvent: KeyboardEvent, FormData: FormData, MutationObserver: MutationObserver, DOMParser: DOMParser };
  try {
    var result = await __cq_lab_run(d, host);
    parent.postMessage({type:"cq-result", result: result}, "*");
  } catch(error) { parent.postMessage({type:"cq-result",result:{logs:[],error:String(error),results:d.tests.map(function(t){return {name:t.name,passed:false};})}},"*"); }
};
parent.postMessage({type:"cq-ready"},"*");`;
  return `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'"><style>body{font:16px system-ui;padding:16px;color:#17212b}button,input,select{font:inherit;padding:8px;margin:4px}li{margin:8px 0}.error{color:#b42318}</style></head><body><main id="lab"></main><script>${script.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
}

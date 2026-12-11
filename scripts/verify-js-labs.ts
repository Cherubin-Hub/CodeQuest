import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { RUNNER_SOURCE } from "../lib/runner/harness.ts";
import { JS_LAB_SOURCE, type JavaScriptLabRunner } from "../lib/runner/javascriptLab.ts";
import { javascriptSandboxDocument } from "../lib/runner/javascriptSandbox.ts";
import { compileModules } from "../lib/runner/compileModules.ts";

const run = new Function(`${RUNNER_SOURCE}\n${JS_LAB_SOURCE}; return __cq_lab_run;`)() as JavaScriptLabRunner;

test("DOM labs run actual event handlers with fresh isolated storage", async () => {
  const dom = new JSDOM('<button id="button">Add</button><output></output>');
  try {
    const request = {
      config: { runtime: "browser" as const },
      code: 'let n=0; document.querySelector("button").addEventListener("click",()=>{document.querySelector("output").textContent=String(++n);}); localStorage.setItem("x","1");',
      tests: [{ type: "expr" as const, name: "clicks", value: '(document.querySelector("button").click(), document.querySelector("output").textContent === "1")' }],
    };
    assert.ok((await run(request, dom.window)).results[0].passed);
    const clean = await run({ config: request.config, code: "", tests: [{ type: "expr", name: "fresh storage", value: 'localStorage.getItem("x") === null' }] }, dom.window);
    assert.ok(clean.results[0].passed);
  } finally { dom.window.close(); }
});

test("module labs share dependency state and grade original source constraints", async () => {
  const code = '==> counter.js <==\nlet n=0; export function next(){return ++n;}\n==> index.js <==\nimport {next} from "./counter.js"; export function pair(){return [next(),next()];}';
  const result = await run({ config: { runtime: "modules" }, code, files: compileModules(code, "", "node"), tests: [
    { type: "code", name: "import syntax", value: "/import/" },
    { type: "expr", name: "shared state", value: 'entry.pair().join() === "1,2" && entry.pair().join() === "3,4"' },
  ] }, null);
  assert.equal(result.error, undefined);
  assert.ok(result.results.every(r => r.passed));
});

test("fetch fixtures distinguish status errors and block unfixed URLs", async () => {
  const result = await run({ config: { runtime: "browser", responses: { "/missing": { status: 404, body: { message: "missing" } } } }, code: "", tests: [
    { type: "expr", name: "HTTP failure", value: '(await fetch("/missing")).status === 404 && !(await fetch("/missing")).ok' },
    { type: "expr", name: "no network fallback", value: 'await (async()=>{try{await fetch("https://unavailable.test");return false;}catch{return true;}})()' },
  ] }, null);
  assert.ok(result.results.every(r => r.passed));
});

test("the generated preview document executes its message protocol", { timeout: 5000 }, async () => {
  const document = javascriptSandboxDocument();
  assert.ok(document.includes("connect-src 'none'"));
  const dom = new JSDOM(document, { runScripts: "dangerously" });
  try {
    const result = new Promise<{ results: { passed: boolean }[] }>(resolve => {
      dom.window.addEventListener("message", event => { if (event.data?.type === "cq-result") resolve(event.data.result); });
    });
    dom.window.dispatchEvent(new dom.window.MessageEvent("message", { source: dom.window as unknown as Window, data: {
      type: "cq-run", config: { runtime: "browser", html: '<p id="answer"></p>' }, code: 'document.querySelector("#answer").textContent="Working";',
      tests: [{ type: "expr", name: "preview DOM", value: 'document.querySelector("#answer").textContent === "Working"' }],
    } }));
    assert.ok((await result).results[0].passed);
  } finally { dom.window.close(); }
});

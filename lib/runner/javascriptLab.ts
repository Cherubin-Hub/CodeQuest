import type { LessonTest, RunResult } from "./harness.ts";
import type { ModuleFile } from "./compileModules.ts";

export type JavaScriptLab = {
  runtime: "browser" | "modules";
  html?: string;
  responses?: Record<string, { status?: number; body: unknown }>;
};

export function getJavaScriptLab(setup: string): JavaScriptLab | null {
  if (!setup.trim()) return null;
  try {
    const value = JSON.parse(setup);
    return value && (value.runtime === "browser" || value.runtime === "modules") ? value : null;
  } catch { return null; }
}

/** Plain JS shared by the opaque-origin iframe and the jsdom content verifier. */
export const JS_LAB_SOURCE = String.raw`
function __cq_lab_environment(config, host, files) {
  function storage() {
    var data = new Map();
    return { getItem: function(k) { return data.has(String(k)) ? data.get(String(k)) : null; },
      setItem: function(k,v) { data.set(String(k),String(v)); }, removeItem: function(k) { data.delete(String(k)); },
      clear: function() { data.clear(); }, key: function(i) { return Array.from(data.keys())[i] || null; },
      get length() { return data.size; } };
  }
  var env = { localStorage: storage(), sessionStorage: storage() };
  if (host) {
    for (var key of ["document", "Event", "CustomEvent", "MouseEvent", "KeyboardEvent", "FormData", "MutationObserver", "DOMParser"]) {
      if (host[key]) env[key] = host[key];
    }
  }
  env.fetch = async function(url, options) {
    if (options && options.signal && options.signal.aborted) throw new Error("Aborted");
    var key = String(url);
    if (!Object.prototype.hasOwnProperty.call(config.responses || {}, key)) throw new Error("No fixture for " + key);
    var fixture = config.responses[key], status = fixture.status || 200;
    return { ok: status >= 200 && status < 300, status: status,
      json: async function() { return JSON.parse(JSON.stringify(fixture.body)); },
      text: async function() { return typeof fixture.body === "string" ? fixture.body : JSON.stringify(fixture.body); } };
  };
  if (files) env.__loadModule = function(console) {
    var byName = new Map(files.map(function(file) { return [file.name, file]; })), cache = new Map();
    function resolve(from, request) {
      if (!request.startsWith(".")) throw new Error("Only relative lesson modules are available: " + request);
      var parts = from.split("/"); parts.pop();
      for (var part of request.split("/")) { if (part === "..") parts.pop(); else if (part && part !== ".") parts.push(part); }
      var name = parts.join("/");
      for (var candidate of [name, name + ".js", name + "/index.js"]) if (byName.has(candidate)) return candidate;
      throw new Error("Module not found: " + request);
    }
    function load(name) {
      if (cache.has(name)) return cache.get(name).exports;
      var file = byName.get(name);
      if (!file) throw new Error("Module not found: " + name);
      if (file.error) throw new Error(file.error);
      var module = { exports: {} }; cache.set(name, module);
      try { new Function("require", "module", "exports", "console", file.compiled)(function(request) { return load(resolve(name, request)); }, module, module.exports, console); }
      catch (error) { cache.delete(name); throw error; }
      return module.exports;
    }
    return load("index.js");
  };
  return env;
}
async function __cq_lab_run(request, host) {
  var env = __cq_lab_environment(request.config, host, request.files);
  var code = request.files ? "const entry = __loadModule(console);" : request.code;
  var tests = request.tests;
  var result = await __runLesson(code, tests.filter(function(t) { return t.type !== "code" && t.type !== "nocode"; }), true, env);
  var index = 0;
  result.results = tests.map(function(t) {
    if (t.type !== "code" && t.type !== "nocode") return result.results[index++];
    var match = /^\/(.*)\/([a-z]*)$/.exec(t.value);
    var regex = match ? new RegExp(match[1], match[2]) : new RegExp(t.value);
    var passed = regex.test(request.code);
    return { name: t.name, passed: t.type === "code" ? passed : !passed };
  });
  return result;
}
`;

export type JavaScriptLabRequest = { code: string; tests: LessonTest[]; config: JavaScriptLab; files?: ModuleFile[] };
export type JavaScriptLabRunner = (request: JavaScriptLabRequest, host: unknown) => Promise<RunResult>;

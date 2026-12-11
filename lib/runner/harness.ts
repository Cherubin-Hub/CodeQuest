// Shared by the browser Web Worker (lib/runner/runCode.ts) and scripts/verify-content.ts.
// Only erasable TypeScript syntax here so Node can import it directly.

export type LessonTest =
  | { type: "output"; name: string; value: string } // full console output equals value
  | { type: "includes"; name: string; value: string } // console output contains value
  | { type: "expr"; name: string; value: string } // truthy JS expression; JavaScript lessons may use await
  | { type: "code"; name: string; value: string } // /regex/flags must match the source
  | { type: "nocode"; name: string; value: string } // /regex/flags must NOT match the source
  // SQL only (lib/runner/sqlHarness.ts):
  | { type: "result"; name: string; value: string } // last result table equals the reference script's (ordered)
  | { type: "rows"; name: string; value: string } // same, any row order
  | { type: "columns"; name: string; value: string } // last result's column names, comma separated
  // TypeScript only (lib/runner/tsHarness.ts):
  | { type: "typeok"; name: string; value: string } // learner code + this line type-checks
  | { type: "typeerror"; name: string; value: string } // learner code + this line has a type error in that line
  // Node.js only (lib/runner/nodeHarness.ts):
  | { type: "exitcode"; name: string; value: string }; // the process exit code equals value

export type TestResult = { name: string; passed: boolean; message?: string };

export type RunResult = {
  logs: string[];
  error?: string;
  results: TestResult[];
  timedOut?: boolean;
  /** TypeScript lessons: type errors to underline in the editor (offsets into the source). */
  markers?: CodeMarker[];
};

export type CodeMarker = { from: number; to: number; message: string };

/**
 * Plain-JS source defining `__runLesson(code, tests, asyncMode?)`. Async mode waits
 * for top-level await and sequential async checks; the default stays synchronous
 * for existing consumers (including the TypeScript content verifier).
 * Kept as a string so it can be
 * shipped verbatim into a Blob worker (no bundler transforms) and evaluated in Node.
 * Do not use backticks or dollar-brace inside it.
 */
export const RUNNER_SOURCE = String.raw`
function __runLesson(code, tests, asyncMode, environment) {
  environment = environment || {};
  var envNames = Object.keys(environment);
  var envValues = envNames.map(function (name) { return environment[name]; });
  function fmt(v, depth) {
    depth = depth || 0;
    if (typeof v === "string") return depth ? "'" + v + "'" : v;
    if (v === null) return "null";
    if (v === undefined) return "undefined";
    if (typeof v === "function") return "[Function: " + (v.name || "anonymous") + "]";
    if (Array.isArray(v)) {
      if (depth > 2) return "[Array]";
      return v.length ? "[ " + v.map(function (x) { return fmt(x, depth + 1); }).join(", ") + " ]" : "[]";
    }
    if (typeof v === "object") {
      if (depth > 2) return "[Object]";
      var keys = Object.keys(v);
      return keys.length
        ? "{ " + keys.map(function (k) { return k + ": " + fmt(v[k], depth + 1); }).join(", ") + " }"
        : "{}";
    }
    return String(v);
  }

  var logs = [];
  function push() {
    logs.push(Array.prototype.map.call(arguments, function (a) { return fmt(a, 0); }).join(" "));
  }
  var fakeConsole = { log: push, info: push, warn: push, error: push, debug: push };

  var exprTests = tests.filter(function (t) { return t.type === "expr"; });
  var outputSnapshot = null;
  function mark() { outputSnapshot = logs.slice(); }

  var checks = exprTests.map(function (t) {
    if (asyncMode) return "await (async function(){try{return {ok: !!(" + t.value + ")};}catch(e){return {ok:false,error:String(e && e.message || e)};}})()";
    return "(function(){try{return {ok: !!(" + t.value + ")};}catch(e){return {ok:false,error:String(e && e.message || e)};}})()";
  });
  var body = '"use strict";\n' + code + "\n;__mark();\nreturn [" + checks.join(",") + "];";

  var error;
  var exprResults = [];
  if (asyncMode) {
    var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    try {
      return new AsyncFunction("console", "__mark", ...envNames, body)(fakeConsole, mark, ...envValues).then(function (values) {
        exprResults = values || [];
        return finish();
      }, function (e) {
        error = (e && e.name ? e.name + ": " : "") + (e && e.message ? e.message : String(e));
        return finish();
      });
    } catch (e) {
      error = (e && e.name ? e.name + ": " : "") + (e && e.message ? e.message : String(e));
      return Promise.resolve(finish());
    }
  }
  try {
    exprResults = new Function("console", "__mark", ...envNames, body)(fakeConsole, mark, ...envValues) || [];
  } catch (e) {
    error = (e && e.name ? e.name + ": " : "") + (e && e.message ? e.message : String(e));
  }

  return finish();

  function finish() {
    var out = (outputSnapshot || logs).join("\n").replace(/[ \t]+$/gm, "").trim();

    function toRegex(s) {
      var m = /^\/(.*)\/([a-z]*)$/.exec(s);
      return m ? new RegExp(m[1], m[2]) : new RegExp(s);
    }

    var exprIndex = 0;
    var results = tests.map(function (t) {
      if (t.type === "expr") {
        var r = exprResults[exprIndex++];
        if (error) return { name: t.name, passed: false, message: "Your code threw an error" };
        return { name: t.name, passed: !!(r && r.ok), message: r && r.error ? r.error : undefined };
      }
      if (t.type === "code") return { name: t.name, passed: toRegex(t.value).test(code) };
      if (t.type === "nocode") return { name: t.name, passed: !toRegex(t.value).test(code) };
      if (error) return { name: t.name, passed: false, message: "Your code threw an error" };
      var expected = String(t.value).replace(/\\n/g, "\n").trim();
      if (t.type === "output") {
        return {
          name: t.name,
          passed: out === expected,
          message: out === expected ? undefined : "Expected output:\n" + expected,
        };
      }
      if (t.type === "includes") return { name: t.name, passed: out.indexOf(expected) !== -1 };
      return { name: t.name, passed: false, message: "Unknown test type" };
    });

    return { logs: logs, error: error, results: results };
  }
}
`;

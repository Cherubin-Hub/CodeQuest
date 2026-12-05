// TypeScript lessons: the learner's code is type-checked with the real TypeScript compiler,
// then (only if it has no type errors) the emitted JavaScript runs in the normal JS runner.
// Shared by the browser (lib/runner/runTypeScript.ts) and scripts/verify-content.ts.
// Only erasable TypeScript syntax here so Node can import it directly.
import type { CodeMarker, LessonTest, RunResult, TestResult } from "./harness";

/** Lib the learner's code is checked against (plus the console declared below). Also hard-coded in TS_RUNNER. */
export const TS_ROOT_LIB = "lib.es2023.d.ts";

/** Result of the type-check step. `js` is null when the code has type errors. */
export type TsCheck = {
  diagnostics: string[];
  /** The same errors with their position in the source, for the editor. */
  markers: CodeMarker[];
  js: string | null;
  /** Results of typeok / typeerror tests, by index into the lesson's tests. */
  typeResults: Record<number, TestResult>;
};

/** Tests run on the emitted JavaScript by the normal JS runner (lib/runner/harness.ts). */
export function runtimeTests(tests: LessonTest[]): LessonTest[] {
  return tests.filter((t) => t.type === "output" || t.type === "includes" || t.type === "expr");
}

function toRegex(s: string) {
  const m = /^\/(.*)\/([a-z]*)$/.exec(s);
  return m ? new RegExp(m[1], m[2]) : new RegExp(s);
}

/** Puts the type-check and runtime results back together in the lesson's test order. */
export function finishTsRun(source: string, tests: LessonTest[], check: TsCheck, runtime: RunResult | null): RunResult {
  const blocked = check.diagnostics.length > 0;
  const error = blocked
    ? `Your code has type errors, so it didn't run:\n${check.diagnostics.join("\n")}`
    : runtime?.error;
  let r = 0;
  const results = tests.map((t, i): TestResult => {
    if (t.type === "code") return { name: t.name, passed: toRegex(t.value).test(source) };
    if (t.type === "nocode") return { name: t.name, passed: !toRegex(t.value).test(source) };
    if (t.type === "typeok" || t.type === "typeerror") {
      return check.typeResults[i] ?? { name: t.name, passed: false, message: "Fix the type errors first" };
    }
    const res = runtime?.results[r++];
    if (blocked || !res) return { name: t.name, passed: false, message: "Fix the type errors first" };
    return res;
  });
  return { logs: runtime?.logs ?? [], error, timedOut: runtime?.timedOut, results, markers: check.markers };
}

/**
 * Plain-JS source run in the type-check worker and in Node. Defines:
 *   __cq_ts_lib_refs(text)            -> lib file names a lib file references
 *   __cq_ts_env(ts, libs)             -> compiler setup reused between checks (libs: name -> text)
 *   __cq_ts_check(env, source, tests) -> TsCheck
 * Test types handled here:
 *   typeok    — the learner's code plus this line has no type errors
 *   typeerror — the learner's code plus this line has a type error in that line
 *               (a misspelled or missing name doesn't count)
 * Do not use backticks or dollar-brace inside it.
 */
export const TS_RUNNER = String.raw`
function __cq_ts_lib_refs(text) {
  var out = [];
  var re = /^\/\/\/\s*<reference\s+lib="([^"]+)"\s*\/>/gm;
  var m;
  while ((m = re.exec(text))) out.push("lib." + m[1].toLowerCase() + ".d.ts");
  return out;
}

function __cq_ts_env(ts, libs) {
  var GLOBALS = [
    "interface Console {",
    "  log(...data: any[]): void; info(...data: any[]): void; warn(...data: any[]): void;",
    "  error(...data: any[]): void; debug(...data: any[]): void;",
    "}",
    "declare var console: Console;",
  ].join("\n");
  var options = {
    strict: true,
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2023.d.ts"],
    noEmit: true,
    types: [],
    skipLibCheck: true,
    moduleDetection: ts.ModuleDetectionKind.Force,
  };
  var cache = {};
  var main = "";
  function base(f) { return f.replace(/^.*\//, ""); }
  var host = {
    getSourceFile: function (fileName, lang) {
      if (fileName === "/main.ts") return ts.createSourceFile(fileName, main, lang, true);
      if (fileName === "/cq-globals.d.ts") return cache.globals || (cache.globals = ts.createSourceFile(fileName, GLOBALS, lang, false));
      var b = base(fileName);
      if (typeof libs[b] !== "string") return undefined;
      return cache[b] || (cache[b] = ts.createSourceFile(fileName, libs[b], lang, false));
    },
    getDefaultLibFileName: function () { return "/lib.es2023.d.ts"; },
    getDefaultLibLocation: function () { return "/"; },
    writeFile: function () {},
    getCurrentDirectory: function () { return "/"; },
    getDirectories: function () { return []; },
    fileExists: function (f) { return f === "/main.ts" || f === "/cq-globals.d.ts" || typeof libs[base(f)] === "string"; },
    readFile: function (f) { return f === "/main.ts" ? main : libs[base(f)]; },
    getCanonicalFileName: function (f) { return f; },
    useCaseSensitiveFileNames: function () { return true; },
    getNewLine: function () { return "\n"; },
  };
  var previous;
  function diagnose(text) {
    main = text;
    var program = ts.createProgram(["/main.ts", "/cq-globals.d.ts"], options, host, previous);
    previous = program;
    return ts.getPreEmitDiagnostics(program).filter(function (d) { return !d.file || d.file.fileName === "/main.ts"; });
  }
  return { ts: ts, diagnose: diagnose };
}

function __cq_ts_check(env, source, tests) {
  var ts = env.ts;
  function message(d) { return ts.flattenDiagnosticMessageText(d.messageText, "\n"); }
  function line(d) { return d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start).line + 1 : 0; }

  var found = env.diagnose(source);
  var diagnostics = found.slice(0, 8).map(function (d) {
    var n = line(d);
    return (n ? "Line " + n + ": " : "") + message(d);
  });
  if (found.length > 8) diagnostics.push("…and " + (found.length - 8) + " more");
  var markers = found.filter(function (d) { return d.file && d.start !== undefined; }).map(function (d) {
    return { from: d.start, to: d.start + (d.length || 0), message: message(d) };
  });

  var typeResults = {};
  var js = null;
  if (!found.length) {
    var lines = source.split("\n").length;
    tests.forEach(function (t, i) {
      if (t.type !== "typeok" && t.type !== "typeerror") return;
      var extra = env.diagnose(source + "\n" + t.value);
      if (t.type === "typeok") {
        typeResults[i] = { name: t.name, passed: extra.length === 0, message: extra.length ? message(extra[0]) : undefined };
        return;
      }
      var inLine = extra.filter(function (d) { return line(d) > lines; });
      // A typo or missing name is an error too, but not the one the test is looking for.
      var missing = inLine.filter(function (d) { return d.code < 2000 || d.code === 2304 || d.code === 2552; });
      if (missing.length) typeResults[i] = { name: t.name, passed: false, message: message(missing[0]) };
      else typeResults[i] = { name: t.name, passed: inLine.length > 0, message: inLine.length ? undefined : "TypeScript accepted this, but it should be a type error:\n" + t.value };
    });
    js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText
      .replace(/^export \{\s*\};?\s*$/gm, "")
      .replace(/^export (default )?(?=(const|let|var|function|class|async|enum|abstract)\b)/gm, "");
  }
  return { diagnostics: diagnostics, markers: markers, js: js, typeResults: typeResults };
}
`;

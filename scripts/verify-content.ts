// Checks every lesson: the solution must pass all tests and the starter code must not.
// Run: npm run content:verify                       (every lesson in every journey)
//      npm run content:verify -- a b c              (only these JavaScript lesson slugs)
//      npm run content:verify -- --path javascript  (the whole JavaScript journey)
//      npm run content:verify -- --path python a b  (only these lessons from content/python)
//      npm run content:verify -- --path sql a b     (only these lessons from content/sql)
//      npm run content:verify -- --path react a b   (only these lessons from content/react)
//      npm run content:verify -- --path typescript a b (only these lessons from content/typescript)
//      npm run content:verify -- --path react-native a b (only these lessons from content/react-native)
//      npm run content:verify -- --path html-css a b (only these lessons from content/html-css)
//      npm run content:verify -- --path nodejs a b   (only these lessons from content/nodejs)
//      npm run content:verify -- --path nextjs a b   (only these lessons from content/nextjs)
//      npm run content:verify -- --path angular a b  (only these lessons from content/angular)
//      npm run content:verify -- --path vue a b      (only these lessons from content/vue)
//      npm run content:verify -- --path tailwind a b (only these lessons from content/tailwind)
//      npm run content:verify -- --path php a b      (only these lessons from content/php)
//      npm run content:verify -- --path django a b   (only these lessons from content/django)
//      npm run content:verify -- --path aspnet a b     (only these lessons from content/aspnet)
//      npm run content:verify -- --path terminal a b   (only these lessons from content/terminal)
//      npm run content:verify -- --path powershell a b (only these lessons from content/powershell)
//      npm run content:verify -- --path git a b        (only these lessons from content/git)
//      npm run content:verify -- --path docker a b     (only these lessons from content/docker)
//      npm run content:verify -- --path kubernetes a b (only these lessons from content/kubernetes)
//      npm run content:verify -- --path dart a b       (only these lessons from content/dart)
//      npm run content:verify -- --path flutter a b    (only these lessons from content/flutter)
//      npm run content:verify -- --path swift a b      (only these lessons from content/swift)
//      npm run content:verify -- --path swiftui a b    (only these lessons from content/swiftui)
//      npm run content:verify -- --path kotlin a b     (only these lessons from content/kotlin)
//      npm run content:verify -- --path java a b       (only these lessons from content/java)
//      npm run content:verify -- --path csharp a b     (only these lessons from content/csharp)
//      npm run content:verify -- --path go a b         (only these lessons from content/go)
//      npm run content:verify -- --path ruby a b       (only these lessons from content/ruby)
//      npm run content:verify -- --path lua a b        (only these lessons from content/lua)
//      npm run content:verify -- --path postgresql a b (likewise for postgresql, r, excel, power-bi,
//                                                       machine-learning, ai-prompts, ai-engineering, pyspark)
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { RUNNER_SOURCE, type RunResult, type LessonTest } from "../lib/runner/harness.ts";
import { getJavaScriptLab, JS_LAB_SOURCE, type JavaScriptLabRunner } from "../lib/runner/javascriptLab.ts";
import { PY_RUNNER } from "../lib/runner/pyHarness.ts";
import { pyModulesSetup } from "../lib/runner/pyModules.ts";
import { SQL_RUNNER } from "../lib/runner/sqlHarness.ts";
import { REACT_RUNNER } from "../lib/runner/reactHarness.ts";
import { compileReact } from "../lib/runner/compileReact.ts";
import { makeHtmlRunner } from "../lib/runner/htmlHarness.ts";
import { makeTailwindRunner } from "../lib/runner/tailwindHarness.ts";
import { NODE_RUNNER } from "../lib/runner/nodeHarness.ts";
import { NEXT_RUNNER } from "../lib/runner/nextHarness.ts";
import { ANGULAR_RUNNER } from "../lib/runner/angularHarness.ts";
import { VUE_RUNNER } from "../lib/runner/vueHarness.ts";
import { compileVue } from "../lib/runner/compileVue.ts";
import { PHP_RUNNER } from "../lib/runner/phpHarness.ts";
import { DJANGO_RUNNER } from "../lib/runner/djangoHarness.ts";
import { ASPNET_RUNNER } from "../lib/runner/aspnetHarness.ts";
import { TERMINAL_RUNNER } from "../lib/runner/terminalHarness.ts";
import { POWERSHELL_RUNNER } from "../lib/runner/powershellHarness.ts";
import { GIT_RUNNER } from "../lib/runner/gitHarness.ts";
import { DOCKER_RUNNER } from "../lib/runner/dockerHarness.ts";
import { K8S_RUNNER } from "../lib/runner/k8sHarness.ts";
import { DART_RUNNER } from "../lib/runner/dartHarness.ts";
import { FLUTTER_RUNNER } from "../lib/runner/flutterHarness.ts";
import { SWIFT_RUNNER } from "../lib/runner/swiftHarness.ts";
import { SWIFTUI_RUNNER } from "../lib/runner/swiftuiHarness.ts";
import { KOTLIN_RUNNER } from "../lib/runner/kotlinHarness.ts";
import { JAVA_RUNNER } from "../lib/runner/javaHarness.ts";
import { CSHARP_RUNNER } from "../lib/runner/csharpHarness.ts";
import { GO_RUNNER } from "../lib/runner/goHarness.ts";
import { RUBY_RUNNER } from "../lib/runner/rubyHarness.ts";
import { LUA_RUNNER } from "../lib/runner/luaHarness.ts";
import { splitFiles, DEFAULT_FILE } from "../lib/runner/files.ts";
import { compileModules } from "../lib/runner/compileModules.ts";
import { TS_ROOT_LIB, TS_RUNNER, finishTsRun, runtimeTests, type TsCheck } from "../lib/runner/tsHarness.ts";
import { getExtraRunner } from "./runners/extra.ts";
import { checkLevels, loadAllContent, loadContent, parseLesson, type Language, type Lesson } from "./content.ts";

type Runner = (code: string, tests: LessonTest[], setup: string) => RunResult | Promise<RunResult>;

const runJs = new Function(`${RUNNER_SOURCE}; return __runLesson;`)() as Runner;
const runAsyncJs = new Function(`${RUNNER_SOURCE}; return (code, tests) => __runLesson(code, tests, true);`)() as Runner;
const runLab = new Function(`${RUNNER_SOURCE}\n${JS_LAB_SOURCE}; return __cq_lab_run;`)() as JavaScriptLabRunner;
const runJavaScript: Runner = async (code, tests, setup) => {
  const config = getJavaScriptLab(setup);
  if (!config) return runAsyncJs(code, tests, setup);
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as typeof import("jsdom");
  const dom = new JSDOM(`<!doctype html><main id="lab">${config.html ?? ""}</main>`);
  try {
    return await runLab({ code, tests, config, files: config.runtime === "modules" ? compileModules(code, "", "node") : undefined }, dom.window);
  } finally { dom.window.close(); }
};

let sqlRunner: Runner | null = null;
async function getSqlRunner(): Promise<Runner> {
  if (sqlRunner) return sqlRunner;
  const require = createRequire(import.meta.url);
  const initSqlJs = require("sql.js") as (opts?: object) => Promise<unknown>;
  const SQL = await initSqlJs();
  const run = new Function(`${SQL_RUNNER}; return __cq_sql_run;`)() as (sql: unknown, code: string, setup: string, tests: LessonTest[]) => RunResult;
  sqlRunner = (code, tests, setup) => run(SQL, code, setup, tests);
  return sqlRunner;
}

let sharedPyodide: Promise<unknown> | null = null;
function getPyodideInstance(): Promise<unknown> {
  if (!sharedPyodide) {
    const require = createRequire(import.meta.url);
    const { loadPyodide } = require("pyodide") as typeof import("pyodide");
    sharedPyodide = loadPyodide();
  }
  return sharedPyodide;
}

let pyRunner: Runner | null = null;
async function getPyRunner(): Promise<Runner> {
  if (pyRunner) return pyRunner;
  const py = (await getPyodideInstance()) as { runPython: (s: string) => void; globals: { get: (k: string) => unknown } };
  py.runPython(PY_RUNNER);
  py.runPython(pyModulesSetup());
  const run = py.globals.get("__cq_run") as (code: string, tests: string, setup: string) => string;
  pyRunner = (code, tests, setup) => {
    const r = JSON.parse(run(code, JSON.stringify(tests), setup));
    return { ...r, error: r.error ?? undefined };
  };
  return pyRunner;
}

let djangoRunner: Runner | null = null;
async function getDjangoRunner(): Promise<Runner> {
  if (djangoRunner) return djangoRunner;
  const py = (await getPyodideInstance()) as { runPython: (s: string) => void; globals: { get: (k: string) => unknown } };
  py.runPython(DJANGO_RUNNER);
  const run = py.globals.get("__cq_dj_run") as (files: string, source: string, tests: string) => string;
  djangoRunner = (code, tests, setup) => {
    const learner = splitFiles(code, DEFAULT_FILE.django);
    const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
    const r = JSON.parse(run(JSON.stringify([...learner, ...fixtures]), code, JSON.stringify(tests)));
    return { ...r, error: r.error ?? undefined };
  };
  return djangoRunner;
}

// One jsdom page shared by the React and React Native runners (React needs a single set of DOM globals).
let domEnv: { React: unknown; ReactDOM: unknown; createRoot: unknown; document: Document; window: Window } | null = null;
function getDomEnv() {
  if (domEnv) return domEnv;
  const require = createRequire(import.meta.url);
  const { JSDOM } = require("jsdom") as typeof import("jsdom");
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { pretendToBeVisual: true });
  const g = globalThis as Record<string, unknown>;
  // Expose the DOM globals React and learner code expect (window, document, HTMLElement, ...).
  for (const key of Object.getOwnPropertyNames(dom.window)) {
    if (!(key in g)) {
      try {
        g[key] = (dom.window as unknown as Record<string, unknown>)[key];
      } catch {
        /* some window properties can't be read outside a browsing context */
      }
    }
  }
  g.window = dom.window;
  g.document = dom.window.document;
  // React form Actions construct FormData from a DOM form. Node's fetch FormData
  // cannot read jsdom elements; use the implementation belonging to this document.
  g.FormData = dom.window.FormData;
  // react-native-web measures layout with ResizeObserver, which jsdom lacks.
  const ro = class { observe() {} unobserve() {} disconnect() {} };
  g.ResizeObserver ??= ro;
  (dom.window as unknown as Record<string, unknown>).ResizeObserver ??= ro;
  domEnv = {
    React: require("react"),
    ReactDOM: require("react-dom"),
    createRoot: require("react-dom/client").createRoot,
    document: dom.window.document,
    window: dom.window as unknown as Window,
  };
  return domEnv;
}

const reactRunners: Record<string, Runner> = {};
function getReactRunner(native = false): Runner {
  const key = native ? "native" : "web";
  if (reactRunners[key]) return reactRunners[key];
  const require = createRequire(import.meta.url);
  const run = new Function(`${REACT_RUNNER}; return __cq_react_run;`)() as (
    env: object, compiled: string, source: string, tests: LessonTest[], compileError: string | null,
  ) => Promise<RunResult & { unmount: () => void }>;
  const base = getDomEnv();
  const env = { ...base, modules: native ? { "react-native": require("react-native-web") } : {} };
  return (reactRunners[key] = async (code, tests) => {
    const c = compileReact(code);
    const r = await run(env, c.code, code, tests, c.error);
    r.unmount(); // stop timers and effects left running by the last test
    return { logs: r.logs, error: r.error, results: r.results };
  });
}

let htmlRunner: Runner | null = null;
function getHtmlRunner(): Runner {
  if (htmlRunner) return htmlRunner;
  const { window } = getDomEnv();
  const parser = new (window as unknown as { DOMParser: typeof DOMParser }).DOMParser();
  htmlRunner = makeHtmlRunner((src) => parser.parseFromString(src, "text/html"));
  return htmlRunner;
}

let tailwindRunner: Runner | null = null;
function getTailwindRunner(): Runner {
  if (tailwindRunner) return tailwindRunner;
  const { window } = getDomEnv();
  const parser = new (window as unknown as { DOMParser: typeof DOMParser }).DOMParser();
  tailwindRunner = makeTailwindRunner((src) => parser.parseFromString(src, "text/html"));
  return tailwindRunner;
}

let tsRunner: Runner | null = null;
function getTsRunner(): Runner {
  if (tsRunner) return tsRunner;
  const require = createRequire(import.meta.url);
  const ts = require("typescript");
  const { env: makeEnv, check, refs } = new Function(`${TS_RUNNER}; return { env: __cq_ts_env, check: __cq_ts_check, refs: __cq_ts_lib_refs };`)() as {
    env: (ts: unknown, libs: Record<string, string>) => unknown;
    check: (env: unknown, source: string, tests: LessonTest[]) => TsCheck;
    refs: (text: string) => string[];
  };
  // Same lib files the browser downloads, read from the installed typescript package.
  const libDir = dirname(require.resolve("typescript/lib/" + TS_ROOT_LIB));
  const libs: Record<string, string> = {};
  const load = (name: string) => {
    if (name in libs) return;
    libs[name] = readFileSync(join(libDir, name), "utf8");
    refs(libs[name]).forEach(load);
  };
  load(TS_ROOT_LIB);
  const env = makeEnv(ts, libs);
  tsRunner = (code, tests) => {
    const c = check(env, code, tests);
    const runtime = c.js === null ? null : runJs(c.js, runtimeTests(tests), "");
    return finishTsRun(code, tests, c, runtime as RunResult | null);
  };
  return tsRunner;
}

let nodeRunner: Runner | null = null;
function getNodeRunner(): Runner {
  if (nodeRunner) return nodeRunner;
  const run = new Function(`${NODE_RUNNER}; return __cq_node_run;`)() as (
    env: object, files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult>;
  const env = {
    macrotask: (fn: () => void) => setImmediate(fn),
    onRejection: (handler: (reason: unknown) => void) => {
      const h = (reason: unknown) => handler(reason);
      process.on("unhandledRejection", h);
      return () => process.off("unhandledRejection", h);
    },
  };
  return (nodeRunner = (code, tests, setup) => run(env, compileModules(code, setup, "node"), code, tests));
}

let nextRunner: Runner | null = null;
function getNextRunner(): Runner {
  if (nextRunner) return nextRunner;
  const run = new Function(`${NEXT_RUNNER}; return __cq_next_run;`)() as (
    env: object, files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult & { unmount: () => void }>;
  const env = getDomEnv();
  const g = globalThis as Record<string, unknown>;
  return (nextRunner = async (code, tests, setup) => {
    // React builds FormData from a <form> element, so it needs jsdom's FormData, not Node's.
    const nodeFormData = g.FormData;
    g.FormData = (env.window as unknown as { FormData: unknown }).FormData;
    try {
      const r = await run(env, compileModules(code, setup, "nextjs"), code, tests);
      r.unmount();
      return { logs: r.logs, error: r.error, results: r.results };
    } finally {
      g.FormData = nodeFormData;
    }
  });
}

let angularRunner: Runner | null = null;
function getAngularRunner(): Runner {
  if (angularRunner) return angularRunner;
  const require = createRequire(import.meta.url);
  const ts = require("typescript");
  const run = new Function(`${ANGULAR_RUNNER}; return __cq_angular_run;`)() as (
    env: object, files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult & { unmount: () => void }>;
  const { document, window } = getDomEnv();
  const env = { ts, document, window };
  return (angularRunner = async (code, tests, setup) => {
    const learner = splitFiles(code, DEFAULT_FILE.angular).map((f) => ({ ...f, learner: true }));
    const fixtures = setup.trim() ? splitFiles(setup, "data.txt").map((f) => ({ ...f, learner: false })) : [];
    const r = await run(env, [...learner, ...fixtures], code, tests);
    r.unmount();
    return { logs: r.logs, error: r.error, results: r.results };
  });
}

let vueRunner: Runner | null = null;
function getVueRunner(): Runner {
  if (vueRunner) return vueRunner;
  const run = new Function(`${VUE_RUNNER}; return __cq_vue_run;`)() as (
    env: object, files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult & { unmount: () => void }>;
  const { document, window } = getDomEnv();
  const env = { document, window };
  return (vueRunner = async (code, tests, setup) => {
    const r = await run(env, compileVue(code, setup), code, tests);
    r.unmount();
    return { logs: r.logs, error: r.error, results: r.results };
  });
}

let phpRunner: Runner | null = null;
function getPhpRunner(): Runner {
  if (phpRunner) return phpRunner;
  const run = new Function(`${PHP_RUNNER}; return __cq_php_run;`)() as (
    files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult>;
  return (phpRunner = (code, tests, setup) => {
    const learner = splitFiles(code, DEFAULT_FILE.php);
    const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
    return run([...learner, ...fixtures], code, tests);
  });
}

let aspnetRunner: Runner | null = null;
function getAspnetRunner(): Runner {
  if (aspnetRunner) return aspnetRunner;
  const run = new Function(`${ASPNET_RUNNER}; return __cq_aspnet_run;`)() as (
    files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult>;
  return (aspnetRunner = (code, tests, setup) => {
    const learner = splitFiles(code, DEFAULT_FILE.aspnet);
    const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
    return run([...learner, ...fixtures], code, tests);
  });
}

function makeSandboxRunner(runnerSource: string, fnName: string, defKey: string, defaultSetup = "data.txt"): () => Runner {
  let cached: Runner | null = null;
  return () => {
    if (cached) return cached;
    const run = new Function(`${runnerSource}; return ${fnName};`)() as (
      files: unknown[], source: string, tests: LessonTest[],
    ) => Promise<RunResult>;
    return (cached = (code, tests, setup) => {
      const learner = splitFiles(code, DEFAULT_FILE[defKey]);
      const fixtures = setup.trim() ? splitFiles(setup, defaultSetup) : [];
      return run([...learner, ...fixtures], code, tests);
    });
  };
}

const getTerminalRunner = makeSandboxRunner(TERMINAL_RUNNER, "__cq_terminal_run", "terminal");
const getPowershellRunner = makeSandboxRunner(POWERSHELL_RUNNER, "__cq_ps_run", "powershell");
const getGitRunner = makeSandboxRunner(GIT_RUNNER, "__cq_git_run", "git", ".cq-setup.sh");
const getDockerRunner = makeSandboxRunner(DOCKER_RUNNER, "__cq_docker_run", "docker", ".cq-setup.sh");
const getK8sRunner = makeSandboxRunner(K8S_RUNNER, "__cq_k8s_run", "kubernetes", ".cq-setup.sh");
const getDartRunner = makeSandboxRunner(DART_RUNNER, "__cq_dart_run", "dart", "lib/data.dart");
const getSwiftRunner = makeSandboxRunner(SWIFT_RUNNER, "__cq_swift_run", "swift", "Models.swift");
const getKotlinRunner = makeSandboxRunner(KOTLIN_RUNNER, "__cq_kotlin_run", "kotlin", "Models.kt");
const getJavaRunner = makeSandboxRunner(JAVA_RUNNER, "__cq_java_run", "java", "Models.java");
const getCsharpRunner = makeSandboxRunner(CSHARP_RUNNER, "__cq_csharp_run", "csharp", "Models.cs");
const getGoRunner = makeSandboxRunner(GO_RUNNER, "__cq_go_run", "go", "models.go");
const getRubyRunner = makeSandboxRunner(RUBY_RUNNER, "__cq_ruby_run", "ruby", "models.rb");
const getLuaRunner = makeSandboxRunner(LUA_RUNNER, "__cq_lua_run", "lua", "models.lua");

let flutterRunner: Runner | null = null;
function getFlutterRunner(): Runner {
  if (flutterRunner) return flutterRunner;
  const run = new Function(`${FLUTTER_RUNNER}; return __cq_flutter_run;`)() as (
    env: object, files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult & { unmount: () => void }>;
  const { document, window } = getDomEnv();
  const env = { document, window };
  return (flutterRunner = async (code, tests, setup) => {
    const learner = splitFiles(code, DEFAULT_FILE.flutter);
    const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
    const r = await run(env, [...learner, ...fixtures], code, tests);
    r.unmount();
    return { logs: r.logs, error: r.error, results: r.results };
  });
}

let swiftuiRunner: Runner | null = null;
function getSwiftuiRunner(): Runner {
  if (swiftuiRunner) return swiftuiRunner;
  const run = new Function(`${SWIFTUI_RUNNER}; return __cq_swiftui_run;`)() as (
    env: object, files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult & { unmount: () => void }>;
  const { document, window } = getDomEnv();
  const env = { document, window };
  return (swiftuiRunner = async (code, tests, setup) => {
    const learner = splitFiles(code, DEFAULT_FILE.swiftui);
    const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
    const r = await run(env, [...learner, ...fixtures], code, tests);
    r.unmount();
    return { logs: r.logs, error: r.error, results: r.results };
  });
}

// ---- pick lessons ----
const args = process.argv.slice(2);
let dir = "";
const hasPath = args[0] === "--path";
if (hasPath) {
  dir = args[1] === "javascript" ? "" : (args[1] ?? "");
  args.splice(0, 2);
}

type Item = { lesson: Lesson; language: Language };
let items: Item[];
if (args.length) {
  // Read the journey's language straight from its course.json (lesson files may still be in progress).
  const courseJson = JSON.parse(readFileSync(new URL(`../content/${dir ? dir + "/" : ""}course.json`, import.meta.url), "utf8"));
  const language: Language = courseJson.language ?? "javascript";
  items = args.map((slug) => ({ lesson: parseLesson(slug, 0, dir), language }));
} else {
  items = (hasPath ? [loadContent(dir)] : loadAllContent()).flatMap((c) =>
    c.courses.flatMap((course) =>
      course.chapters.flatMap((ch) => ch.lessons.map((lesson) => ({ lesson, language: course.language }))),
    ),
  );
}

// ---- run ----
let failures = 0;
if (!args.length) {
  // Whole-catalog run: also check the level structure (four levels, each ending in a final project).
  for (const problem of (hasPath ? [loadContent(dir)] : loadAllContent()).flatMap(checkLevels)) {
    failures++;
    console.error(`✗ ${problem}`);
  }
}
for (const { lesson: l, language } of items) {
  const run =
    (await getExtraRunner(language)) ??
    (language === "python" ? await getPyRunner() : language === "django" ? await getDjangoRunner() : language === "sql" ? await getSqlRunner() : language === "react" ? getReactRunner() : language === "react-native" ? getReactRunner(true) : language === "typescript" ? getTsRunner() : language === "html" ? getHtmlRunner() : language === "tailwind" ? getTailwindRunner() : language === "node" ? getNodeRunner() : language === "php" ? getPhpRunner() : language === "aspnet" ? getAspnetRunner() : language === "terminal" ? getTerminalRunner() : language === "powershell" ? getPowershellRunner() : language === "git" ? getGitRunner() : language === "docker" ? getDockerRunner() : language === "kubernetes" ? getK8sRunner() : language === "dart" ? getDartRunner() : language === "flutter" ? getFlutterRunner() : language === "swift" ? getSwiftRunner() : language === "swiftui" ? getSwiftuiRunner() : language === "kotlin" ? getKotlinRunner() : language === "java" ? getJavaRunner() : language === "csharp" ? getCsharpRunner() : language === "go" ? getGoRunner() : language === "ruby" ? getRubyRunner() : language === "lua" ? getLuaRunner() : language === "nextjs" ? getNextRunner() : language === "angular" ? getAngularRunner() : language === "vue" ? getVueRunner() : runJavaScript);
  const sol = await run(l.solution, l.tests, l.setup);
  const failed = sol.results.filter((r) => !r.passed);
  if (sol.error || failed.length) {
    failures++;
    console.error(`✗ ${l.slug}: solution fails`, sol.error ?? "", failed.map((f) => f.name), "\n  output:", sol.logs);
  }
  const start = await run(l.starter, l.tests, l.setup);
  if (!start.error && start.results.length > 0 && start.results.every((r) => r.passed)) {
    failures++;
    console.error(`✗ ${l.slug}: starter code already passes every test`);
  }
}

if (failures) {
  console.error(`\n${failures} problem(s) found`);
  process.exit(1);
}
console.log(`✓ ${items.length} lesson(s) verified`);

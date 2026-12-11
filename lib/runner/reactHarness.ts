/**
 * Plain-JS source defining the React lesson runner. It runs inside the sandboxed preview
 * iframe (lib/runner/reactSandbox.ts) and in the content checker on jsdom
 * (scripts/verify-content.ts), so lessons are graded the same way everywhere.
 * Kept as a string so it ships verbatim into the iframe. No backticks or dollar-brace.
 *
 *   __cq_react_run(env, compiled, source, tests, compileError) -> Promise<{ logs, error, results, App, mount, unmount }>
 *
 * env: { React, ReactDOM, createRoot, document, window, modules? }. `modules` adds importable
 * packages (React Native lessons map "react-native" to react-native-web). `compiled` is the learner's
 * code after the JSX + import transform (sucrase), `source` the original for code tests.
 * The learner's component named App (or the default export) is rendered into #root.
 *
 * Test types:
 *   expr     — async JS expression evaluated inside the learner's code (so it can use their
 *              components by name) after a fresh render of App; must be truthy. Helpers:
 *              root, $(sel), $$(sel), text(sel?), click(sel|el), type(sel|el, value),
 *              submit(sel?) -> event, render(Component, props?), wait(ms), logs(),
 *              tid(id) -> selector for a testID, press(sel|el) (= click), css(sel|el) -> computed style
 *   output   — console output of the first run + first render equals the value
 *   includes — that console output contains the value
 *   code     — /regex/flags must match the source
 *   nocode   — /regex/flags must NOT match the source
 */
export const REACT_RUNNER = String.raw`
function __cq_react_fmt(v, depth) {
  depth = depth || 0;
  if (typeof v === "string") return depth ? "'" + v + "'" : v;
  if (v === null) return "null";
  if (v === undefined) return "undefined";
  if (typeof v === "function") return "[Function: " + (v.name || "anonymous") + "]";
  if (v && v.$$typeof) return "[React element]";
  if (v instanceof Error) return v.name + ": " + v.message;
  if (Array.isArray(v)) {
    if (depth > 2) return "[Array]";
    return v.length ? "[ " + v.map(function (x) { return __cq_react_fmt(x, depth + 1); }).join(", ") + " ]" : "[]";
  }
  if (typeof v === "object") {
    if (depth > 2) return "[Object]";
    if (v.nodeType) return "[" + (v.nodeName || "Node") + "]";
    var keys = Object.keys(v);
    return keys.length
      ? "{ " + keys.map(function (k) { return k + ": " + __cq_react_fmt(v[k], depth + 1); }).join(", ") + " }"
      : "{}";
  }
  return String(v);
}

/** console.log-style formatting, including the %s placeholders React's warnings use. */
function __cq_react_line(args) {
  args = Array.prototype.slice.call(args);
  var out = [];
  if (typeof args[0] === "string" && /%[sdifoOc]/.test(args[0])) {
    var fmt = args.shift();
    fmt = fmt.replace(/%([sdifoOc%])/g, function (m, k) {
      if (k === "%") return "%";
      if (!args.length) return m;
      var a = args.shift();
      if (k === "c") return "";
      if (k === "d" || k === "i") return String(parseInt(a, 10));
      if (k === "f") return String(Number(a));
      return __cq_react_fmt(a, k === "s" ? 0 : 1);
    });
    out.push(fmt);
  }
  return out.concat(args.map(function (a) { return __cq_react_fmt(a, 0); })).join(" ").replace(/\s+$/, "");
}

function __cq_react_regex(s) {
  var m = /^\/(.*)\/([a-z]*)$/.exec(s);
  return m ? new RegExp(m[1], m[2]) : new RegExp(s);
}

function __cq_react_errmsg(e) {
  return (e && e.name ? e.name + ": " : "Error: ") + (e && e.message ? e.message : String(e));
}

function __cq_react_run(env, compiled, source, tests, compileError) {
  var React = env.React, ReactDOM = env.ReactDOM, createRoot = env.createRoot;
  var doc = env.document, win = env.window;

  // ---- console capture ----
  var logs = [];
  var sink = logs;
  var methods = ["log", "info", "warn", "error", "debug"];
  var saved = {};
  methods.forEach(function (m) {
    saved[m] = console[m];
    console[m] = function () { sink.push(__cq_react_line(arguments)); };
  });
  function restore() { methods.forEach(function (m) { console[m] = saved[m]; }); }

  // ---- rendering helpers ----
  var container = doc.getElementById("root");
  var root = null;
  var renderErrors = [];
  function tick(ms) { return new Promise(function (r) { win.setTimeout(r, ms || 0); }); }
  function settle() { return tick(0).then(function () { return tick(0); }).then(function () { return tick(10); }); }
  function unmount() {
    if (root) {
      var r = root;
      root = null;
      try { ReactDOM.flushSync(function () { r.unmount(); }); } catch (e) {}
    }
    // A brand-new #root element each time, so React never sees a reused container.
    var fresh = doc.createElement("div");
    fresh.id = "root";
    container.parentNode.replaceChild(fresh, container);
    container = fresh;
    helpers.root = fresh;
  }
  function mount(Comp, props) {
    unmount();
    renderErrors = [];
    root = createRoot(container, {
      onUncaughtError: function (err) { renderErrors.push(err); },
      // A boundary already recovered from this error. Keep it visible in the
      // console without turning a successful fallback render into a failed run.
      onCaughtError: function (err) { sink.push("Boundary caught: " + __cq_react_errmsg(err)); },
      onRecoverableError: function () {},
    });
    var r = root;
    try { ReactDOM.flushSync(function () { r.render(React.createElement(Comp, props || null)); }); }
    catch (e) { renderErrors.push(e); }
    return settle().then(function () {
      if (renderErrors.length) throw renderErrors[0];
    });
  }

  // Queries search the app first, then anything React rendered outside it in a portal
  // (e.g. a React Native Modal). text() with no selector covers only the app.
  function portals() {
    return Array.prototype.filter.call(doc.body.children, function (el) { return el !== container && el.tagName !== "SCRIPT"; });
  }
  function queryAll(sel) {
    var out = Array.prototype.slice.call(container.querySelectorAll(sel));
    portals().forEach(function (p) {
      if (p.matches(sel)) out.push(p);
      out = out.concat(Array.prototype.slice.call(p.querySelectorAll(sel)));
    });
    return out;
  }
  function query(sel) { return container.querySelector(sel) || queryAll(sel)[0] || null; }
  function find(target) {
    if (target && target.nodeType) return target;
    var el = query(target);
    if (!el) throw new Error("Couldn't find an element matching " + JSON.stringify(target));
    return el;
  }
  function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  var helpers = {
    root: container,
    $: function (sel) { return query(sel); },
    $$: function (sel) { return queryAll(sel); },
    text: function (target) {
      if (target === undefined) return norm(container.textContent);
      var el = target && target.nodeType ? target : query(target);
      return el ? norm(el.textContent) : "";
    },
    click: function (target) {
      var el = find(target);
      el.dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      return settle();
    },
    type: function (target, value) {
      var el = find(target);
      var proto = Object.getPrototypeOf(el);
      var desc = Object.getOwnPropertyDescriptor(proto, "value");
      if (desc && desc.set) desc.set.call(el, String(value)); else el.value = String(value);
      el.dispatchEvent(new win.Event("input", { bubbles: true }));
      el.dispatchEvent(new win.Event("change", { bubbles: true }));
      return settle();
    },
    submit: function (target) {
      var el = find(target || "form");
      var ev = new win.Event("submit", { bubbles: true, cancelable: true });
      el.dispatchEvent(ev);
      return settle().then(function () { return ev; });
    },
    render: function (Comp, props) { return mount(Comp, props); },
    wait: function (ms) { return tick(ms); },
    logs: function () { return sink.slice(); },
    tid: function (id) { return "[data-testid=" + JSON.stringify(String(id)) + "]"; },
    css: function (target) { return win.getComputedStyle(find(target)); },
  };
  helpers.press = helpers.click;
  var helperNames = Object.keys(helpers);

  function finish(error, results, App) {
    restore();
    return { logs: logs, error: error || undefined, results: results, App: App, mount: mount, unmount: unmount };
  }

  var exprTests = tests.filter(function (t) { return t.type === "expr"; });

  // ---- run the learner's module ----
  var error = compileError || null;
  var mod = null;
  if (!error) {
    var exportsObj = {};
    var moduleObj = { exports: exportsObj };
    var modules = { "react": React, "react-dom": ReactDOM, "react-dom/client": { createRoot: createRoot } };
    var extra = env.modules || {};
    Object.keys(extra).forEach(function (k) { modules[k] = extra[k]; });
    var req = function (name) {
      if (modules.hasOwnProperty(name)) return modules[name];
      throw new Error("Can't import " + JSON.stringify(name) + " here. Available: " + Object.keys(modules).filter(function (k) { return k.indexOf("/") < 0; }).join(", ") + ".");
    };
    var checks = exprTests.map(function (t) {
      return "async function () { var " + helperNames.map(function (n) { return n + " = __h." + n; }).join(", ") + "; return (" + t.value + "); }";
    });
    var body = compiled +
      "\n;return { checks: [" + checks.join(",\n") + "], find: function (n) { try { return eval(n); } catch (e) { return undefined; } } };";
    var factory = null;
    try {
      factory = new Function("React", "require", "exports", "module", "__h", body);
    } catch (e) {
      // The learner's code compiled, so a failure here is a broken lesson test.
      return Promise.resolve(finish("Lesson test is broken: " + __cq_react_errmsg(e), tests.map(function (t) { return { name: t.name, passed: false }; })));
    }
    try {
      mod = factory(React, req, exportsObj, moduleObj, helpers);
      mod.App = moduleObj.exports.default || exportsObj.default || exportsObj.App || mod.find("App");
      if (mod.App !== undefined && typeof mod.App !== "function") mod.App = undefined;
    } catch (e) {
      error = __cq_react_errmsg(e);
    }
  }
  var App = mod ? mod.App : undefined;

  // ---- first render (shown in the console) ----
  var first = (!error && App) ? mount(App).catch(function (e) { error = __cq_react_errmsg(e); }) : Promise.resolve();

  return first.then(function () {
    var out = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var exprIndex = 0;
    var results = [];

    function next(i) {
      if (i >= tests.length) return Promise.resolve();
      var t = tests[i];
      if (t.type === "code") { results.push({ name: t.name, passed: __cq_react_regex(t.value).test(source) }); return next(i + 1); }
      if (t.type === "nocode") { results.push({ name: t.name, passed: !__cq_react_regex(t.value).test(source) }); return next(i + 1); }
      if (t.type === "expr") exprIndex++;
      if (error) { results.push({ name: t.name, passed: false, message: "Your code raised an error" }); return next(i + 1); }
      if (t.type === "expr") {
        var check = mod.checks[exprIndex - 1];
        sink = [];
        var start = App ? mount(App) : Promise.resolve();
        return start.then(function () { return check(); }).then(function (v) {
          results.push({ name: t.name, passed: !!v });
        }, function (e) {
          results.push({ name: t.name, passed: false, message: __cq_react_errmsg(e) });
        }).then(function () { sink = logs; return next(i + 1); });
      }
      var expected = String(t.value).replace(/\\n/g, "\n").trim();
      if (t.type === "output") {
        results.push({ name: t.name, passed: out === expected, message: out === expected ? undefined : "Expected output:\n" + expected });
      } else if (t.type === "includes") {
        results.push({ name: t.name, passed: out.indexOf(expected) !== -1 });
      } else {
        results.push({ name: t.name, passed: false, message: "Unknown test type" });
      }
      return next(i + 1);
    }

    return next(0).then(function () {
      if (!App && !error) logs.push("(Nothing to preview yet: define a component called App.)");
      return finish(error, results, App);
    });
  });
}
`;

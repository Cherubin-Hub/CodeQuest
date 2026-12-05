/**
 * Plain-JS source of the Next.js lesson runner: a small App Router simulation on top of React 19.
 * It runs inside the sandboxed preview iframe (lib/runner/reactSandbox.ts, "next" mode) and in the
 * content checker on jsdom, so lessons are graded the same way everywhere.
 * Kept as a string so it ships verbatim into the iframe. No backticks or dollar-brace inside.
 *
 *   __cq_next_run(env, files, source, tests) -> Promise<{ logs, error, results, start, unmount }>
 *
 * env:   { React, ReactDOM, createRoot, document, window, chrome? }  (chrome: the fake browser bar)
 * files: [{ name, content, compiled?, error?, learner }] from compileModules(..., "nextjs")
 *
 * What it simulates (enough to learn the App Router honestly):
 *  - routing from app/**: page, layout, loading, error, not-found, route (handlers);
 *    [param], [...slug], [[...slug]], (groups); _private folders are ignored
 *  - Server Components (async allowed) are rendered first; "use client" files render in React.
 *    Hooks or event handlers in a Server Component, functions passed to Client Components and
 *    async Client Components raise the same kind of errors Next.js does.
 *  - params / searchParams props are Promises (await them), metadata + generateMetadata,
 *    next/link, next/navigation (useRouter, usePathname, useSearchParams, useParams, redirect,
 *    notFound), next/image, next/headers (cookies, headers), next/cache (revalidatePath),
 *    next/server (NextResponse), next/font/google, next/dynamic
 *  - Server Actions ("use server" files or inline), including <form action={fn}>
 *  - route handlers reached with fetch("/api/..."), proxy.js (redirect / rewrite / next)
 *  - console output from server code is prefixed with [server]
 *
 * Test types: expr (async; each starts from a fresh app at the first route), output / includes
 * (console output after the first render), code, nocode.
 * Helpers: $visit(path), $path(), $url(), $(sel), $$(sel), $text(sel?), $click(sel|el),
 * $type(sel|el, value), $submit(sel?), $wait(ms), $logs(), $fetch(path, init) -> { status, headers,
 * text, json }, $meta() -> { title, description }, $cookie(name), $isClient(file), $html(),
 * $exports(file)
 */
export const NEXT_RUNNER = String.raw`
function __cq_next_run(env, inputFiles, source, tests) {
  var React = env.React, ReactDOM = env.ReactDOM, createRoot = env.createRoot;
  var doc = env.document, win = env.window;
  var chrome = env.chrome || null;
  var ORIGIN = "http://localhost:3000";

  // ---------- console ----------
  var logs = [];
  var serverDepth = 0;
  function fmt(v, depth) {
    depth = depth || 0;
    if (typeof v === "string") return depth ? "'" + v + "'" : v;
    if (v === null) return "null";
    if (v === undefined) return "undefined";
    if (typeof v === "function") return "[Function: " + (v.name || "anonymous") + "]";
    if (v && v.$$typeof) return "[React element]";
    if (v instanceof Error) return v.name + ": " + v.message;
    if (Array.isArray(v)) {
      if (depth > 2) return "[Array]";
      return v.length ? "[ " + v.map(function (x) { return fmt(x, depth + 1); }).join(", ") + " ]" : "[]";
    }
    if (typeof v === "object") {
      if (depth > 2) return "[Object]";
      if (v.nodeType) return "[" + (v.nodeName || "Node") + "]";
      var keys = Object.keys(v);
      return keys.length ? "{ " + keys.map(function (k) { return k + ": " + fmt(v[k], depth + 1); }).join(", ") + " }" : "{}";
    }
    return String(v);
  }
  function lineOf(args) {
    args = Array.prototype.slice.call(args);
    if (typeof args[0] === "string" && /%[sdifoOc]/.test(args[0])) {
      var f = args.shift().replace(/%([sdifoOc%])/g, function (m, k) {
        if (k === "%") return "%";
        if (!args.length) return m;
        var a = args.shift();
        if (k === "c") return "";
        return fmt(a, k === "s" ? 0 : 1);
      });
      args.unshift(f);
    }
    return args.map(function (a, i) { return i === 0 && typeof a === "string" ? a : fmt(a, 0); }).join(" ").replace(/\s+$/, "");
  }
  var sink = logs;
  var quietHooks = 0;
  var methods = ["log", "info", "warn", "error", "debug"];
  var saved = {};
  methods.forEach(function (m) {
    saved[m] = console[m];
    console[m] = function () {
      var l = lineOf(arguments);
      if (quietHooks && /Invalid hook call|rendered more hooks|cannot be a child of|async\/await is not yet supported/i.test(l)) return;
      if (/^Warning: (ReactDOM|An update)|not wrapped in act/.test(l)) return;
      sink.push((serverDepth > 0 ? "[server] " : "") + l);
    };
  });
  function restoreConsole() { methods.forEach(function (m) { console[m] = saved[m]; }); }
  function server(fn) {
    serverDepth++;
    var r;
    try { r = fn(); } catch (e) { serverDepth--; throw e; }
    if (r && typeof r.then === "function") return r.then(function (v) { serverDepth--; return v; }, function (e) { serverDepth--; throw e; });
    serverDepth--;
    return r;
  }

  // ---------- helpers ----------
  function errmsg(e) { return (e && e.name ? e.name + ": " : "Error: ") + (e && e.message ? e.message : String(e)); }
  function tick(ms) { return new Promise(function (r) { win.setTimeout(r, ms || 0); }); }
  function settle() { return tick(0).then(function () { return tick(0); }).then(function () { return tick(10); }); }
  // Already-resolved promises that React's use() can read without suspending.
  function done(v) { var p = Promise.resolve(v); p.status = "fulfilled"; p.value = v; return p; }
  function NavSignal(kind, url) { this.__cqNav = kind; this.url = url; this.digest = kind === "redirect" ? "NEXT_REDIRECT;replace;" + url : "NEXT_NOT_FOUND"; this.message = kind === "redirect" ? "NEXT_REDIRECT" : "NEXT_NOT_FOUND"; }
  var DIRECTIVE = /^\s*(?:(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)\s*)*['"]use (client|server)['"]/;
  function directiveOf(text) { var m = DIRECTIVE.exec(text || ""); return m ? m[1] : null; }

  // ---------- files ----------
  var files = {};
  inputFiles.forEach(function (f) { files[f.name.replace(/^\.?\//, "")] = f; });
  function normalize(p) {
    var out = [];
    p.split("/").forEach(function (s) { if (!s || s === ".") return; if (s === "..") out.pop(); else out.push(s); });
    return out.join("/");
  }
  function dirname(p) { var i = p.lastIndexOf("/"); return i === -1 ? "" : p.slice(0, i); }
  var EXTS = ["", ".js", ".jsx", ".ts", ".tsx", ".json", "/index.js", "/index.jsx", "/index.ts", "/index.tsx"];
  function resolveFile(from, req) {
    var base;
    if (req.indexOf("@/") === 0) base = normalize(req.slice(2));
    else if (/^\.{1,2}\//.test(req)) base = normalize(dirname(from) + "/" + req);
    else if (req.charAt(0) === "/") base = normalize(req);
    else return null;
    for (var i = 0; i < EXTS.length; i++) if (files[base + EXTS[i]]) return base + EXTS[i];
    return null;
  }

  // ---------- state shared by the simulated app ----------
  var cookieJar = {};
  var revalidated = false;
  var nav = { pathname: "/", search: "", params: {} };
  var historyStack = [];
  var CLIENT = new WeakSet();
  var ACTIONS = new WeakSet();
  var cssTags = [];
  var envVars = { NODE_ENV: "development" };
  ["/.env", ".env", ".env.local"].forEach(function (n) {
    var f = files[n.replace(/^\//, "")];
    if (!f) return;
    f.content.split("\n").forEach(function (l) {
      var m = /^\s*([A-Za-z_][\w]*)\s*=\s*(.*)$/.exec(l);
      if (m && !/^\s*#/.test(l)) envVars[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, "$2");
    });
  });
  var processObj = { env: envVars, cwd: function () { return "/app"; }, platform: "linux" };

  function injectCss(name, text) {
    var s = doc.createElement("style");
    s.setAttribute("data-cq-css", name);
    s.textContent = text;
    doc.head.appendChild(s);
    cssTags.push(s);
  }
  function clearCss() { cssTags.forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); }); cssTags = []; }

  // ---------- next/* modules ----------
  var serverSync = 0;
  function ensureClientOnly(name) {
    if (serverSync > 0) throw new Error(name + " only works in Client Components. Add \"use client\" at the top of the file to use it.");
  }
  var routerApi = {
    push: function (href) { return navigate(String(href), false); },
    replace: function (href) { return navigate(String(href), true); },
    back: function () { if (historyStack.length > 1) { historyStack.pop(); var prev = historyStack[historyStack.length - 1]; return go(prev, true, true); } },
    forward: function () {},
    refresh: function () { return renderCurrent(); },
    prefetch: function () {},
  };
  function hrefOf(h) {
    if (typeof h === "string") return h;
    if (h && typeof h === "object") {
      var q = h.query ? "?" + new URLSearchParams(h.query).toString() : "";
      return (h.pathname || nav.pathname) + q + (h.hash ? "#" + h.hash : "");
    }
    return String(h);
  }
  function Link(props) {
    var href = hrefOf(props.href);
    var rest = {};
    Object.keys(props).forEach(function (k) { if (["href", "replace", "scroll", "prefetch", "shallow", "passHref", "legacyBehavior"].indexOf(k) === -1) rest[k] = props[k]; });
    rest.href = href;
    rest.onClick = function (e) {
      if (props.onClick) props.onClick(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || props.target === "_blank") return;
      if (/^[a-z]+:/i.test(href) && href.indexOf(ORIGIN) !== 0) return;
      e.preventDefault();
      navigate(href, !!props.replace);
    };
    return makeEl("a", rest, props.children);
  }
  CLIENT.add(Link);
  function NextImage(props) {
    var src = props.src && typeof props.src === "object" ? props.src.src : props.src;
    if (props.alt === undefined) console.error('Image with src "' + src + '" is missing required "alt" property.');
    if (!props.fill && (props.width === undefined || props.height === undefined) && !(props.src && typeof props.src === "object")) {
      throw new Error('Image with src "' + src + '" is missing required "width" property. Give next/image a width and height, or use fill.');
    }
    var p = {};
    Object.keys(props).forEach(function (k) { if (["fill", "priority", "preload", "quality", "placeholder", "blurDataURL", "loader", "unoptimized"].indexOf(k) === -1) p[k] = props[k]; });
    p.src = src;
    p.loading = props.priority || props.preload ? "eager" : "lazy";
    if (props.fill) p.style = Object.assign({ position: "absolute", inset: 0, width: "100%", height: "100%" }, props.style || {});
    return React.createElement("img", p);
  }
  function cookieStore() {
    return {
      get: function (n) { return n in cookieJar ? { name: n, value: cookieJar[n] } : undefined; },
      getAll: function () { return Object.keys(cookieJar).map(function (n) { return { name: n, value: cookieJar[n] }; }); },
      has: function (n) { return n in cookieJar; },
      set: function (n, v) { if (typeof n === "object") { v = n.value; n = n.name; } cookieJar[n] = String(v); revalidated = true; },
      delete: function (n) { delete cookieJar[n]; revalidated = true; },
      toString: function () { return Object.keys(cookieJar).map(function (n) { return n + "=" + cookieJar[n]; }).join("; "); },
    };
  }
  function NextResponse(body, init) { var r = new Response(body, init); return r; }
  NextResponse.json = function (data, init) {
    init = init || {};
    var h = new Headers(init.headers || {});
    if (!h.has("content-type")) h.set("content-type", "application/json");
    return new Response(JSON.stringify(data), { status: init.status || 200, statusText: init.statusText, headers: h });
  };
  NextResponse.redirect = function (url, status) {
    var u = typeof url === "string" ? new URL(url, ORIGIN) : url;
    return new Response(null, { status: typeof status === "number" ? status : 307, headers: { location: u.toString() } });
  };
  NextResponse.next = function () { return new Response(null, { headers: { "x-cq-next": "1" } }); };
  NextResponse.rewrite = function (url) { var u = typeof url === "string" ? new URL(url, ORIGIN) : url; return new Response(null, { headers: { "x-cq-rewrite": u.toString() } }); };
  function fontFactory(name) {
    return function (opts) {
      var family = name.replace(/_/g, " ");
      var cls = "cq-font-" + name.toLowerCase();
      if (!doc.querySelector('style[data-cq-css="' + cls + '"]')) injectCss(cls, "." + cls + " { font-family: '" + family + "', system-ui, sans-serif; }");
      return { className: cls, style: { fontFamily: "'" + family + "', system-ui, sans-serif" }, variable: (opts && opts.variable) || "--font-" + name.toLowerCase() };
    };
  }
  function dynamicFn(loader, opts) {
    var Lazy = React.lazy(function () {
      return Promise.resolve(loader()).then(function (m) { return m && m.default ? m : { default: m }; });
    });
    function Dynamic(props) {
      var fallback = opts && opts.loading ? React.createElement(opts.loading) : null;
      return React.createElement(React.Suspense, { fallback: fallback }, React.createElement(Lazy, props));
    }
    CLIENT.add(Dynamic);
    return Dynamic;
  }
  var packages = {
    react: React,
    "react-dom": ReactDOM,
    "next/link": { __esModule: true, default: Link },
    "next/image": { __esModule: true, default: NextImage },
    "next/navigation": {
      useRouter: function () { ensureClientOnly("useRouter"); return routerApi; },
      usePathname: function () { ensureClientOnly("usePathname"); return nav.pathname; },
      useSearchParams: function () { ensureClientOnly("useSearchParams"); return new URLSearchParams(nav.search); },
      useParams: function () { ensureClientOnly("useParams"); return nav.params; },
      useSelectedLayoutSegment: function () { return nav.pathname.split("/")[1] || null; },
      redirect: function (url) { throw new NavSignal("redirect", String(url)); },
      permanentRedirect: function (url) { throw new NavSignal("redirect", String(url)); },
      notFound: function () { throw new NavSignal("notFound"); },
    },
    "next/headers": {
      cookies: function () { return Promise.resolve(cookieStore()); },
      headers: function () { return Promise.resolve(new Headers({ host: "localhost:3000", "user-agent": "CodeQuest Preview", accept: "text/html", "accept-language": "en-US" })); },
      draftMode: function () { return Promise.resolve({ isEnabled: false, enable: function () {}, disable: function () {} }); },
    },
    "next/cache": {
      revalidatePath: function () { revalidated = true; },
      revalidateTag: function () { revalidated = true; },
      updateTag: function () { revalidated = true; },
      refresh: function () { revalidated = true; },
      unstable_cache: function (fn) { return fn; },
      cacheLife: function () {},
      cacheTag: function () {},
    },
    "next/server": { NextResponse: NextResponse, after: function (fn) { win.setTimeout(function () { server(fn); }, 0); } },
    "next/font/google": new Proxy({ __esModule: true }, { get: function (t, k) { return k === "__esModule" ? true : typeof k === "string" ? fontFactory(k) : undefined; } }),
    "next/dynamic": { __esModule: true, default: dynamicFn },
    "server-only": {},
    "client-only": {},
  };

  // ---------- modules ----------
  var cache = {};
  var PARAMS = ["require", "module", "exports", "React", "process", "fetch"];
  function makeRequire(from) {
    return function require(name) {
      if (packages.hasOwnProperty(name)) return packages[name];
      var p = resolveFile(from, name);
      if (!p) {
        if (/^(\.|@\/|\/)/.test(name)) throw new Error("Module not found: Can't resolve '" + name + "' in " + (dirname(from) || "the project root"));
        throw new Error("Module not found: Can't resolve '" + name + "'. CodeQuest's Next.js sandbox includes react, react-dom and next, but no other npm packages.");
      }
      return load(p).exports;
    };
  }
  function load(p) {
    if (cache[p]) return cache[p];
    var f = files[p];
    var m = { exports: {} };
    cache[p] = m;
    if (/\.json$/.test(p)) { m.exports = JSON.parse(f.content); return m; }
    if (/\.css$/.test(p)) {
      injectCss(p, f.content);
      if (/\.module\.css$/.test(p)) m.exports = new Proxy({}, { get: function (t, k) { return k === "__esModule" ? false : k === "default" ? m.exports : String(k); } });
      return m;
    }
    if (!/\.(j|t)sx?$/.test(p)) { m.exports = f.content; return m; }
    if (f.error) throw new SyntaxError(f.error);
    var dir = directiveOf(f.content);
    var fn = new Function(PARAMS.join(","), f.compiled);
    fn.call(m.exports, makeRequire(p), m, m.exports, React, processObj, appFetch);
    var ex = m.exports;
    var exportsList = [];
    if (typeof ex === "function") exportsList.push(["default", ex]);
    else if (ex && typeof ex === "object") Object.keys(ex).forEach(function (k) { exportsList.push([k, ex[k]]); });
    if (dir === "client") {
      exportsList.forEach(function (e) { if (typeof e[1] === "function") CLIENT.add(e[1]); });
    } else if (dir === "server") {
      exportsList.forEach(function (e) {
        if (typeof e[1] !== "function") return;
        if (!/^async\b|AsyncFunction/.test(e[1].constructor && e[1].constructor.name)) {
          throw new Error(p + ': Only async functions are allowed to be exported in a "use server" file. "' + e[0] + '" is not async.');
        }
        var w = wrapAction(e[1]);
        try { Object.defineProperty(ex, e[0], { value: w, enumerable: true, configurable: true, writable: true }); } catch (err) { ex[e[0]] = w; }
      });
    }
    m.directive = dir;
    return m;
  }
  function isInlineAction(fn) {
    try { return /^[^{]*\{\s*['"]use server['"]/.test(Function.prototype.toString.call(fn)); } catch (e) { return false; }
  }
  function wrapAction(fn) {
    if (fn.__cqAction) return fn;
    var w = function () {
      var args = arguments, me = this;
      revalidated = false;
      return server(function () { return Promise.resolve().then(function () { return fn.apply(me, args); }); }).then(function (r) {
        if (revalidated) return renderCurrent().then(function () { return r; });
        return r;
      }, function (e) {
        if (e && e.__cqNav === "redirect") return navigate(e.url, true).then(function () { return undefined; });
        throw e;
      });
    };
    w.__cqAction = true;
    w.__cqOriginal = fn;
    try { Object.defineProperty(w, "name", { value: fn.name }); } catch (e) {}
    ACTIONS.add(w);
    return w;
  }

  // ---------- routes ----------
  var routes = [];   // { dir, segs, kind: "page" | "route", file }
  var special = {};  // dir -> { layout, error, loading, notFound }
  Object.keys(files).forEach(function (name) {
    var m = /^app\/(?:(.*)\/)?(page|layout|loading|error|not-found|route|template)\.(j|t)sx?$/.exec(name);
    if (!m) return;
    var dir = "app" + (m[1] ? "/" + m[1] : "");
    var segs = m[1] ? m[1].split("/") : [];
    if (segs.some(function (s) { return s.charAt(0) === "_" || s.charAt(0) === "@"; })) return;
    var kind = m[2];
    if (kind === "page" || kind === "route") routes.push({ dir: dir, segs: segs.filter(function (s) { return !/^\(.*\)$/.test(s); }), kind: kind, file: name });
    else {
      special[dir] = special[dir] || {};
      special[dir][kind === "not-found" ? "notFound" : kind] = name;
    }
  });
  function score(r) {
    return r.segs.map(function (s) { return /^\[\[\.\.\./.test(s) ? 4 : /^\[\.\.\./.test(s) ? 3 : /^\[/.test(s) ? 2 : 1; });
  }
  routes.sort(function (a, b) {
    var sa = score(a), sb = score(b);
    for (var i = 0; i < Math.max(sa.length, sb.length); i++) {
      var x = sa[i] || 0, y = sb[i] || 0;
      if (x !== y) return (x || 9) - (y || 9);
    }
    return 0;
  });
  function match(pathname, kind) {
    var parts = pathname.split("/").filter(Boolean).map(function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } });
    for (var i = 0; i < routes.length; i++) {
      var r = routes[i];
      if (kind && r.kind !== kind) continue;
      var params = {}, ok = true, j = 0;
      for (var k = 0; k < r.segs.length; k++) {
        var s = r.segs[k], mm;
        if ((mm = /^\[\[\.\.\.(\w+)\]\]$/.exec(s))) { if (j < parts.length) params[mm[1]] = parts.slice(j); j = parts.length; continue; }
        if ((mm = /^\[\.\.\.(\w+)\]$/.exec(s))) { if (j >= parts.length) { ok = false; break; } params[mm[1]] = parts.slice(j); j = parts.length; continue; }
        if ((mm = /^\[(\w+)\]$/.exec(s))) { if (j >= parts.length) { ok = false; break; } params[mm[1]] = parts[j++]; continue; }
        if (parts[j] !== s) { ok = false; break; }
        j++;
      }
      if (ok && j === parts.length) return { route: r, params: params };
    }
    return null;
  }
  function chainFor(dir) {
    var out = [], acc = "";
    dir.split("/").forEach(function (seg, i) { acc = i ? acc + "/" + seg : seg; out.push(acc); });
    return out;
  }
  function firstRoute() {
    if (match("/", "page")) return "/";
    var r = routes.filter(function (x) { return x.kind === "page" && !x.segs.some(function (s) { return s.charAt(0) === "["; }); })[0];
    return r ? "/" + r.segs.join("/") : "/";
  }

  // ---------- server rendering ----------
  var REACT_CONTEXT = Symbol.for("react.context"), REACT_PROVIDER = Symbol.for("react.provider"), REACT_CONSUMER = Symbol.for("react.consumer");
  var HOOK_ERROR = /reading 'use[A-Z]\w*'|Invalid hook call|is not a function.*use[A-Z]|dispatcher/i;
  function componentName(t) { return (t && (t.displayName || t.name)) || "Component"; }
  function isAsyncFn(fn) { return fn && fn.constructor && fn.constructor.name === "AsyncFunction"; }
  function checkClientProps(type, props) {
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (typeof v === "function" && k !== "children") {
        if (v.__cqAction || ACTIONS.has(v)) return;
        if (isInlineAction(v)) { props[k] = wrapAction(v); return; }
        throw new Error("Functions cannot be passed directly to Client Components unless you explicitly expose it by marking it with \"use server\". You passed " + k + "={...} to <" + componentName(type) + ">. Either define it inside the Client Component, or make it a Server Action.");
      }
    });
  }
  function resolveChildren(props, inClient) {
    if (!props || props.children === undefined) return Promise.resolve(props);
    return resolveNode(props.children, inClient).then(function (c) { var p = Object.assign({}, props); p.children = c; return p; });
  }
  function resolveNode(node, inClient) {
    try { return resolveNodeInner(node, inClient); } catch (e) { return Promise.reject(e); }
  }
  // JSX with several children gives React a frozen list; passing it back inside props would look like an unkeyed list.
  function makeEl(type, p, original) {
    if (Array.isArray(original) && Object.isFrozen(original) && Array.isArray(p.children)) {
      var rest = Object.assign({}, p); var kids = rest.children; delete rest.children;
      return React.createElement.apply(null, [type, rest].concat(kids));
    }
    return React.createElement(type, p);
  }
  function resolveNodeInner(node, inClient) {
    if (node === null || node === undefined || typeof node === "boolean" || typeof node === "string" || typeof node === "number" || typeof node === "bigint") return Promise.resolve(node);
    if (Array.isArray(node)) return Promise.all(node.map(function (n) { return resolveNode(n, inClient); }));
    if (typeof node.then === "function") return Promise.resolve(node).then(function (n) { return resolveNode(n, inClient); });
    if (!React.isValidElement(node)) {
      if (typeof node === "function") throw new Error("Functions are not valid as a React child. You may have returned a component instead of <Component />.");
      if (typeof node === "object" && typeof node[Symbol.iterator] === "function") return resolveNode(Array.from(node), inClient);
      if (typeof node === "object") throw new Error("Objects are not valid as a React child (found: object with keys {" + Object.keys(node).join(", ") + "}).");
      return Promise.resolve(node);
    }
    var type = node.type, props = node.props || {};
    var rebuild = function (p) { var extra = node.key !== null ? { key: node.key } : null; return makeEl(type, Object.assign({}, p, extra), props.children); };
    if (type === BoundaryMarker) return resolveBoundary(node);
    if (typeof type === "string") {
      if (!inClient) {
        Object.keys(props).forEach(function (k) {
          if (/^on[A-Z]/.test(k) && typeof props[k] === "function") {
            throw new Error("Event handlers cannot be passed to Client Component props. <" + type + " " + k + "={function}> is in a Server Component. Move this part into a Client Component (add \"use client\" at the top of its file).");
          }
        });
      }
      var p2 = Object.assign({}, props);
      if ((type === "form" && typeof props.action === "function") || (typeof props.formAction === "function")) {
        var key = type === "form" ? "action" : "formAction";
        var act = props[key];
        if (!inClient || act.__cqAction || isInlineAction(act)) p2[key] = act.__cqAction ? act : wrapAction(act);
      }
      if (type === "html" || type === "body" || type === "head") {
        if (type === "head") return Promise.resolve(null);
        var attrs = { "data-cq": type };
        Object.keys(p2).forEach(function (k) { if (k !== "children") attrs[k === "lang" ? "data-lang" : k === "suppressHydrationWarning" ? "data-shw" : k] = p2[k]; });
        attrs.children = p2.children;
        if (type === "html" && props.lang) attrs.lang = props.lang;
        return resolveChildren(attrs, inClient).then(function (pp) { return makeEl("div", Object.assign({}, pp, node.key !== null ? { key: node.key } : null), props.children); });
      }
      return resolveChildren(p2, inClient).then(rebuild);
    }
    if (typeof type === "function" && !(type.prototype && type.prototype.isReactComponent) && !inClient && !CLIENT.has(type)) {
      // A Server Component: call it now (it may be async), then keep going with what it returned.
      quietHooks++;
      serverSync++;
      var out;
      try {
        out = server(function () { return type(props); });
      } catch (e) {
        quietHooks--;
        serverSync--;
        throw friendlyServerError(e, type);
      }
      quietHooks--;
      serverSync--;
      return Promise.resolve(out).catch(function (e) { throw friendlyServerError(e, type); }).then(function (r) { return resolveNode(r, false); }).then(function (r) {
        return node.key !== null && node.key !== undefined ? React.createElement(React.Fragment, { key: node.key }, r) : r;
      });
    }
    if (typeof type === "function" && CLIENT.has(type) && !inClient) {
      if (isAsyncFn(type)) throw new Error("<" + componentName(type) + "> is an async Client Component. Only Server Components can be async. Remove \"use client\" or fetch the data in a Server Component.");
      var p3 = Object.assign({}, props);
      checkClientProps(type, p3);
      return resolveChildren(p3, false).then(rebuild);
    }
    // Fragments, Suspense, providers, memo/forwardRef objects and anything inside a Client Component.
    return resolveChildren(props, inClient || (typeof type === "function")).then(rebuild);
  }
  function friendlyServerError(e, type) {
    if (e && e.__cqNav) return e;
    var msg = e && e.message ? String(e.message) : "";
    if (HOOK_ERROR.test(msg)) {
      var hook = (/'(use[A-Z]\w*)'/.exec(msg) || [])[1];
      if (!hook) { try { hook = (/(use[A-Z]\w*)\s*\(/.exec(Function.prototype.toString.call(type)) || [])[1]; } catch (x) {} }
      return new Error("<" + componentName(type) + "> uses " + (hook ? hook + "()" : "a React hook") + ", so it must be a Client Component. Add \"use client\" at the top of its file.");
    }
    return e;
  }

  // Boundaries (error.js / not-found.js) wrap the part of the tree below a segment.
  function BoundaryMarker() { return null; }
  function ClientErrorBoundary(props) { React.Component.call(this, props); this.state = { error: null }; }
  ClientErrorBoundary.prototype = Object.create(React.Component.prototype);
  ClientErrorBoundary.prototype.constructor = ClientErrorBoundary;
  ClientErrorBoundary.getDerivedStateFromError = function (error) { return { error: error }; };
  ClientErrorBoundary.prototype.render = function () {
    var me = this;
    if (this.state.error) return React.createElement(this.props.fallback, { error: this.state.error, reset: function () { me.setState({ error: null }); }, retry: function () { me.setState({ error: null }); } });
    return this.props.children;
  };
  function resolveBoundary(node) {
    var p = node.props;
    return resolveNode(p.children, false).then(function (c) {
      return p.error ? React.createElement(ClientErrorBoundary, { fallback: p.error }, c) : c;
    }, function (e) {
      if (e && e.__cqNav === "notFound" && p.notFound) return resolveNode(React.createElement(p.notFound), false);
      if (e && e.__cqNav) throw e;
      if (p.error) {
        logs.push("[server] " + errmsg(e));
        var safe = new Error(e && e.message ? e.message : String(e));
        return React.createElement(p.error, { error: safe, reset: function () { renderCurrent(); }, retry: function () { renderCurrent(); } });
      }
      throw e;
    });
  }
  function exportOf(file, name) {
    var m = load(file);
    var ex = m.exports;
    if (name === "default") return ex && (ex.default || (typeof ex === "function" ? ex : undefined));
    return ex ? ex[name] : undefined;
  }
  function DefaultNotFound() {
    return React.createElement("div", { style: { fontFamily: "system-ui, sans-serif", textAlign: "center", padding: "48px 16px" } },
      React.createElement("h1", { style: { display: "inline-block", margin: "0 20px 0 0", paddingRight: 23, fontSize: 24, fontWeight: 500, borderRight: "1px solid rgba(0,0,0,.3)" } }, "404"),
      React.createElement("h2", { style: { display: "inline-block", fontSize: 14, fontWeight: 400 } }, "This page could not be found."));
  }
  function DefaultLayout(props) { return props.children; }

  function buildTree(dirChain, leaf, params, nearestNotFound) {
    // Build from the inside out: page -> boundaries -> layouts.
    var el = leaf;
    for (var i = dirChain.length - 1; i >= 0; i--) {
      var s = special[dirChain[i]] || {};
      if (s.error && directiveOf(files[s.error].content) !== "client") throw new Error(s.error + " must be a Client Component. Add \"use client\" at the top of the file.");
      var errComp = s.error ? exportOf(s.error, "default") : null;
      var nfComp = s.notFound ? exportOf(s.notFound, "default") : (i === 0 ? nearestNotFound || DefaultNotFound : null);
      if (errComp || nfComp) el = React.createElement(BoundaryMarker, { error: errComp, notFound: nfComp }, el);
      if (s.layout) {
        var L = exportOf(s.layout, "default");
        if (typeof L !== "function") throw new Error(s.layout + " doesn't export a default component.");
        el = React.createElement(L, { params: done(params) }, el);
      } else if (i === 0) {
        el = React.createElement(DefaultLayout, null, el);
      }
    }
    return el;
  }
  function metadataFor(dirChain, pageFile, params, searchParams) {
    var filesToRead = dirChain.map(function (d) { return (special[d] || {}).layout; }).filter(Boolean);
    if (pageFile) filesToRead.push(pageFile);
    var title = null, template = null, templateDir = null, description = null;
    var chain = Promise.resolve();
    filesToRead.forEach(function (f) {
      chain = chain.then(function () {
        // A layout's title.template applies to child segments, not to a page in its own folder.
        var useTemplate = template && dirname(f) !== templateDir ? template : null;
        var ex = load(f).exports || {};
        var md = ex.generateMetadata ? server(function () { return ex.generateMetadata({ params: done(params), searchParams: done(searchParams) }); }) : ex.metadata;
        return Promise.resolve(md).then(function (m) {
          if (!m) return;
          if (m.title !== undefined) {
            if (typeof m.title === "string") title = useTemplate ? useTemplate.replace("%s", m.title) : m.title;
            else if (m.title) {
              if (m.title.absolute) title = m.title.absolute;
              else if (m.title.default !== undefined) title = m.title.default;
              if (m.title.template) { template = m.title.template; templateDir = dirname(f); }
            }
          }
          if (m.description !== undefined) description = m.description;
        });
      });
    });
    return chain.then(function () { return { title: title, description: description }; });
  }
  var currentMeta = { title: null, description: null };

  // ---------- proxy.js ----------
  function proxyFile() { return ["proxy.js", "proxy.ts", "middleware.js", "middleware.ts"].filter(function (n) { return files[n]; })[0]; }
  function matcherOk(matcher, pathname) {
    if (!matcher) return true;
    return [].concat(matcher).some(function (m) {
      var src = (typeof m === "object" ? m.source : m).replace(/[.+^$|()[\]\\]/g, function (c) { return c === "(" || c === ")" ? c : "\\" + c; })
        .replace(/\/:(\w+)\*/g, "(?:/.*)?").replace(/\/:(\w+)\+/g, "/.+").replace(/:(\w+)/g, "[^/]+");
      return new RegExp("^" + src + "$").test(pathname);
    });
  }
  function runProxy(url) {
    var f = proxyFile();
    if (!f) return Promise.resolve(null);
    var ex = load(f).exports || {};
    var fn = ex.proxy || ex.middleware || ex.default;
    if (typeof fn !== "function") return Promise.reject(new Error(f + " must export a function named proxy."));
    var u = new URL(url, ORIGIN);
    if (!matcherOk(ex.config && ex.config.matcher, u.pathname)) return Promise.resolve(null);
    var req = makeRequest(u.toString(), { method: "GET" });
    return server(function () { return Promise.resolve(fn(req)); }).then(function (res) {
      if (!res) return null;
      var loc = res.headers.get("location");
      if (loc && res.status >= 300 && res.status < 400) return { redirect: new URL(loc, ORIGIN) };
      var rw = res.headers.get("x-cq-rewrite");
      if (rw) return { rewrite: new URL(rw, ORIGIN) };
      return null;
    });
  }
  function makeRequest(url, init) {
    var req = new Request(url, init);
    var u = new URL(url);
    try { Object.defineProperty(req, "nextUrl", { value: u }); } catch (e) {}
    var store = cookieStore();
    try { Object.defineProperty(req, "cookies", { value: { get: store.get, getAll: store.getAll, has: store.has } }); } catch (e) {}
    return req;
  }

  // ---------- route handlers + fetch ----------
  function appFetch(input, init) {
    init = init || {};
    var url;
    try { url = new URL(typeof input === "string" ? input : input.url || String(input), ORIGIN); }
    catch (e) { return Promise.reject(new TypeError("Failed to parse URL from " + input)); }
    if (url.origin !== ORIGIN) {
      return Promise.reject(Object.assign(new TypeError("fetch failed"), { cause: new Error("CodeQuest's preview has no internet access. Read data from a module (like lib/data.js) or fetch your own /api routes.") }));
    }
    var m = match(url.pathname, "route");
    if (!m) {
      var page = match(url.pathname, "page");
      return Promise.resolve(new Response(page ? "<!DOCTYPE html><html><body>(page)</body></html>" : "This page could not be found.", { status: page ? 200 : 404, headers: { "content-type": "text/html" } }));
    }
    var ex = load(m.route.file).exports || {};
    var method = String(init.method || (typeof input === "object" && input.method) || "GET").toUpperCase();
    var handler = ex[method] || (method === "HEAD" ? ex.GET : null);
    if (typeof handler !== "function") return Promise.resolve(new Response(null, { status: 405, headers: { allow: ["GET", "POST", "PUT", "PATCH", "DELETE"].filter(function (k) { return typeof ex[k] === "function"; }).join(", ") } }));
    var req = makeRequest(url.toString(), { method: method, headers: init.headers, body: method === "GET" || method === "HEAD" ? undefined : init.body });
    return server(function () {
      return Promise.resolve().then(function () { return handler(req, { params: done(m.params) }); });
    }).then(function (res) {
      if (!(res instanceof Response)) throw new Error("No response is returned from route handler '" + m.route.file + "'. Ensure you return a Response or a NextResponse in all branches of your handler.");
      return res;
    }, function (e) {
      logs.push("[server] " + errmsg(e));
      return new Response("Internal Server Error", { status: 500 });
    });
  }

  // ---------- rendering + navigation ----------
  var container = doc.getElementById("root");
  var root = null;
  var renderErrors = [];
  var renderSeq = 0;
  function freshRoot() {
    if (root) { var r = root; root = null; try { ReactDOM.flushSync(function () { r.unmount(); }); } catch (e) {} }
    var fresh = doc.createElement("div");
    fresh.id = "root";
    container.parentNode.replaceChild(fresh, container);
    container = fresh;
    renderErrors = [];
    root = createRoot(container, {
      onUncaughtError: function (err) { renderErrors.push(err); logs.push(errmsg(err)); },
      onCaughtError: function (err) { logs.push(errmsg(err)); },
      onRecoverableError: function () {},
    });
    // Added after React's own listeners, so a Link's onClick (or preventDefault) runs first.
    container.addEventListener("click", interceptAnchors);
  }
  function interceptAnchors(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || e.defaultPrevented || a.target === "_blank" || e.button !== 0) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#") return;
    e.preventDefault();
    if (/^[a-z]+:/i.test(href) && href.indexOf(ORIGIN) !== 0) { logs.push("(The preview doesn't open external links: " + href + ")"); return; }
    navigate(href, false);
  }
  function show(el) {
    var r = root;
    try { ReactDOM.flushSync(function () { r.render(React.createElement(React.Suspense, { fallback: null }, el)); }); } catch (e) { renderErrors.push(e); }
    return settle();
  }
  function errorScreen(e) {
    return React.createElement("div", { style: { fontFamily: "ui-monospace, monospace", padding: 16, color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, whiteSpace: "pre-wrap" } },
      React.createElement("strong", null, "Unhandled Runtime Error"), "\n", errmsg(e));
  }
  var fatal = null;
  // Renders a URL: proxy, route match, server components, then the client tree.
  function go(url, replace, fromHistory, depth) {
    depth = depth || 0;
    if (depth > 10) return Promise.reject(new Error("Too many redirects (" + url + ")."));
    var u = new URL(url, ORIGIN);
    var seq = ++renderSeq;
    return runProxy(u.toString()).then(function (px) {
      if (px && px.redirect) return go(px.redirect.pathname + px.redirect.search, true, false, depth + 1);
      var target = px && px.rewrite ? px.rewrite : u;
      var found = match(target.pathname, "page");
      var params = found ? found.params : {};
      var search = {};
      target.searchParams.forEach(function (v, k) { if (k in search) search[k] = [].concat(search[k], v); else search[k] = v; });
      nav = { pathname: u.pathname, search: u.search, params: params };
      var href = u.pathname + u.search + u.hash;
      if (!fromHistory) { if (replace && historyStack.length) historyStack[historyStack.length - 1] = href; else historyStack.push(href); }
      if (chrome) chrome.setUrl(href);
      var tree, chain;
      if (found) {
        chain = chainFor(found.route.dir);
        var Page = exportOf(found.route.file, "default");
        if (typeof Page !== "function") throw new Error(found.route.file + " doesn't export a default React component.");
        var pageEl = React.createElement(Page, { params: done(params), searchParams: done(search) });
        tree = buildTree(chain, pageEl, params);
      } else {
        chain = ["app"];
        tree = buildTree(chain, React.createElement(function NotFoundPage() { throw new NavSignal("notFound"); }), {});
      }
      var loadingFile = null;
      if (found) chain.forEach(function (d) { if ((special[d] || {}).loading) loadingFile = special[d].loading; });
      var resolved = resolveNode(tree, false);
      var early = null;
      if (loadingFile) {
        early = tick(40).then(function () {
          if (seq !== renderSeq || finished) return;
          var Loading = exportOf(loadingFile, "default");
          var lchain = found ? chainFor(found.route.dir) : chain;
          return resolveNode(buildTree(lchain, React.createElement(Loading), params), false).then(function (lt) { if (seq === renderSeq && !finished) return show(lt); }, function () {});
        });
      }
      var finished = false;
      return Promise.all([
        resolved.then(function (r) { finished = true; return r; }, function (e) { finished = true; throw e; }),
        metadataFor(chain, found ? found.route.file : null, params, search).catch(function () { return { title: null, description: null }; }),
      ]).then(function (both) {
        if (seq !== renderSeq) return;
        currentMeta = both[1];
        if (currentMeta.title) doc.title = currentMeta.title;
        if (chrome) chrome.setTitle(currentMeta.title || "localhost:3000");
        return Promise.resolve(early).then(function () { return show(both[0]); });
      }, function (e) {
        finished = true;
        if (e && e.__cqNav === "redirect") return go(e.url, true, false, depth + 1);
        if (seq !== renderSeq) return;
        logs.push(errmsg(e));
        renderErrors.push(e);
        return show(errorScreen(e));
      });
    });
  }
  function navigate(href, replace) {
    var u = new URL(hrefOf(href), ORIGIN + nav.pathname);
    return go(u.pathname + u.search + u.hash, replace, false).catch(function (e) { logs.push(errmsg(e)); return show(errorScreen(e)); });
  }
  function renderCurrent() { return go(nav.pathname + nav.search, true, true); }
  if (chrome) chrome.onNavigate(function (where) { if (where === "back") routerApi.back(); else navigate(where, false); });

  // ---------- test helpers ----------
  function queryAll(sel) { return Array.prototype.slice.call(container.querySelectorAll(sel)); }
  function find(target) {
    if (target && target.nodeType) return target;
    var el = container.querySelector(target);
    if (!el) throw new Error("Couldn't find an element matching " + JSON.stringify(target));
    return el;
  }
  function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function waitIdle() { return settle().then(function () { return tick(20); }).then(settle); }
  var helpers = {
    $visit: function (p) { return go(p, false, false).then(waitIdle); },
    $path: function () { return nav.pathname; },
    $url: function () { return nav.pathname + nav.search; },
    $: function (sel) { return container.querySelector(sel); },
    $$: function (sel) { return queryAll(sel); },
    $text: function (t) { if (t === undefined) return norm(container.textContent); var el = t && t.nodeType ? t : container.querySelector(t); return el ? norm(el.textContent) : ""; },
    $click: function (t) { find(t).dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 })); return waitIdle().then(waitIdle); },
    $type: function (t, value) {
      var el = find(t);
      var desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value");
      if (desc && desc.set) desc.set.call(el, String(value)); else el.value = String(value);
      el.dispatchEvent(new win.Event("input", { bubbles: true }));
      el.dispatchEvent(new win.Event("change", { bubbles: true }));
      return waitIdle();
    },
    $submit: function (t) {
      var form = find(t || "form");
      if (form.tagName !== "FORM") form = form.closest("form") || form;
      if (typeof form.requestSubmit === "function") { try { form.requestSubmit(); } catch (e) { form.dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true })); } }
      else form.dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true }));
      return waitIdle().then(waitIdle).then(waitIdle);
    },
    $wait: function (ms) { return tick(ms); },
    $logs: function () { return sink.slice(); },
    $fetch: function (p, init) {
      return appFetch(p, init).then(function (res) {
        var headers = {};
        res.headers.forEach(function (v, k) { headers[k] = v; });
        return res.text().then(function (text) {
          var json = null;
          try { json = JSON.parse(text); } catch (e) {}
          return { status: res.status, headers: headers, text: text, json: json };
        });
      });
    },
    $meta: function () { return Object.assign({}, currentMeta); },
    $cookie: function (n) { return cookieJar[n]; },
    $isClient: function (file) { var f = files[String(file).replace(/^\.?\//, "")]; return !!f && directiveOf(f.content) === "client"; },
    $html: function () { return container.querySelector('[data-cq="html"]'); },
    $exports: function (file) { var p = resolveFile("", "./" + String(file).replace(/^\.?\//, "")); return p ? load(p).exports : undefined; },
  };
  var helperNames = Object.keys(helpers);

  // ---------- run ----------
  function regex(s) { var m = /^\/(.*)\/([a-z]*)$/.exec(s); return m ? new RegExp(m[1], m[2]) : new RegExp(s); }
  var compileError = inputFiles.filter(function (f) { return f.error; })[0];
  var startPath = firstRoute();
  function reset() {
    cache = {};
    cookieJar = {};
    historyStack = [];
    clearCss();
    freshRoot();
  }
  function boot() {
    reset();
    if (!routes.some(function (r) { return r.kind === "page"; })) {
      return Promise.reject(new Error("There's no page yet. Create app/page.jsx (or another page.jsx inside app/) that exports a default component."));
    }
    // Like Next.js, two pages (or handlers) that resolve to the same URL are an error.
    var seen = {};
    for (var i = 0; i < routes.length; i++) {
      var url = "/" + routes[i].segs.join("/");
      var prev = seen[url];
      if (prev) return Promise.reject(new Error("You cannot have two parallel pages that resolve to the same path: " + prev + " and " + routes[i].file + " are both " + url + "."));
      seen[url] = routes[i].file;
    }
    return go(startPath, false, false).then(waitIdle);
  }
  var checks = [];
  var error = compileError ? compileError.error : null;
  if (!error) {
    try {
      checks = tests.filter(function (t) { return t.type === "expr"; }).map(function (t) {
        return new Function(helperNames.join(","), "return (async function () { return (" + t.value + "); });").apply(null, helperNames.map(function (n) { return helpers[n]; }));
      });
    } catch (e) { error = "Lesson test is broken: " + errmsg(e); }
  }
  var first = error ? Promise.resolve() : boot().then(function () {
    if (renderErrors.length) error = errmsg(renderErrors[0]);
  }, function (e) { error = errmsg(e); });

  return first.then(function () {
    var out = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var results = [];
    var exprIndex = 0;
    function next(i) {
      if (i >= tests.length) return Promise.resolve();
      var t = tests[i];
      if (t.type === "code") { results.push({ name: t.name, passed: regex(t.value).test(source) }); return next(i + 1); }
      if (t.type === "nocode") { results.push({ name: t.name, passed: !regex(t.value).test(source) }); return next(i + 1); }
      if (t.type === "expr") {
        var check = checks[exprIndex++];
        if (error) { results.push({ name: t.name, passed: false, message: "Your app raised an error" }); return next(i + 1); }
        sink = [];
        return boot().then(function () { return check(); }).then(function (v) {
          results.push({ name: t.name, passed: !!v });
        }, function (e) {
          results.push({ name: t.name, passed: false, message: errmsg(e) });
        }).then(function () { sink = logs; return next(i + 1); });
      }
      if (error) { results.push({ name: t.name, passed: false, message: "Your app raised an error" }); return next(i + 1); }
      var expected = String(t.value).replace(/\\n/g, "\n").trim();
      if (t.type === "output") results.push({ name: t.name, passed: out === expected, message: out === expected ? undefined : "Expected output:\n" + expected });
      else if (t.type === "includes") results.push({ name: t.name, passed: out.indexOf(expected) !== -1 });
      else results.push({ name: t.name, passed: false, message: "Unknown test type" });
      return next(i + 1);
    }
    return next(0).then(function () {
      restoreConsole();
      return {
        logs: logs, error: error || undefined, results: results,
        // Leaves a fresh, interactive copy of the app in the preview.
        start: function (onLog) {
          methods.forEach(function (m) { console[m] = function () { var l = lineOf(arguments); if (quietHooks && /Invalid hook call/.test(l)) return; onLog((serverDepth > 0 ? "[server] " : "") + l); }; });
          sink = { push: function (l) { onLog(l); }, slice: function () { return []; } };
          logs = sink;
          return error ? Promise.resolve() : boot();
        },
        unmount: function () {
          if (root) { var r = root; root = null; try { ReactDOM.flushSync(function () { r.unmount(); }); } catch (e) {} }
          clearCss();
        },
      };
    });
  });
}
`;

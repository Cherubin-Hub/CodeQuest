/**
 * Plain-JS source of the Vue 3 lesson runner: Composition API (<script setup>, ref, reactive,
 * computed, watch, watchEffect, onMounted, onUnmounted, provide/inject, nextTick), Options API
 * fallback, templates ({{ }}, v-bind/:, v-on/@ + modifiers, v-if/v-else-if/v-else, v-show,
 * v-for, v-model, template refs, slots + scoped slots, <component :is>), scoped CSS, and
 * vue-router (createRouter, RouterView, RouterLink, useRouter, useRoute).
 *
 * Runs inside the sandboxed preview iframe (lib/runner/vueSandbox.ts) and in the content
 * checker on jsdom (scripts/verify-content.ts). Kept as a string with no backticks or ${}.
 *
 *   __cq_vue_run(env, files, source, tests) -> Promise<{ logs, error, results, start, unmount }>
 */
export const VUE_RUNNER = String.raw`
function __cq_vue_run(env, inputFiles, source, tests) {
  var doc = env.document, win = env.window;
  var chrome = env.chrome || null;
  var ORIGIN = "http://localhost:5173";

  // ---------- console ----------
  var logs = [];
  function fmt(v, depth) {
    depth = depth || 0;
    if (typeof v === "string") return depth ? "'" + v + "'" : v;
    if (v === null) return "null";
    if (v === undefined) return "undefined";
    if (typeof v === "function") return "[Function: " + (v.name || "anonymous") + "]";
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
    return args.map(function (a, i) { return i === 0 && typeof a === "string" ? a : fmt(a, 0); }).join(" ").replace(/\s+$/, "");
  }
  var sink = logs;
  var methods = ["log", "info", "warn", "error", "debug"];
  var saved = {};
  methods.forEach(function (m) {
    saved[m] = console[m];
    console[m] = function () { sink.push(lineOf(arguments)); };
  });
  function restoreConsole() { methods.forEach(function (m) { console[m] = saved[m]; }); }
  function errmsg(e) { return (e && e.name ? e.name + ": " : "Error: ") + (e && e.message ? e.message : String(e)); }
  function tick(ms) { return new Promise(function (r) { win.setTimeout(r, ms || 0); }); }
  function settle() { return tick(0).then(function () { return tick(0); }).then(function () { return tick(10); }); }

  // ---------- files ----------
  var files = {};
  inputFiles.forEach(function (f) { files[f.name.replace(/^\.?\//, "")] = f; });
  function normalize(p) {
    var out = [];
    p.split("/").forEach(function (s) { if (!s || s === ".") return; if (s === "..") out.pop(); else out.push(s); });
    return out.join("/");
  }
  function dirname(p) { var i = p.lastIndexOf("/"); return i === -1 ? "" : p.slice(0, i); }
  var EXTS = ["", ".vue", ".ts", ".js", ".json", "/index.ts", "/index.js"];
  function resolveFile(from, req) {
    var base;
    if (req.indexOf("@/") === 0) base = normalize(req.slice(2));
    else if (/^\.{1,2}\//.test(req)) base = normalize(dirname(from) + "/" + req);
    else if (req.charAt(0) === "/") base = normalize(req);
    else return null;
    for (var i = 0; i < EXTS.length; i++) if (files[base + EXTS[i]]) return base + EXTS[i];
    return null;
  }

  // ---------- reactivity system ----------
  var activeTracker = null;
  var pendingWatchers = [];
  var activeApp = null;
  var activeMount = null;

  function scheduleRender() {
    if (activeApp && !activeApp.disposed && !activeApp.rendering) activeApp.scheduleRender();
  }
  function flushWatchers() {
    var guard = 0;
    while (pendingWatchers.length && guard++ < 50) {
      var list = pendingWatchers.slice();
      pendingWatchers = [];
      list.forEach(function (fn) { fn(); });
    }
  }
  function notifySet(subs) {
    Array.from(subs).forEach(function (sub) { sub.notify(); });
    scheduleRender();
  }

  function isRef(v) { return !!(v && typeof v === "object" && v.__v_isRef); }
  function unref(v) { return isRef(v) ? v.value : v; }

  function ref(initial) {
    var val = isReactiveCandidate(initial) ? reactive(initial) : initial;
    var subs = new Set();
    var r = {
      __v_isRef: true,
      get value() {
        if (activeTracker) subs.add(activeTracker);
        return val;
      },
      set value(next) {
        var wrapped = isReactiveCandidate(next) ? reactive(next) : next;
        if (Object.is(val, wrapped)) return;
        val = wrapped;
        notifySet(subs);
      },
    };
    return r;
  }

  function isReactiveCandidate(v) {
    return v && typeof v === "object" && !v.__v_isRef && !v.__v_isReactive && !v.nodeType && !(v instanceof Date) && !(v instanceof RegExp) && !(v instanceof Map) && !(v instanceof Set);
  }
  var reactiveCache = new WeakMap();
  function reactive(target) {
    if (!isReactiveCandidate(target)) return target;
    if (target.__v_isReactive) return target;
    if (reactiveCache.has(target)) return reactiveCache.get(target);
    var propSubs = Object.create(null);
    var anySubs = new Set();
    function getSubSet(k) {
      if (!propSubs[k]) propSubs[k] = new Set();
      return propSubs[k];
    }
    var proxy = new Proxy(target, {
      get: function (t, k, rec) {
        if (k === "__v_isReactive") return true;
        if (k === "__v_raw") return t;
        if (activeTracker) {
          getSubSet(String(k)).add(activeTracker);
          anySubs.add(activeTracker);
        }
        var res = Reflect.get(t, k, rec);
        if (isRef(res)) return res.value;
        if (isReactiveCandidate(res)) return reactive(res);
        return res;
      },
      set: function (t, k, v, rec) {
        var oldVal = t[k];
        if (isRef(oldVal) && !isRef(v)) {
          oldVal.value = v;
          return true;
        }
        var hadKey = Object.prototype.hasOwnProperty.call(t, k);
        var res = Reflect.set(t, k, v, rec);
        if (!hadKey || !Object.is(oldVal, v) || (Array.isArray(t) && k === "length")) {
          notifySet(getSubSet(String(k)));
          notifySet(anySubs);
        }
        return res;
      },
      deleteProperty: function (t, k) {
        var had = Object.prototype.hasOwnProperty.call(t, k);
        var res = Reflect.deleteProperty(t, k);
        if (had && res) {
          notifySet(getSubSet(String(k)));
          notifySet(anySubs);
        }
        return res;
      },
      ownKeys: function (t) {
        if (activeTracker) anySubs.add(activeTracker);
        return Reflect.ownKeys(t);
      },
    });
    reactiveCache.set(target, proxy);
    return proxy;
  }

  function computed(getterOrOpts) {
    var getter = typeof getterOrOpts === "function" ? getterOrOpts : getterOrOpts.get;
    var setter = typeof getterOrOpts === "object" && getterOrOpts.set ? getterOrOpts.set : null;
    var dirty = true;
    var cached;
    var subs = new Set();
    var node = {
      notify: function () {
        if (!dirty) {
          dirty = true;
          notifySet(subs);
        }
      },
    };
    return {
      __v_isRef: true,
      get value() {
        if (activeTracker) subs.add(activeTracker);
        if (dirty) {
          var prev = activeTracker;
          activeTracker = node;
          try { cached = getter(); } finally { activeTracker = prev; }
          dirty = false;
        }
        return cached;
      },
      set value(v) {
        if (setter) setter(v);
        else console.warn("Write operation failed: computed value is readonly");
      },
    };
  }

  function traverseDeep(v, seen) {
    seen = seen || new Set();
    if (!v || typeof v !== "object" || seen.has(v)) return v;
    seen.add(v);
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) traverseDeep(v[i], seen); }
    else { Object.keys(v).forEach(function (k) { traverseDeep(v[k], seen); }); }
    return v;
  }

  function watch(source, cb, opts) {
    opts = opts || {};
    var getter;
    if (isRef(source)) getter = function () { return source.value; };
    else if (typeof source === "function") getter = source;
    else if (Array.isArray(source)) getter = function () { return source.map(function (s) { return typeof s === "function" ? s() : isRef(s) ? s.value : traverseDeep(s); }); };
    else getter = function () { return traverseDeep(source); };

    var cleanup = null, stopped = false;
    var oldVal;
    var node = {
      notify: function () {
        if (stopped) return;
        if (pendingWatchers.indexOf(job) === -1) pendingWatchers.push(job);
      },
    };
    function evalSource() {
      var prev = activeTracker;
      activeTracker = node;
      try { var v = getter(); if (opts.deep) traverseDeep(v); return v; } finally { activeTracker = prev; }
    }
    function job() {
      if (stopped) return;
      var newVal = evalSource();
      if (opts.deep || !Object.is(newVal, oldVal)) {
        if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
        var prevVal = oldVal;
        oldVal = Array.isArray(newVal) ? newVal.slice() : newVal;
        try { cb(newVal, prevVal, function (fn) { cleanup = fn; }); } catch (e) { logs.push(errmsg(e)); }
      }
    }
    oldVal = evalSource();
    if (Array.isArray(oldVal)) oldVal = oldVal.slice();
    if (opts.immediate) {
      try { cb(oldVal, undefined, function (fn) { cleanup = fn; }); } catch (e) { logs.push(errmsg(e)); }
    }
    var stop = function () { stopped = true; if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } };
    if (activeMount) activeMount.cleanups.push(stop);
    else if (activeApp) activeApp.cleanups.push(stop);
    return stop;
  }

  function watchEffect(fn) {
    var cleanup = null, stopped = false, running = false;
    var node = {
      notify: function () {
        if (stopped || running) return;
        if (pendingWatchers.indexOf(run) === -1) pendingWatchers.push(run);
      },
    };
    function run() {
      if (stopped) return;
      if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
      running = true;
      var prev = activeTracker;
      activeTracker = node;
      try { fn(function (c) { cleanup = c; }); } catch (e) { logs.push(errmsg(e)); }
      finally { activeTracker = prev; running = false; }
    }
    run();
    var stop = function () { stopped = true; if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } };
    if (activeMount) activeMount.cleanups.push(stop);
    else if (activeApp) activeApp.cleanups.push(stop);
    return stop;
  }

  function onMounted(fn) { if (activeMount) activeMount.mountedCbs.push(fn); }
  function onUnmounted(fn) { if (activeMount) activeMount.unmountedCbs.push(fn); }
  function onUpdated(fn) { if (activeMount) activeMount.updatedCbs.push(fn); }
  function provide(key, val) {
    if (activeMount) activeMount.provides.set(key, val);
    else if (activeApp) activeApp.provides.set(key, val);
  }
  function inject(key, defVal) {
    var cur = activeMount;
    while (cur) {
      if (cur.provides && cur.provides.has(key)) return cur.provides.get(key);
      cur = cur.parent;
    }
    if (activeApp && activeApp.provides && activeApp.provides.has(key)) return activeApp.provides.get(key);
    return arguments.length >= 2 ? defVal : undefined;
  }
  function nextTick(fn) {
    var p = Promise.resolve().then(function () { if (activeApp && activeApp.flushSync) activeApp.flushSync(); });
    return fn ? p.then(fn) : p;
  }

  // ---------- macros helpers for compiled <script setup> ----------
  function __cq_withDefaults(props, defaults) {
    return new Proxy(props, {
      get: function (t, k) {
        var v = t[k];
        if (v !== undefined) return v;
        if (defaults && k in defaults) return typeof defaults[k] === "function" ? defaults[k]() : defaults[k];
        return undefined;
      },
    });
  }
  function __cq_defineModel(__props, __ctx, nameOrOpts, maybeOpts) {
    var name = typeof nameOrOpts === "string" ? nameOrOpts : "modelValue";
    var opts = (typeof nameOrOpts === "object" ? nameOrOpts : maybeOpts) || {};
    var fallback = ref("default" in opts ? (typeof opts.default === "function" ? opts.default() : opts.default) : undefined);
    return {
      __v_isRef: true,
      get value() {
        return name in __props && __props[name] !== undefined ? __props[name] : fallback.value;
      },
      set value(v) {
        fallback.value = v;
        __ctx.emit("update:" + name, v);
      },
    };
  }

  // ---------- vue-router ----------
  var routerRoutes = [];
  var currentUrl = "/";
  var historyStack = ["/"];
  var navigateTo = function () {};
  var routeState = reactive({ path: "/", fullPath: "/", params: {}, query: {} });
  var routerApi = {
    push: function (to) {
      var target = typeof to === "string" ? to : (to && to.path) || "/";
      return Promise.resolve().then(function () { return navigateTo(target); });
    },
    replace: function (to) {
      var target = typeof to === "string" ? to : (to && to.path) || "/";
      return Promise.resolve().then(function () { return navigateTo(target, true); });
    },
    back: function () {
      if (historyStack.length > 1) { historyStack.pop(); return Promise.resolve().then(function () { return navigateTo(historyStack[historyStack.length - 1], true); }); }
      return Promise.resolve();
    },
  };
  var RouterView = { __isRouterView: true, name: "RouterView" };
  var RouterLink = { __isRouterLink: true, name: "RouterLink" };
  function createWebHistory() { return { __isHistory: true }; }
  function createRouter(opts) {
    var rts = (opts && opts.routes) || [];
    return {
      __isRouter: true,
      routes: rts,
      install: function (app) {
        routerRoutes = rts;
        app.globalComponents["RouterView"] = RouterView;
        app.globalComponents["router-view"] = RouterView;
        app.globalComponents["RouterLink"] = RouterLink;
        app.globalComponents["router-link"] = RouterLink;
      },
    };
  }
  function useRouter() { return routerApi; }
  function useRoute() { return routeState; }

  function matchRoute(pathname, routes) {
    var parts = pathname.split("/").filter(Boolean);
    for (var i = 0; i < routes.length; i++) {
      var r = routes[i];
      if (r.path === "/:pathMatch(.*)*" || r.path === "/:catchAll(.*)" || r.path === "*") {
        return { route: r, params: { pathMatch: parts } };
      }
      var rp = (r.path || "").split("/").filter(Boolean);
      if (rp.length === 0 && parts.length === 0) {
        if (r.redirect) return matchRoute(r.redirect, routes);
        return { route: r, params: {} };
      }
      if (rp.length !== parts.length) continue;
      var ok = true, params = {};
      for (var k = 0; k < rp.length; k++) {
        if (rp[k].charAt(0) === ":") params[rp[k].slice(1)] = decodeURIComponent(parts[k]);
        else if (rp[k] !== parts[k]) { ok = false; break; }
      }
      if (ok) {
        if (r.redirect) return matchRoute(r.redirect, routes);
        return { route: r, params: params };
      }
    }
    return null;
  }

  // ---------- createApp ----------
  var appInstanceConfig = null;
  function createApp(rootComp) {
    var plugins = [];
    var instance = {
      _rootComp: rootComp,
      _plugins: plugins,
      _mountedSelector: "#app",
      globalComponents: {},
      provides: new Map(),
      use: function (p) { plugins.push(p); if (p && typeof p.install === "function") p.install(instance); return instance; },
      provide: function (k, v) { instance.provides.set(k, v); return instance; },
      component: function (name, c) { instance.globalComponents[name] = c; return instance; },
      mount: function (sel) { instance._mountedSelector = sel; appInstanceConfig = instance; return instance; },
    };
    return instance;
  }

  var packages = {
    vue: {
      ref: ref, reactive: reactive, computed: computed, watch: watch, watchEffect: watchEffect,
      onMounted: onMounted, onUnmounted: onUnmounted, onUpdated: onUpdated,
      provide: provide, inject: inject, nextTick: nextTick, isRef: isRef, unref: unref,
      createApp: createApp,
      useTemplateRef: function (name) { return ref(null); },
    },
    "vue-router": {
      createRouter: createRouter, createWebHistory: createWebHistory,
      RouterView: RouterView, RouterLink: RouterLink,
      useRouter: useRouter, useRoute: useRoute,
    },
  };

  // ---------- module loader ----------
  var moduleCache = {};
  var compScopeId = 0;
  function makeRequire(from) {
    return function require(name) {
      if (packages.hasOwnProperty(name)) return packages[name];
      var p = resolveFile(from, name);
      if (!p) {
        if (/^(\.|@\/|\/)/.test(name)) throw new Error("Module not found: Can't resolve '" + name + "' in " + (dirname(from) || "the project root"));
        throw new Error("Module not found: '" + name + "'. CodeQuest's Vue sandbox includes vue and vue-router.");
      }
      return loadModule(p).exports;
    };
  }
  function loadModule(p) {
    if (moduleCache[p]) return moduleCache[p];
    var f = files[p];
    var m = { exports: {} };
    moduleCache[p] = m;
    if (/\.json$/.test(p)) { m.exports = JSON.parse(f.content); return m; }
    if (f.error) throw new SyntaxError(f.error);
    if (f.compiled === undefined) { m.exports = f.content; return m; }
    var fn = new Function("require", "module", "exports", "__cq_withDefaults", "__cq_defineModel", f.compiled);
    fn.call(m.exports, makeRequire(p), m, m.exports, __cq_withDefaults, __cq_defineModel);
    if (f.isSfc) {
      var comp = m.exports && (m.exports.default || m.exports);
      if (comp && typeof comp === "object") {
        comp.__template = f.template || "";
        comp.__styles = f.styles || [];
        comp.__scoped = !!f.scoped;
        comp.__file = p;
      }
    }
    return m;
  }

  // ---------- HTML template parser ----------
  var VOID_TAGS = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };
  function parseTemplate(src) {
    var pos = 0, len = src.length;
    function skipWs() { while (pos < len && /\s/.test(src.charAt(pos))) pos++; }
    function parseAttrList() {
      var attrs = [], binds = [], events = [], models = [], dirs = [], slotInfo = null, refName = null, vbindObj = null;
      while (pos < len) {
        skipWs();
        if (pos >= len) break;
        var ch = src.charAt(pos);
        if (ch === ">" || (ch === "/" && src.charAt(pos + 1) === ">")) break;
        var ns = pos;
        while (pos < len && !/[\s=/>]/.test(src.charAt(pos))) pos++;
        var name = src.slice(ns, pos);
        if (!name) { pos++; continue; }
        skipWs();
        var hasVal = false, val = "";
        if (src.charAt(pos) === "=") {
          pos++; skipWs(); hasVal = true;
          var q = src.charAt(pos);
          if (q === '"' || q === "'") {
            pos++;
            var vs = pos;
            while (pos < len && src.charAt(pos) !== q) pos++;
            val = src.slice(vs, pos);
            if (src.charAt(pos) === q) pos++;
          } else {
            var vs2 = pos;
            while (pos < len && !/[\s/>]/.test(src.charAt(pos))) pos++;
            val = src.slice(vs2, pos);
          }
        }
        if (name === "v-if" || name === "v-else-if" || name === "v-else" || name === "v-for" || name === "v-show" || name === "v-html" || name === "v-text") {
          dirs.push({ name: name, expr: val });
        } else if (name === "v-bind") {
          vbindObj = val;
        } else if (name.indexOf("v-bind:") === 0 || name.charAt(0) === ":") {
          var bName = name.charAt(0) === ":" ? name.slice(1) : name.slice(7);
          binds.push({ name: bName, expr: val });
        } else if (name.indexOf("v-on:") === 0 || name.charAt(0) === "@") {
          var rawEv = name.charAt(0) === "@" ? name.slice(1) : name.slice(5);
          var ep = rawEv.split(".");
          events.push({ name: ep[0], mods: ep.slice(1), expr: val });
        } else if (name.indexOf("v-model") === 0) {
          var restM = name.slice(7);
          var propName = "modelValue", modStr = restM;
          if (restM.charAt(0) === ":") {
            var dotI = restM.indexOf(".");
            propName = dotI === -1 ? restM.slice(1) : restM.slice(1, dotI);
            modStr = dotI === -1 ? "" : restM.slice(dotI);
          }
          var mMods = modStr.split(".").filter(Boolean);
          models.push({ prop: propName, mods: mMods, expr: val });
        } else if (name.charAt(0) === "#" || name.indexOf("v-slot") === 0) {
          var sName = name.charAt(0) === "#" ? name.slice(1) : (name.indexOf("v-slot:") === 0 ? name.slice(7) : "default");
          slotInfo = { name: sName || "default", paramsExpr: hasVal ? val : null };
        } else if (name === "ref") {
          refName = val;
        } else {
          attrs.push({ name: name, value: hasVal ? val : "" });
        }
      }
      return { attrs: attrs, binds: binds, events: events, models: models, dirs: dirs, slotInfo: slotInfo, refName: refName, vbindObj: vbindObj };
    }

    function parseNodes(stopTag) {
      var out = [];
      while (pos < len) {
        if (stopTag && src.slice(pos, pos + 2) === "</") {
          var ec = src.indexOf(">", pos);
          var cn = src.slice(pos + 2, ec === -1 ? len : ec).trim().toLowerCase();
          if (cn === stopTag.toLowerCase()) return out;
        }
        if (src.slice(pos, pos + 4) === "<!--") {
          var ce = src.indexOf("-->", pos + 4);
          pos = ce === -1 ? len : ce + 3;
          continue;
        }
        if (src.slice(pos, pos + 2) === "</") {
          var ce2 = src.indexOf(">", pos);
          pos = ce2 === -1 ? len : ce2 + 1;
          continue;
        }
        if (src.charAt(pos) === "<" && /[A-Za-z!]/.test(src.charAt(pos + 1))) {
          pos++;
          if (src.charAt(pos) === "!") {
            var ge = src.indexOf(">", pos); pos = ge === -1 ? len : ge + 1; continue;
          }
          var ts = pos;
          while (pos < len && !/[\s/>]/.test(src.charAt(pos))) pos++;
          var tag = src.slice(ts, pos);
          var p = parseAttrList();
          var selfClose = false;
          if (src.slice(pos, pos + 2) === "/>") { selfClose = true; pos += 2; }
          else if (src.charAt(pos) === ">") { pos++; }
          var children = [];
          if (!selfClose && !VOID_TAGS[tag.toLowerCase()]) {
            children = parseNodes(tag);
            if (src.slice(pos, pos + 2) === "</") {
              var ge2 = src.indexOf(">", pos); pos = ge2 === -1 ? len : ge2 + 1;
            }
          }
          out.push({ type: "element", tag: tag, attrs: p.attrs, binds: p.binds, events: p.events, models: p.models, dirs: p.dirs, slotInfo: p.slotInfo, refName: p.refName, vbindObj: p.vbindObj, children: children });
          continue;
        }
        var tStart = pos;
        while (pos < len) {
          if (src.charAt(pos) === "<") break;
          if (src.slice(pos, pos + 2) === "{{") {
            pos += 2;
            var q = null;
            while (pos < len) {
              var cc = src.charAt(pos);
              if (q) { if (cc === "\\") { pos += 2; continue; } if (cc === q) q = null; pos++; continue; }
              if (cc === "'" || cc === '"') { q = cc; pos++; continue; }
              if (src.slice(pos, pos + 2) === "}}") { pos += 2; break; }
              pos++;
            }
            continue;
          }
          pos++;
        }
        if (pos === tStart) pos++;
        var txt = src.slice(tStart, pos);
        if (txt) out.push({ type: "text", value: txt });
      }
      return out;
    }
    return parseNodes(null);
  }

  // ---------- expression evaluation (auto-unwrapping top-level refs!) ----------
  function decodeEntities(s) {
    if (s.indexOf("&") === -1) return s;
    return s.replace(/&(#x?[0-9a-fA-F]+|lt|gt|amp|quot|apos|nbsp|times|mdash|ndash);/g, function (m, k) {
      if (k === "lt") return "<";
      if (k === "gt") return ">";
      if (k === "amp") return "&";
      if (k === "quot") return '"';
      if (k === "apos") return "'";
      if (k === "nbsp") return "\u00a0";
      if (k === "times") return "\u00d7";
      if (k === "mdash") return "\u2014";
      if (k === "ndash") return "\u2013";
      if (k.charAt(0) === "#") {
        var code = k.charAt(1) === "x" || k.charAt(1) === "X" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10);
        return isNaN(code) ? m : String.fromCharCode(code);
      }
      return m;
    });
  }

  function makeScope(ctxObj, locals) {
    return new Proxy(locals || {}, {
      has: function (t, k) {
        if (k === Symbol.unscopables) return false;
        return (k in t) || (ctxObj && k in ctxObj);
      },
      get: function (t, k) {
        if (k in t) { var lv = t[k]; return isRef(lv) ? lv.value : lv; }
        if (ctxObj && k in ctxObj) {
          var v = ctxObj[k];
          return isRef(v) ? v.value : v;
        }
        return undefined;
      },
      set: function (t, k, v) {
        if (k in t) {
          if (isRef(t[k])) t[k].value = v;
          else t[k] = v;
          return true;
        }
        if (ctxObj && k in ctxObj) {
          var cur = ctxObj[k];
          if (isRef(cur)) { cur.value = v; return true; }
          ctxObj[k] = v;
          return true;
        }
        t[k] = v;
        return true;
      },
    });
  }

  function evalExpr(expr, ctxObj, locals) {
    var scope = makeScope(ctxObj, locals);
    var fn = new Function("scope", "with(scope){ return (" + expr + "); }");
    return fn(scope);
  }
  function execStmt(stmt, ctxObj, locals) {
    var scope = makeScope(ctxObj, locals);
    var fn = new Function("scope", "with(scope){ " + stmt + "; }");
    return fn(scope);
  }
  function evalInterpolated(str, ctxObj, locals) {
    if (str.indexOf("{{") === -1) return str;
    return str.replace(/\{\{([\s\S]*?)\}\}/g, function (_, e) {
      var v = evalExpr(e.trim(), ctxObj, locals);
      if (v === null || v === undefined) return "";
      return typeof v === "object" ? JSON.stringify(v, null, 2) : String(v);
    });
  }
  function resolveTwoWay(expr, ctxObj, locals) {
    var parts = expr.split(".");
    var rootName = parts[0].trim();
    if (parts.length === 1) {
      return {
        get: function () {
          if (locals && rootName in locals) return unref(locals[rootName]);
          return unref(ctxObj[rootName]);
        },
        set: function (v) {
          if (locals && rootName in locals) {
            if (isRef(locals[rootName])) locals[rootName].value = v;
            else locals[rootName] = v;
            return;
          }
          if (ctxObj && rootName in ctxObj) {
            if (isRef(ctxObj[rootName])) ctxObj[rootName].value = v;
            else ctxObj[rootName] = v;
          }
        },
      };
    }
    var target = (locals && rootName in locals) ? unref(locals[rootName]) : unref(ctxObj[rootName]);
    for (var i = 1; i < parts.length - 1; i++) {
      target = unref(target[parts[i].trim()]);
      if (!target) return null;
    }
    var key = parts[parts.length - 1].trim();
    return {
      get: function () { return unref(target[key]); },
      set: function (v) {
        if (isRef(target[key])) target[key].value = v;
        else target[key] = v;
      },
    };
  }

  // ---------- styles ----------
  var styleTags = [];
  function clearStyles() { styleTags.forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); }); styleTags = []; }
  function scopeCss(css, attr) {
    return css.replace(/([^{}@]+)\{/g, function (match, selList) {
      var scopedSels = selList.split(",").map(function (s) {
        s = s.trim();
        if (!s) return s;
        return s + "[" + attr + "]";
      }).join(", ");
      return scopedSels + " {";
    });
  }
  function ensureComponentResources(compDef) {
    if (!compDef.__ast) compDef.__ast = parseTemplate(compDef.__template || "");
    if (!compDef.__scopeAttr) {
      compDef.__scopeAttr = "data-v-cq" + (compScopeId++);
      var cssList = compDef.__styles || [];
      if (cssList.length) {
        var text = cssList.map(function (c) { return compDef.__scoped ? scopeCss(c, compDef.__scopeAttr) : c; }).join("\n");
        var st = doc.createElement("style");
        st.setAttribute("data-cq-vue-css", compDef.__scopeAttr);
        st.textContent = text;
        doc.head.appendChild(st);
        styleTags.push(st);
      }
    }
  }

  function toKebab(s) { return s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(); }
  function toCamel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }
  function buildComponentLookup(ctxObj, app) {
    var map = {};
    function reg(name, c) {
      if (c && (typeof c === "object" || typeof c === "function") && (c.__template !== undefined || typeof c.setup === "function" || c.__isRouterView || c.__isRouterLink)) {
        map[name] = c;
        map[name.toLowerCase()] = c;
        map[toKebab(name)] = c;
      }
    }
    if (app && app.globalComponents) Object.keys(app.globalComponents).forEach(function (k) { reg(k, app.globalComponents[k]); });
    if (ctxObj) Object.keys(ctxObj).forEach(function (k) { reg(k, ctxObj[k]); });
    return map;
  }

  function resolvePropsObject(compDef, rawProps) {
    var out = {};
    var def = compDef.props;
    var allowed = null;
    if (Array.isArray(def)) {
      allowed = {};
      def.forEach(function (k) { allowed[k] = true; });
    } else if (def && typeof def === "object") {
      allowed = def;
    }
    Object.keys(rawProps).forEach(function (k) {
      var camel = toCamel(k);
      if (!allowed || (k in allowed) || (camel in allowed)) {
        out[camel] = rawProps[k];
      }
    });
    if (def && typeof def === "object" && !Array.isArray(def)) {
      Object.keys(def).forEach(function (k) {
        if (!(k in out) || out[k] === undefined) {
          var spec = def[k];
          if (spec && typeof spec === "object" && "default" in spec) {
            out[k] = typeof spec.default === "function" ? spec.default() : spec.default;
          }
        }
      });
    }
    return { props: out, fallthrough: allowed ? Object.keys(rawProps).filter(function (k) { return !(toCamel(k) in allowed) && !(k in allowed); }) : [] };
  }

  // ---------- app & component mounting ----------
  function mountApp(rootEl) {
    var app = {
      disposed: false,
      rendering: false,
      cleanups: [],
      provides: new Map(),
      globalComponents: {},
      _postCbs: [],
      scheduleRender: function () {},
      flushSync: function () {},
      destroy: function () {},
    };
    activeApp = app;

    // Load modules
    appInstanceConfig = null;
    routerRoutes = [];
    currentUrl = "/";
    historyStack = ["/"];
    routeState.path = "/";
    routeState.fullPath = "/";
    routeState.params = {};
    routeState.query = {};

    var fileNames = Object.keys(files);
    if (files["main.js"]) loadModule("main.js");
    else if (files["main.ts"]) loadModule("main.ts");

    var RootComp = appInstanceConfig ? appInstanceConfig._rootComp : null;
    if (appInstanceConfig) {
      Object.assign(app.globalComponents, appInstanceConfig.globalComponents);
      appInstanceConfig.provides.forEach(function (v, k) { app.provides.set(k, v); });
    }
    if (!RootComp) {
      var entry = files["App.vue"] ? "App.vue" : fileNames.filter(function (n) { return /\.vue$/.test(n); })[0];
      if (!entry) throw new Error("No root Vue component found. Create App.vue.");
      var mod = loadModule(entry).exports;
      RootComp = mod && (mod.default || mod);
    }

    var allMounts = new Set();
    var renderQueued = false;

    function createComponentMount(compDef, hostEl, initialRawProps, parentMount) {
      ensureComponentResources(compDef);
      var mount = {
        compDef: compDef,
        hostEl: hostEl,
        parent: parentMount || null,
        provides: new Map(),
        mountedCbs: [],
        unmountedCbs: [],
        updatedCbs: [],
        cleanups: [],
        slots: {},
        rawProps: initialRawProps || {},
        eventHandlers: {},
        childMounts: {},
        exposed: null,
        destroyed: false,
        mounted: false,
        _uncontrolled: [],
        _onceFired: {},
      };
      allMounts.add(mount);

      var resolved0 = resolvePropsObject(compDef, mount.rawProps);
      var propsProxy = reactive(Object.assign({}, resolved0.props));
      var ctxObj = {};
      var emitFn = function (evName) {
        var args = Array.prototype.slice.call(arguments, 1);
        var h = mount.eventHandlers[evName] || mount.eventHandlers[toKebab(evName)];
        if (h) h.apply(null, args);
      };
      var setupCtx = {
        emit: emitFn,
        expose: function (obj) { mount.exposed = obj; },
        attrs: {},
        slots: mount.slots,
      };

      var prevMount = activeMount;
      activeMount = mount;
      try {
        if (typeof compDef.setup === "function") {
          ctxObj = compDef.setup(propsProxy, setupCtx) || {};
        } else if (typeof compDef.data === "function") {
          var d = reactive(compDef.data() || {});
          ctxObj = d;
          if (compDef.methods) Object.keys(compDef.methods).forEach(function (mk) { ctxObj[mk] = compDef.methods[mk].bind(d); });
        }
      } finally {
        activeMount = prevMount;
      }

      var compLookup = buildComponentLookup(ctxObj, app);
      var activeRouteMount = null;
      var activeRouteKey = null;

      mount.updateProps = function (newRawProps, handlers, slots) {
        mount.rawProps = newRawProps || {};
        mount.eventHandlers = handlers || {};
        mount.slots = slots || {};
        var res = resolvePropsObject(compDef, mount.rawProps);
        Object.keys(res.props).forEach(function (k) {
          if (!Object.is(propsProxy[k], res.props[k])) propsProxy[k] = res.props[k];
        });
      };

      mount.render = function () {
        if (mount.destroyed) return;
        var targetHost = mount.hostEl;
        var active = doc.activeElement;
        var focusSnap = null;
        if (active && targetHost.contains(active) && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT")) {
          var sameTag = Array.prototype.slice.call(targetHost.querySelectorAll(active.tagName));
          focusSnap = { tag: active.tagName, name: active.getAttribute("name"), id: active.getAttribute("id"), idx: sameTag.indexOf(active), selStart: active.selectionStart, selEnd: active.selectionEnd };
        }
        var prevByNk = {};
        mount._uncontrolled.forEach(function (u) { prevByNk[u.__cqNk] = { value: u.value, checked: u.checked }; });
        mount._uncontrolled = [];
        var seenChildKeys = {};
        var frag = doc.createDocumentFragment();
        var routerViewHost = null;
        var refTargets = {};

        function evalDir(node, dirName) {
          for (var di = 0; di < node.dirs.length; di++) if (node.dirs[di].name === dirName) return node.dirs[di];
          return null;
        }

        function renderNodes(nodes, parentDom, locals, keyPrefix) {
          var ifState = null; // tracks active v-if / v-else-if chain across siblings
          for (var i = 0; i < nodes.length; i++) {
            var n = nodes[i];
            var nk = keyPrefix + "." + i;

            if (n.type === "text") {
              if (n.value.trim() !== "") ifState = null;
              var txt = decodeEntities(evalInterpolated(n.value, ctxObj, locals));
              parentDom.appendChild(doc.createTextNode(txt));
              continue;
            }
            if (n.type === "element") {
              // Handle v-if / v-else-if / v-else chain
              var vIf = evalDir(n, "v-if");
              var vElseIf = evalDir(n, "v-else-if");
              var vElse = evalDir(n, "v-else");
              if (vIf) {
                var ok = !!evalExpr(vIf.expr, ctxObj, locals);
                ifState = ok ? "matched" : "open";
                if (!ok) continue;
              } else if (vElseIf) {
                if (ifState === "matched") continue;
                var ok2 = !!evalExpr(vElseIf.expr, ctxObj, locals);
                if (ok2) ifState = "matched";
                if (!ok2) continue;
              } else if (vElse) {
                if (ifState === "matched") { ifState = null; continue; }
                ifState = null;
              } else {
                ifState = null;
              }

              // Handle v-for
              var vFor = evalDir(n, "v-for");
              if (vFor) {
                (function (n, nk, vFor) {
                  var fm = /^\s*(?:\(([^)]+)\)|([A-Za-z_$][\w$]*))\s+(?:in|of)\s+([\s\S]+)$/.exec(vFor.expr);
                  if (!fm) return;
                  var vars = (fm[1] || fm[2]).split(",").map(function (s) { return s.trim(); });
                  var srcVal = evalExpr(fm[3].trim(), ctxObj, locals);
                  var entries = [];
                  if (typeof srcVal === "number") {
                    for (var ri = 1; ri <= srcVal; ri++) entries.push([ri, ri - 1]);
                  } else if (Array.isArray(srcVal)) {
                    for (var ai = 0; ai < srcVal.length; ai++) entries.push([srcVal[ai], ai]);
                  } else if (srcVal && typeof srcVal === "object") {
                    Object.keys(srcVal).forEach(function (okKey, oi) { entries.push([srcVal[okKey], okKey, oi]); });
                  }
                  var keyBind = n.binds.filter(function (b) { return b.name === "key"; })[0];
                  var stripped = Object.assign({}, n, { dirs: n.dirs.filter(function (d) { return d !== vFor && d.name !== "v-if" && d.name !== "v-else-if" && d.name !== "v-else"; }) });
                  for (var ei = 0; ei < entries.length; ei++) {
                    var loopLocals = Object.assign({}, locals);
                    loopLocals[vars[0]] = entries[ei][0];
                    if (vars[1]) loopLocals[vars[1]] = entries[ei][1];
                    if (vars[2]) loopLocals[vars[2]] = entries[ei][2];
                    var tk = keyBind ? evalExpr(keyBind.expr, ctxObj, loopLocals) : ei;
                    renderSingleElement(stripped, parentDom, loopLocals, nk + "f[" + String(tk) + "]");
                  }
                })(n, nk, vFor);
                continue;
              }

              renderSingleElement(n, parentDom, locals, nk);
            }
          }
        }

        function renderSingleElement(n, parentDom, locals, nk) {
          var tag = n.tag;
          var tagLower = tag.toLowerCase();

          // <template> fragment wrapper
          if (tagLower === "template") {
            renderNodes(n.children, parentDom, locals, nk);
            return;
          }

          // <slot>
          if (tagLower === "slot") {
            var slotNameAttr = n.attrs.filter(function (a) { return a.name === "name"; })[0];
            var slotName = slotNameAttr ? slotNameAttr.value : "default";
            var slotFn = mount.slots[slotName];
            if (slotFn) {
              var slotProps = {};
              n.binds.forEach(function (b) { if (b.name !== "name") slotProps[toCamel(b.name)] = evalExpr(b.expr, ctxObj, locals); });
              var renderedNodes = slotFn(slotProps);
              renderedNodes.forEach(function (rn) { parentDom.appendChild(rn); });
            } else {
              renderNodes(n.children, parentDom, locals, nk + "fb");
            }
            return;
          }

          // Dynamic <component :is="...">
          if (tagLower === "component") {
            var isBind = n.binds.filter(function (b) { return b.name === "is"; })[0];
            var isAttr = n.attrs.filter(function (a) { return a.name === "is"; })[0];
            var target = isBind ? evalExpr(isBind.expr, ctxObj, locals) : (isAttr ? isAttr.value : null);
            if (!target) return;
            if (typeof target === "string") {
              var foundComp = compLookup[target] || compLookup[target.toLowerCase()];
              if (foundComp) { renderChildComponent(foundComp, target, n, parentDom, locals, nk); return; }
              tag = target; tagLower = target.toLowerCase();
            } else {
              renderChildComponent(target, target.name || "dyn-comp", n, parentDom, locals, nk);
              return;
            }
          }

          // <router-view> / <RouterView>
          if (tagLower === "router-view" || compLookup[tag] === RouterView || compLookup[tagLower] === RouterView) {
            var rvBox = doc.createElement("div");
            rvBox.setAttribute("data-cq-router-view", "");
            parentDom.appendChild(rvBox);
            routerViewHost = rvBox;
            return;
          }

          // <router-link> / <RouterLink>
          if (tagLower === "router-link" || compLookup[tag] === RouterLink || compLookup[tagLower] === RouterLink) {
            var toAttr = n.attrs.filter(function (a) { return a.name === "to"; })[0];
            var toBind = n.binds.filter(function (b) { return b.name === "to"; })[0];
            var rawTo = toBind ? evalExpr(toBind.expr, ctxObj, locals) : (toAttr ? toAttr.value : "/");
            var href = typeof rawTo === "string" ? rawTo : (rawTo && rawTo.path) || "/";
            var aEl = doc.createElement("a");
            if (compDef.__scopeAttr) aEl.setAttribute(compDef.__scopeAttr, "");
            aEl.setAttribute("href", href);
            n.attrs.forEach(function (a) { if (a.name !== "to") aEl.setAttribute(a.name, a.value); });
            var curPath = currentUrl.split("?")[0];
            if (curPath === href) aEl.classList.add("router-link-exact-active", "router-link-active");
            else if (href !== "/" && curPath.indexOf(href + "/") === 0) aEl.classList.add("router-link-active");
            aEl.addEventListener("click", function (e) {
              if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              routerApi.push(href);
            });
            renderNodes(n.children, aEl, locals, nk);
            parentDom.appendChild(aEl);
            return;
          }

          // Child Vue component?
          var ChildComp = compLookup[tag] || compLookup[tagLower];
          if (ChildComp && !ChildComp.__isRouterView && !ChildComp.__isRouterLink) {
            renderChildComponent(ChildComp, tag, n, parentDom, locals, nk);
            return;
          }

          // Standard DOM element
          var el = doc.createElement(tag);
          if (compDef.__scopeAttr) el.setAttribute(compDef.__scopeAttr, "");
          var isControlled = false;

          n.attrs.forEach(function (a) {
            if (a.name === "value" || a.name === "checked") isControlled = true;
            el.setAttribute(a.name, a.value);
          });

          if (n.vbindObj) {
            var objVal = evalExpr(n.vbindObj, ctxObj, locals) || {};
            Object.keys(objVal).forEach(function (k) { applyDomProp(el, k, objVal[k]); });
          }

          n.binds.forEach(function (b) {
            if (b.name === "key") return;
            var bv = evalExpr(b.expr, ctxObj, locals);
            if (b.name === "value" || b.name === "checked") isControlled = true;
            applyDomProp(el, b.name, bv);
          });

          // v-show / v-html / v-text
          var vShow = evalDir(n, "v-show");
          if (vShow) {
            el.style.display = evalExpr(vShow.expr, ctxObj, locals) ? "" : "none";
          }
          var vHtml = evalDir(n, "v-html");
          var vText = evalDir(n, "v-text");

          // v-model
          n.models.forEach(function (m) {
            isControlled = true;
            var acc = resolveTwoWay(m.expr, ctxObj, locals);
            if (!acc) return;
            var cur = acc.get();
            var isTrim = m.mods.indexOf("trim") !== -1;
            var isNum = m.mods.indexOf("number") !== -1 || el.type === "number";
            var isLazy = m.mods.indexOf("lazy") !== -1;
            if (el.type === "checkbox") {
              if (Array.isArray(cur)) {
                el.checked = cur.indexOf(el.value) !== -1;
                el.addEventListener("change", function () {
                  var arr = acc.get() || [];
                  var next = el.checked ? arr.concat([el.value]) : arr.filter(function (x) { return x !== el.value; });
                  acc.set(next);
                  app.flushSync();
                });
              } else {
                el.checked = !!cur;
                el.addEventListener("change", function () { acc.set(!!el.checked); app.flushSync(); });
              }
            } else if (el.type === "radio") {
              el.checked = cur === el.value;
              el.addEventListener("change", function () { if (el.checked) { acc.set(el.value); app.flushSync(); } });
            } else {
              el.value = cur == null ? "" : String(cur);
              var evName = el.tagName === "SELECT" || isLazy ? "change" : "input";
              el.addEventListener(evName, function () {
                var v = el.value;
                if (isTrim) v = v.trim();
                if (isNum && v !== "" && !isNaN(Number(v))) v = Number(v);
                acc.set(v);
                app.flushSync();
              });
            }
          });

          if (!isControlled && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")) {
            el.__cqNk = nk;
            mount._uncontrolled.push(el);
            if (nk in prevByNk) { el.value = prevByNk[nk].value; el.checked = prevByNk[nk].checked; }
          }

          if (n.refName) refTargets[n.refName] = el;

          // Events
          n.events.forEach(function (ev) {
            var onceKey = nk + ":" + ev.name + ":" + ev.expr;
            el.addEventListener(ev.name, function (e) {
              if (ev.mods.indexOf("once") !== -1 && mount._onceFired[onceKey]) return;
              if (ev.mods.indexOf("self") !== -1 && e.target !== el) return;
              if (ev.mods.indexOf("enter") !== -1 && e.key !== "Enter") return;
              if (ev.mods.indexOf("esc") !== -1 && e.key !== "Escape") return;
              if (ev.mods.indexOf("tab") !== -1 && e.key !== "Tab") return;
              if (ev.mods.indexOf("space") !== -1 && e.key !== " ") return;
              if (ev.mods.indexOf("prevent") !== -1 && e.preventDefault) e.preventDefault();
              if (ev.mods.indexOf("stop") !== -1 && e.stopPropagation) e.stopPropagation();
              if (ev.mods.indexOf("once") !== -1) mount._onceFired[onceKey] = true;
              var l2 = Object.assign({}, locals, { $event: e });
              var expr = ev.expr.trim();
              if (expr) {
                if (/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/.test(expr)) {
                  var fn = evalExpr(expr, ctxObj, l2);
                  if (typeof fn === "function") fn(e);
                  else execStmt(expr, ctxObj, l2);
                } else {
                  execStmt(expr, ctxObj, l2);
                }
              }
              app.flushSync();
            });
          });

          if (vHtml) el.innerHTML = String(evalExpr(vHtml.expr, ctxObj, locals) || "");
          else if (vText) el.textContent = String(evalExpr(vText.expr, ctxObj, locals) ?? "");
          else renderNodes(n.children, el, locals, nk);

          parentDom.appendChild(el);
        }

        function renderChildComponent(ChildComp, tag, n, parentDom, locals, nk) {
          var cHost = doc.createElement("div");
          cHost.setAttribute("data-cq-comp", tag);
          var rawProps = {};
          var handlers = {};
          n.attrs.forEach(function (a) { rawProps[a.name] = a.value; });
          if (n.vbindObj) Object.assign(rawProps, evalExpr(n.vbindObj, ctxObj, locals) || {});
          n.binds.forEach(function (b) { if (b.name !== "key") rawProps[b.name] = evalExpr(b.expr, ctxObj, locals); });
          n.events.forEach(function (ev) {
            handlers[ev.name] = function () {
              var val = arguments[0];
              var l2 = Object.assign({}, locals, { $event: val });
              var expr = ev.expr.trim();
              if (/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/.test(expr)) {
                var fn = evalExpr(expr, ctxObj, l2);
                if (typeof fn === "function") fn.apply(null, arguments);
                else execStmt(expr, ctxObj, l2);
              } else {
                execStmt(expr, ctxObj, l2);
              }
              app.flushSync();
            };
          });
          n.models.forEach(function (m) {
            var acc = resolveTwoWay(m.expr, ctxObj, locals);
            if (acc) {
              rawProps[m.prop] = acc.get();
              handlers["update:" + m.prop] = function (val) { acc.set(val); app.flushSync(); };
            }
          });

          // Build slots map from child AST nodes
          var slots = {};
          var defaultChildren = [];
          n.children.forEach(function (ch) {
            if (ch.type === "element" && ch.tag.toLowerCase() === "template" && ch.slotInfo) {
              (function (slotNode, sInfo) {
                slots[sInfo.name] = function (slotProps) {
                  var sLocals = Object.assign({}, locals);
                  if (sInfo.paramsExpr) {
                    var pm = sInfo.paramsExpr.trim();
                    if (pm.charAt(0) === "{") {
                      pm.slice(1, -1).split(",").forEach(function (seg) {
                        var k = seg.trim().split(":")[0].trim();
                        if (k) sLocals[k] = slotProps[k];
                      });
                    } else {
                      sLocals[pm] = slotProps;
                    }
                  }
                  var f = doc.createDocumentFragment();
                  renderNodes(slotNode.children, f, sLocals, nk + "sl" + sInfo.name);
                  return Array.prototype.slice.call(f.childNodes);
                };
              })(ch, ch.slotInfo);
            } else {
              defaultChildren.push(ch);
            }
          });
          var hasDefaultContent = defaultChildren.some(function (ch) { return ch.type !== "text" || ch.value.trim() !== ""; });
          if (hasDefaultContent) {
            slots["default"] = function () {
              var f = doc.createDocumentFragment();
              renderNodes(defaultChildren, f, locals, nk + "slDef");
              return Array.prototype.slice.call(f.childNodes);
            };
          }

          var childKey = nk + ":" + (ChildComp.__file || tag);
          seenChildKeys[childKey] = true;
          var cm = mount.childMounts[childKey];
          if (!cm) { cm = createComponentMount(ChildComp, cHost, rawProps, mount); mount.childMounts[childKey] = cm; }
          else { cm.hostEl = cHost; }
          cm.updateProps(rawProps, handlers, slots);
          cm.render();
          if (n.refName) refTargets[n.refName] = cm.exposed || cm.hostEl;
          parentDom.appendChild(cHost);
        }

        function applyDomProp(el, name, val) {
          if (name === "class") {
            var base = el.getAttribute("class") || "";
            var extra = [];
            if (typeof val === "string") extra.push(val);
            else if (Array.isArray(val)) val.forEach(function (x) { if (typeof x === "string") extra.push(x); else if (x && typeof x === "object") Object.keys(x).forEach(function (k) { if (x[k]) extra.push(k); }); });
            else if (val && typeof val === "object") Object.keys(val).forEach(function (k) { if (val[k]) extra.push(k); });
            el.className = [base, extra.join(" ")].filter(Boolean).join(" ");
          } else if (name === "style") {
            if (typeof val === "string") el.setAttribute("style", val);
            else if (val && typeof val === "object") Object.keys(val).forEach(function (k) { el.style[toCamel(k)] = val[k]; });
          } else if (name === "disabled" || name === "checked" || name === "hidden" || name === "selected" || name === "readOnly" || name === "required") {
            el[name] = !!val;
            if (val) el.setAttribute(name.toLowerCase(), ""); else el.removeAttribute(name.toLowerCase());
          } else if (name === "value") {
            el.value = val == null ? "" : String(val);
          } else if (val === null || val === undefined || val === false) {
            el.removeAttribute(name);
          } else {
            el.setAttribute(name, val === true ? "" : String(val));
          }
        }

        renderNodes(compDef.__ast, frag, {}, "r");
        Object.keys(mount.childMounts).forEach(function (k) {
          if (!seenChildKeys[k]) { mount.childMounts[k].destroy(); delete mount.childMounts[k]; }
        });

        targetHost.innerHTML = "";
        targetHost.appendChild(frag);

        // Assign template refs (e.g. const inputEl = ref(null) with ref="inputEl")
        Object.keys(refTargets).forEach(function (rn) {
          if (ctxObj && isRef(ctxObj[rn])) ctxObj[rn].value = refTargets[rn];
        });

        // Render <router-view> if present
        if (routerViewHost && routerRoutes.length) {
          var m = matchRoute(currentUrl.split("?")[0], routerRoutes);
          if (m && m.route.component) {
            var qStr = currentUrl.indexOf("?") !== -1 ? currentUrl.slice(currentUrl.indexOf("?") + 1) : "";
            var qp = {};
            new URLSearchParams(qStr).forEach(function (v, k) { qp[k] = v; });
            routeState.path = currentUrl.split("?")[0];
            routeState.fullPath = currentUrl;
            routeState.params = m.params;
            routeState.query = qp;
            var rKey = (m.route.component.__file || m.route.path) + ":" + currentUrl;
            if (!activeRouteMount || activeRouteKey !== rKey) {
              if (activeRouteMount) activeRouteMount.destroy();
              var rHost = doc.createElement("div");
              activeRouteKey = rKey;
              activeRouteMount = createComponentMount(m.route.component, rHost, m.route.props ? m.params : {}, mount);
            }
            activeRouteMount.render();
            routerViewHost.appendChild(activeRouteMount.hostEl);
          }
        }

        if (!mount.mounted) {
          mount.mounted = true;
          mount.mountedCbs.forEach(function (cb) { app._postCbs.push(cb); });
        } else {
          mount.updatedCbs.forEach(function (cb) { app._postCbs.push(cb); });
        }

        if (focusSnap) {
          var target = focusSnap.id ? targetHost.querySelector("#" + focusSnap.id) : null;
          if (!target && focusSnap.name) target = targetHost.querySelector(focusSnap.tag + '[name="' + focusSnap.name + '"]');
          if (!target && focusSnap.idx >= 0) target = targetHost.querySelectorAll(focusSnap.tag)[focusSnap.idx];
          if (target && typeof target.focus === "function") {
            target.focus();
            if (focusSnap.selStart !== null && typeof target.setSelectionRange === "function") {
              try { target.setSelectionRange(focusSnap.selStart, focusSnap.selEnd); } catch (e) {}
            }
          }
        }
      };

      mount.destroy = function () {
        if (mount.destroyed) return;
        mount.destroyed = true;
        if (activeRouteMount) activeRouteMount.destroy();
        Object.keys(mount.childMounts).forEach(function (k) { mount.childMounts[k].destroy(); });
        mount.cleanups.forEach(function (fn) { fn(); });
        mount.unmountedCbs.forEach(function (cb) { cb(); });
      };

      return mount;
    }

    var rootHost = doc.createElement("div");
    rootHost.id = "app";
    rootEl.innerHTML = "";
    rootEl.appendChild(rootHost);
    var rootMount = createComponentMount(RootComp, rootHost, {}, null);

    var renderTracker = { notify: function () { scheduleRender(); } };
    function renderCycle() {
      if (app.disposed) return;
      app.rendering = true;
      var prev = activeTracker;
      activeTracker = renderTracker;
      try { rootMount.render(); } finally { activeTracker = prev; app.rendering = false; }
      while (app._postCbs.length) {
        var cbs = app._postCbs.splice(0);
        cbs.forEach(function (cb) { cb(); });
      }
      flushWatchers();
    }
    app.flushSync = function () {
      renderQueued = false;
      renderCycle();
    };
    app.scheduleRender = function () {
      if (renderQueued || app.disposed) return;
      renderQueued = true;
      Promise.resolve().then(function () {
        if (!renderQueued || app.disposed) return;
        renderQueued = false;
        renderCycle();
      });
    };
    app.destroy = function () {
      app.disposed = true;
      app.cleanups.forEach(function (fn) { fn(); });
      allMounts.forEach(function (m) { m.destroy(); });
      allMounts.clear();
    };

    navigateTo = function (href, replace) {
      var u = new URL(href, ORIGIN + currentUrl);
      currentUrl = u.pathname + u.search;
      if (!replace) historyStack.push(currentUrl);
      if (chrome) chrome.setUrl(currentUrl);
      app.flushSync();
      return settle();
    };
    if (chrome) {
      chrome.setUrl(currentUrl);
      chrome.onNavigate(function (where) {
        if (where === "back") routerApi.back();
        else navigateTo(where);
      });
    }

    renderCycle();
    return { app: app, rootMount: rootMount };
  }

  // ---------- test execution ----------
  var container = doc.getElementById("root");
  function freshContainer() {
    var fresh = doc.createElement("div");
    fresh.id = "root";
    container.parentNode.replaceChild(fresh, container);
    container = fresh;
    return fresh;
  }
  function runSingleBoot() {
    clearStyles();
    moduleCache = {};
    pendingWatchers = [];
    return mountApp(freshContainer());
  }

  var initialError = null;
  var initialApp = null;
  try {
    initialApp = runSingleBoot();
  } catch (e) {
    initialError = errmsg(e);
  }
  var outText = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
  if (initialApp) {
    var savedSink = sink;
    sink = { push: function () {} };
    initialApp.app.destroy();
    sink = savedSink;
    initialApp = null;
  }

  function toRegex(s) {
    var m = /^\/(.*)\/([a-z]*)$/.exec(s);
    return m ? new RegExp(m[1], m[2]) : new RegExp(s);
  }

  function makeHelpers() {
    function $(sel) { return container.querySelector(sel); }
    function $$(sel) { return Array.prototype.slice.call(container.querySelectorAll(sel)); }
    function getText(sel) {
      var el = sel ? $(sel) : container;
      return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "";
    }
    function elOf(t) { return typeof t === "string" ? $(t) : t; }
    function click(t) {
      var el = elOf(t);
      if (!el) throw new Error("Nothing matches " + t);
      if (typeof el.click === "function") el.click();
      else el.dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
      return settle();
    }
    function type(t, val) {
      var el = elOf(t);
      if (!el) throw new Error("Nothing matches " + t);
      var proto = el.tagName === "TEXTAREA" ? win.HTMLTextAreaElement.prototype : el.tagName === "SELECT" ? win.HTMLSelectElement.prototype : win.HTMLInputElement.prototype;
      var desc = proto && Object.getOwnPropertyDescriptor(proto, "value");
      if (desc && desc.set) desc.set.call(el, String(val)); else el.value = String(val);
      el.dispatchEvent(new win.Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
      el.dispatchEvent(new win.Event("change", { bubbles: true }));
      el.dispatchEvent(new win.Event("blur", { bubbles: true }));
      return settle();
    }
    function submit(t) {
      var el = elOf(t || "form");
      if (!el) throw new Error("No form matches " + t);
      el.dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true }));
      return settle();
    }
    function keydown(t, key) {
      var el = elOf(t);
      if (!el) throw new Error("Nothing matches " + t);
      el.dispatchEvent(new win.KeyboardEvent("keydown", { key: key, bubbles: true, cancelable: true }));
      return settle();
    }
    return {
      $: $, $$: $$, text: getText, $text: getText,
      $attr: function (sel, name) { var el = $(sel); return el ? el.getAttribute(name) : null; },
      $count: function (sel) { return $$(sel).length; },
      $click: click, $type: type, $submit: submit, $keydown: keydown,
      $wait: function (ms) { return tick(ms); },
      $visit: function (path) { return navigateTo(path); },
      $path: function () { return currentUrl.split("?")[0]; },
      $url: function () { return currentUrl; },
      $logs: function () { return logs.slice(); },
      $html: function () { return container.innerHTML; },
      $exports: function (file) { return loadModule(file.replace(/^\.?\//, "")).exports; },
    };
  }

  var results = [];
  var chain = Promise.resolve();
  tests.forEach(function (t) {
    chain = chain.then(function () {
      if (t.type === "code") { results.push({ name: t.name, passed: toRegex(t.value).test(source) }); return; }
      if (t.type === "nocode") { results.push({ name: t.name, passed: !toRegex(t.value).test(source) }); return; }
      if (initialError) { results.push({ name: t.name, passed: false, message: initialError }); return; }
      if (t.type === "output") {
        var exp = String(t.value).replace(/\\n/g, "\n").trim();
        results.push({ name: t.name, passed: outText === exp, message: outText === exp ? undefined : "Expected output:\n" + exp });
        return;
      }
      if (t.type === "includes") {
        var exp2 = String(t.value).replace(/\\n/g, "\n").trim();
        results.push({ name: t.name, passed: outText.indexOf(exp2) !== -1 });
        return;
      }
      if (t.type === "expr") {
        var boot;
        try { boot = runSingleBoot(); }
        catch (e) { results.push({ name: t.name, passed: false, message: errmsg(e) }); return; }
        var h = makeHelpers();
        var names = Object.keys(h);
        var vals = names.map(function (k) { return h[k]; });
        var fn = new Function(names.join(","), '"use strict"; return (async function(){ return (' + t.value + '); })();');
        return settle().then(function () { return fn.apply(null, vals); }).then(function (ok) {
          results.push({ name: t.name, passed: !!ok });
          boot.app.destroy();
        }, function (e) {
          results.push({ name: t.name, passed: false, message: errmsg(e) });
          boot.app.destroy();
        });
      }
      results.push({ name: t.name, passed: false, message: "Unknown test type" });
    });
  });

  return chain.then(function () {
    var liveBoot = null;
    function start(onLog) {
      if (initialError) return Promise.resolve();
      sink = { push: function (line) { onLog(line); } };
      try { liveBoot = runSingleBoot(); return settle(); }
      catch (e) { onLog(errmsg(e)); return Promise.resolve(); }
    }
    function unmount() {
      if (liveBoot) { liveBoot.app.destroy(); liveBoot = null; }
      restoreConsole();
    }
    return { logs: logs, error: initialError, results: results, start: start, unmount: unmount };
  });
}
`;

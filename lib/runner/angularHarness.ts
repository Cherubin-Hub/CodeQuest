/**
 * Plain-JS source of the Angular lesson runner: a standalone-component Angular simulation
 * (decorators, signals, computed, effect, control flow @if/@for/@switch, property/event/two-way
 * binding, pipes, DI & services, lifecycle hooks, template & reactive forms, and router).
 * Runs inside the sandboxed preview iframe (lib/runner/angularSandbox.ts) and in the content
 * checker on jsdom (scripts/verify-content.ts), so lessons are graded identically everywhere.
 *
 * Kept as a string so it ships verbatim into the iframe. No backticks or dollar-brace inside.
 *
 *   __cq_angular_run(env, files, source, tests) -> Promise<{ logs, error, results, start, unmount }>
 *
 * env:   { ts, document, window, chrome? }
 * files: [{ name, content, learner }] from splitFiles(...)
 */
export const ANGULAR_RUNNER = String.raw`
function __cq_angular_run(env, inputFiles, source, tests) {
  var ts = env.ts;
  var doc = env.document, win = env.window;
  var chrome = env.chrome || null;
  var ORIGIN = "http://localhost:4200";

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

  // ---------- metadata shim for TypeScript decorators ----------
  var metaStore = new WeakMap();
  var savedReflectMeta = typeof Reflect !== "undefined" ? Reflect.metadata : undefined;
  var savedReflectGetMeta = typeof Reflect !== "undefined" ? Reflect.getMetadata : undefined;
  if (typeof Reflect !== "undefined") {
    Reflect.metadata = function (k, v) {
      return function (target) {
        var m = metaStore.get(target);
        if (!m) { m = {}; metaStore.set(target, m); }
        m[k] = v;
      };
    };
    Reflect.getMetadata = function (k, target) {
      var m = metaStore.get(target);
      return m ? m[k] : undefined;
    };
  }
  function restoreReflect() {
    if (typeof Reflect !== "undefined") {
      if (savedReflectMeta === undefined) delete Reflect.metadata; else Reflect.metadata = savedReflectMeta;
      if (savedReflectGetMeta === undefined) delete Reflect.getMetadata; else Reflect.getMetadata = savedReflectGetMeta;
    }
  }

  // ---------- files + TypeScript compilation ----------
  var files = {};
  inputFiles.forEach(function (f) { files[f.name.replace(/^\.?\//, "")] = { name: f.name.replace(/^\.?\//, ""), content: f.content, learner: f.learner }; });

  function normalize(p) {
    var out = [];
    p.split("/").forEach(function (s) { if (!s || s === ".") return; if (s === "..") out.pop(); else out.push(s); });
    return out.join("/");
  }
  function dirname(p) { var i = p.lastIndexOf("/"); return i === -1 ? "" : p.slice(0, i); }
  var EXTS = ["", ".ts", ".js", ".json", "/index.ts", "/index.js"];
  function resolveFile(from, req) {
    var base;
    if (req.indexOf("@/") === 0) base = normalize(req.slice(2));
    else if (/^\.{1,2}\//.test(req)) base = normalize(dirname(from) + "/" + req);
    else if (req.charAt(0) === "/") base = normalize(req);
    else return null;
    for (var i = 0; i < EXTS.length; i++) if (files[base + EXTS[i]]) return base + EXTS[i];
    return null;
  }

  function compileTs(file) {
    if (file.compiled !== undefined || file.compileError) return;
    if (!/\.(c|m)?ts$/.test(file.name)) return;
    try {
      var res = ts.transpileModule(file.content, {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.CommonJS,
          experimentalDecorators: true,
          emitDecoratorMetadata: true,
          useDefineForClassFields: false,
        },
        reportDiagnostics: true,
        fileName: file.name,
      });
      var diags = (res.diagnostics || []).filter(function (d) { return d.category === 1; });
      if (diags.length) {
        var d = diags[0];
        var msg = ts.flattenDiagnosticMessageText(d.messageText, "\n");
        var lc = d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start) : null;
        file.compileError = "SyntaxError in " + file.name + (lc ? " (line " + (lc.line + 1) + ", column " + (lc.character + 1) + ")" : "") + ": " + msg;
        return;
      }
      file.compiled = res.outputText;
    } catch (e) {
      file.compileError = "SyntaxError in " + file.name + ": " + errmsg(e);
    }
  }
  Object.keys(files).forEach(function (k) { compileTs(files[k]); });

  // ---------- signals & reactive tracking ----------
  var activeTracker = null;
  var pendingEffects = [];
  var activeApp = null;

  function scheduleRender() {
    if (activeApp && !activeApp.disposed) activeApp.scheduleRender();
  }

  function signal(initial) {
    var val = initial;
    var subs = new Set();
    function read() {
      if (activeTracker) subs.add(activeTracker);
      return val;
    }
    read.__isSignal = true;
    read.set = function (next) {
      if (Object.is(val, next)) return;
      val = next;
      Array.from(subs).forEach(function (sub) { sub.notify(); });
      scheduleRender();
    };
    read.update = function (fn) { read.set(fn(val)); };
    read.asReadonly = function () {
      function ro() { return read(); }
      ro.__isSignal = true;
      return ro;
    };
    return read;
  }

  function computed(fn) {
    var dirty = true;
    var cached;
    var subs = new Set();
    var node = {
      notify: function () {
        if (!dirty) {
          dirty = true;
          Array.from(subs).forEach(function (sub) { sub.notify(); });
          scheduleRender();
        }
      },
    };
    function read() {
      if (activeTracker) subs.add(activeTracker);
      if (dirty) {
        var prev = activeTracker;
        activeTracker = node;
        try { cached = fn(); } finally { activeTracker = prev; }
        dirty = false;
      }
      return cached;
    }
    read.__isSignal = true;
    return read;
  }

  function effect(fn) {
    var cleanup = null;
    var destroyed = false;
    var running = false;
    var node = {
      notify: function () {
        if (destroyed || running) return;
        if (pendingEffects.indexOf(run) === -1) pendingEffects.push(run);
        if (activeApp && !activeApp.rendering) scheduleEffects();
      },
    };
    function run() {
      if (destroyed) return;
      if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
      running = true;
      var prev = activeTracker;
      activeTracker = node;
      try {
        fn(function (c) { cleanup = c; });
      } catch (e) {
        logs.push(errmsg(e));
      } finally {
        activeTracker = prev;
        running = false;
      }
    }
    if (activeApp) activeApp.registerEffect(function () { destroyed = true; if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } });
    pendingEffects.push(run);
    return { destroy: function () { destroyed = true; if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } } };
  }

  function scheduleEffects() {
    var guard = 0;
    while (pendingEffects.length && guard++ < 50) {
      var list = pendingEffects.slice();
      pendingEffects = [];
      list.forEach(function (fn) { fn(); });
    }
  }

  function inputFn(initial, opts) {
    var sig = signal(initial);
    sig.__isSignalInput = true;
    sig.__inputOpts = opts || {};
    return sig;
  }
  inputFn.required = function (opts) {
    var sig = signal(undefined);
    sig.__isSignalInput = true;
    sig.__inputRequired = true;
    sig.__inputOpts = opts || {};
    return sig;
  };

  function outputFn(opts) {
    var subs = [];
    return {
      __isSignalOutput: true,
      __outputOpts: opts || {},
      emit: function (v) { subs.slice().forEach(function (fn) { fn(v); }); },
      subscribe: function (fn) {
        subs.push(fn);
        return { unsubscribe: function () { var i = subs.indexOf(fn); if (i !== -1) subs.splice(i, 1); } };
      },
    };
  }

  function modelFn(initial, opts) {
    var sig = signal(initial);
    sig.__isSignalInput = true;
    sig.__isModel = true;
    sig.__inputOpts = opts || {};
    return sig;
  }

  function EventEmitter() { this._subs = []; }
  EventEmitter.prototype.subscribe = function (fn) {
    var s = this._subs;
    s.push(fn);
    return { unsubscribe: function () { var i = s.indexOf(fn); if (i !== -1) s.splice(i, 1); } };
  };
  EventEmitter.prototype.emit = function (v) {
    this._subs.slice().forEach(function (fn) { fn(v); });
  };

  // ---------- decorators ----------
  function Component(meta) {
    return function (cls) { cls.__ngComp = meta || {}; return cls; };
  }
  function Injectable(meta) {
    return function (cls) { cls.__ngInjectable = meta || {}; return cls; };
  }
  function Directive(meta) {
    return function (cls) { cls.__ngDir = meta || {}; return cls; };
  }
  function Pipe(meta) {
    return function (cls) { cls.__ngPipe = meta || {}; return cls; };
  }
  function Input(aliasOrOpts) {
    return function (proto, key) {
      var cls = proto.constructor;
      cls.__ngInputs = cls.__ngInputs || {};
      var alias = typeof aliasOrOpts === "string" ? aliasOrOpts : (aliasOrOpts && aliasOrOpts.alias) || key;
      var required = !!(aliasOrOpts && typeof aliasOrOpts === "object" && aliasOrOpts.required);
      cls.__ngInputs[key] = { alias: alias, required: required };
    };
  }
  function Output(alias) {
    return function (proto, key) {
      var cls = proto.constructor;
      cls.__ngOutputs = cls.__ngOutputs || {};
      cls.__ngOutputs[key] = alias || key;
    };
  }
  function ViewChild(selector) {
    return function (proto, key) {
      var cls = proto.constructor;
      cls.__ngViewChildren = cls.__ngViewChildren || {};
      cls.__ngViewChildren[key] = selector;
    };
  }
  function HostListener(eventName) {
    return function (proto, key) {
      var cls = proto.constructor;
      cls.__ngHostListeners = cls.__ngHostListeners || [];
      cls.__ngHostListeners.push({ event: eventName, method: key });
    };
  }

  // ---------- built-in pipes ----------
  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  var MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function formatDate(v, fmtStr) {
    if (v === null || v === undefined || v === "") return "";
    var d = v instanceof Date ? v : new Date(v);
    if (isNaN(d.getTime())) return String(v);
    fmtStr = fmtStr || "mediumDate";
    var y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
    if (fmtStr === "shortDate") return (m + 1) + "/" + day + "/" + String(y).slice(-2);
    if (fmtStr === "mediumDate") return MONTHS_SHORT[m] + " " + day + ", " + y;
    if (fmtStr === "longDate") return MONTHS_LONG[m] + " " + day + ", " + y;
    if (fmtStr === "yyyy-MM-dd") return y + "-" + pad2(m + 1) + "-" + pad2(day);
    return fmtStr
      .replace(/yyyy/g, String(y))
      .replace(/MMMM/g, MONTHS_LONG[m])
      .replace(/MMM/g, MONTHS_SHORT[m])
      .replace(/MM/g, pad2(m + 1))
      .replace(/M/g, String(m + 1))
      .replace(/dd/g, pad2(day))
      .replace(/d/g, String(day));
  }
  function formatDigits(num, digitsInfo) {
    var minInt = 1, minFrac = 0, maxFrac = 3;
    if (digitsInfo) {
      var m = /^(\d+)\.(\d+)-(\d+)$/.exec(String(digitsInfo));
      if (m) { minInt = parseInt(m[1], 10); minFrac = parseInt(m[2], 10); maxFrac = parseInt(m[3], 10); }
    }
    var n = Number(num);
    if (isNaN(n)) return "";
    var fixed = n.toFixed(maxFrac);
    var parts = fixed.split(".");
    var intPart = parts[0], fracPart = parts[1] || "";
    while (fracPart.length > minFrac && fracPart.charAt(fracPart.length - 1) === "0") fracPart = fracPart.slice(0, -1);
    var neg = intPart.charAt(0) === "-";
    if (neg) intPart = intPart.slice(1);
    while (intPart.length < minInt) intPart = "0" + intPart;
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + intPart + (fracPart ? "." + fracPart : "");
  }
  var CURRENCY_SYMBOLS = { USD: "$", EUR: "\u20ac", GBP: "\u00a3", JPY: "\u00a5" };

  function BuiltinPipe(name, fn) {
    function P() {}
    P.__ngPipe = { name: name, standalone: true };
    P.prototype.transform = fn;
    return P;
  }
  var UpperCasePipe = BuiltinPipe("uppercase", function (v) { return v == null ? "" : String(v).toUpperCase(); });
  var LowerCasePipe = BuiltinPipe("lowercase", function (v) { return v == null ? "" : String(v).toLowerCase(); });
  var TitleCasePipe = BuiltinPipe("titlecase", function (v) {
    return v == null ? "" : String(v).replace(/\w\S*/g, function (t) { return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); });
  });
  var CurrencyPipe = BuiltinPipe("currency", function (v, code, display, digits) {
    if (v == null || v === "") return "";
    code = code || "USD";
    var sym = display === "code" ? code + " " : (CURRENCY_SYMBOLS[code] || code + " ");
    var formatted = formatDigits(v, digits || "1.2-2");
    return formatted.charAt(0) === "-" ? "-" + sym + formatted.slice(1) : sym + formatted;
  });
  var DecimalPipe = BuiltinPipe("number", function (v, digits) {
    if (v == null || v === "") return "";
    return formatDigits(v, digits || "1.0-3");
  });
  var PercentPipe = BuiltinPipe("percent", function (v, digits) {
    if (v == null || v === "") return "";
    return formatDigits(Number(v) * 100, digits || "1.0-0") + "%";
  });
  var DatePipe = BuiltinPipe("date", function (v, fmtStr) { return formatDate(v, fmtStr); });
  var JsonPipe = BuiltinPipe("json", function (v) { return JSON.stringify(v, null, 2); });
  var SlicePipe = BuiltinPipe("slice", function (v, start, end) {
    if (v == null) return null;
    return typeof v.slice === "function" ? v.slice(start, end) : v;
  });
  var NgIf = Directive({ selector: "[ngIf]", standalone: true });
  var NgFor = Directive({ selector: "[ngFor]", standalone: true });
  var NgClass = Directive({ selector: "[ngClass]", standalone: true });
  var NgStyle = Directive({ selector: "[ngStyle]", standalone: true });
  var CommonModule = [UpperCasePipe, LowerCasePipe, TitleCasePipe, CurrencyPipe, DecimalPipe, PercentPipe, DatePipe, JsonPipe, SlicePipe, NgIf, NgFor, NgClass, NgStyle];

  // ---------- FormsModule & ReactiveFormsModule ----------
  var FormsModule = { __ngFormsModule: true };
  var ReactiveFormsModule = { __ngReactiveFormsModule: true };

  var Validators = {
    required: function (c) {
      var v = c.value;
      var empty = v === null || v === undefined || v === "" || (typeof v === "string" && v.trim() === "") || v === false;
      return empty ? { required: true } : null;
    },
    minLength: function (len) {
      return function (c) {
        var v = c.value;
        if (v === null || v === undefined || v === "") return null;
        return String(v).length < len ? { minlength: { requiredLength: len, actualLength: String(v).length } } : null;
      };
    },
    maxLength: function (len) {
      return function (c) {
        var v = c.value;
        if (v === null || v === undefined || v === "") return null;
        return String(v).length > len ? { maxlength: { requiredLength: len, actualLength: String(v).length } } : null;
      };
    },
    min: function (minVal) {
      return function (c) {
        var v = c.value;
        if (v === null || v === undefined || v === "") return null;
        return Number(v) < minVal ? { min: { min: minVal, actual: Number(v) } } : null;
      };
    },
    max: function (maxVal) {
      return function (c) {
        var v = c.value;
        if (v === null || v === undefined || v === "") return null;
        return Number(v) > maxVal ? { max: { max: maxVal, actual: Number(v) } } : null;
      };
    },
    email: function (c) {
      var v = c.value;
      if (v === null || v === undefined || v === "") return null;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)) ? null : { email: true };
    },
    pattern: function (pat) {
      var re = pat instanceof RegExp ? pat : new RegExp("^" + pat + "$");
      return function (c) {
        var v = c.value;
        if (v === null || v === undefined || v === "") return null;
        return re.test(String(v)) ? null : { pattern: true };
      };
    },
  };

  function FormControl(initial, validators) {
    this.value = initial === undefined ? "" : initial;
    this._validators = !validators ? [] : Array.isArray(validators) ? validators : [validators];
    this.touched = false;
    this.dirty = false;
    this.errors = null;
    this.valid = true;
    this.invalid = false;
    this._subs = [];
    this._parent = null;
    var self = this;
    this.valueChanges = {
      subscribe: function (fn) {
        self._subs.push(fn);
        return { unsubscribe: function () { var i = self._subs.indexOf(fn); if (i !== -1) self._subs.splice(i, 1); } };
      },
    };
    this._validate();
  }
  FormControl.prototype._validate = function () {
    var errs = {};
    var has = false;
    for (var i = 0; i < this._validators.length; i++) {
      var e = this._validators[i](this);
      if (e) { Object.assign(errs, e); has = true; }
    }
    this.errors = has ? errs : null;
    this.valid = !has;
    this.invalid = has;
    if (this._parent) this._parent._recompute();
  };
  FormControl.prototype.setValue = function (v, opts) {
    this.value = v;
    this._validate();
    if (!(opts && opts.emitEvent === false)) {
      this._subs.slice().forEach(function (fn) { fn(v); });
    }
    scheduleRender();
  };
  FormControl.prototype.patchValue = function (v, opts) { this.setValue(v, opts); };
  FormControl.prototype.reset = function (v) {
    this.touched = false;
    this.dirty = false;
    this.setValue(v === undefined ? "" : v);
  };
  FormControl.prototype.markAsTouched = function () { this.touched = true; scheduleRender(); };
  FormControl.prototype.markAsDirty = function () { this.dirty = true; };
  FormControl.prototype.hasError = function (name) { return !!(this.errors && this.errors[name]); };
  FormControl.prototype.getError = function (name) { return this.errors ? this.errors[name] : null; };

  function FormGroup(controls) {
    this.controls = controls || {};
    this.value = {};
    this.valid = true;
    this.invalid = false;
    this.touched = false;
    this.dirty = false;
    this.errors = null;
    var self = this;
    Object.keys(this.controls).forEach(function (k) { self.controls[k]._parent = self; });
    this._subs = [];
    this.valueChanges = {
      subscribe: function (fn) {
        self._subs.push(fn);
        return { unsubscribe: function () { var i = self._subs.indexOf(fn); if (i !== -1) self._subs.splice(i, 1); } };
      },
    };
    this._recompute();
  }
  FormGroup.prototype._recompute = function () {
    var val = {};
    var valid = true, touched = false, dirty = false;
    var self = this;
    Object.keys(this.controls).forEach(function (k) {
      var c = self.controls[k];
      val[k] = c.value;
      if (!c.valid) valid = false;
      if (c.touched) touched = true;
      if (c.dirty) dirty = true;
    });
    this.value = val;
    this.valid = valid;
    this.invalid = !valid;
    this.touched = touched;
    this.dirty = dirty;
  };
  FormGroup.prototype.get = function (name) { return this.controls[name] || null; };
  FormGroup.prototype.setValue = function (obj) {
    var self = this;
    Object.keys(obj || {}).forEach(function (k) { if (self.controls[k]) self.controls[k].setValue(obj[k]); });
    this._recompute();
    this._subs.slice().forEach(function (fn) { fn(self.value); });
  };
  FormGroup.prototype.patchValue = function (obj) { this.setValue(obj); };
  FormGroup.prototype.reset = function (obj) {
    var self = this;
    Object.keys(this.controls).forEach(function (k) { self.controls[k].reset(obj ? obj[k] : undefined); });
    this._recompute();
  };
  FormGroup.prototype.markAllAsTouched = function () {
    var self = this;
    Object.keys(this.controls).forEach(function (k) { self.controls[k].touched = true; });
    this._recompute();
    scheduleRender();
  };

  // ---------- Router ----------
  var RouterOutlet = Directive({ selector: "router-outlet", standalone: true });
  RouterOutlet.__isRouterOutlet = true;
  var RouterLink = Directive({ selector: "[routerLink]", standalone: true });
  var RouterLinkActive = Directive({ selector: "[routerLinkActive]", standalone: true });

  function makeParamMap(obj) {
    return {
      get: function (k) { return obj && k in obj ? String(obj[k]) : null; },
      has: function (k) { return !!(obj && k in obj); },
      getAll: function (k) { return obj && k in obj ? [String(obj[k])] : []; },
      keys: Object.keys(obj || {}),
    };
  }
  function Router() { this.url = "/"; }
  Router.prototype.navigate = function (commands, extras) {
    var path = Array.isArray(commands) ? commands.map(function (c) { return String(c).replace(/^\/+|\/+$/g, ""); }).filter(Boolean).join("/") : String(commands);
    var full = "/" + path.replace(/^\/+/, "");
    if (extras && extras.queryParams) {
      var qs = new URLSearchParams(extras.queryParams).toString();
      if (qs) full += "?" + qs;
    }
    return Promise.resolve().then(function () { return navigateTo(full); });
  };
  Router.prototype.navigateByUrl = function (url) {
    var target = String(url);
    return Promise.resolve().then(function () { return navigateTo(target); });
  };

  function ActivatedRoute() {
    this.snapshot = { params: {}, queryParams: {}, paramMap: makeParamMap({}), queryParamMap: makeParamMap({}) };
  }

  var routerRoutes = [];
  function provideRouter(routes) {
    return { __ngRouterRoutes: routes || [] };
  }
  function withComponentInputBinding() { return { __ngInputBinding: true }; }

  // ---------- DI container ----------
  var routerSingleton = new Router();
  var routeSingleton = new ActivatedRoute();
  var diSingletons = new Map();
  diSingletons.set(Router, routerSingleton);
  diSingletons.set(ActivatedRoute, routeSingleton);
  var currentDiDepth = 0;

  function inject(Token) {
    if (diSingletons.has(Token)) return diSingletons.get(Token);
    if (typeof Token === "function") {
      var inst = instantiateClass(Token);
      diSingletons.set(Token, inst);
      return inst;
    }
    throw new Error("NullInjectorError: No provider for " + String(Token));
  }

  function instantiateClass(Cls) {
    if (currentDiDepth > 25) throw new Error("Circular dependency detected while creating " + (Cls.name || "class"));
    currentDiDepth++;
    try {
      var paramTypes = (typeof Reflect !== "undefined" && Reflect.getMetadata ? Reflect.getMetadata("design:paramtypes", Cls) : null) || [];
      var args = paramTypes.map(function (T) {
        if (!T || T === Object || T === String || T === Number || T === Boolean || T === Array) return undefined;
        return inject(T);
      });
      var inst = new Cls(...args);
      return inst;
    } finally {
      currentDiDepth--;
    }
  }

  var bootstrapConfig = null;
  function bootstrapApplication(rootComp, config) {
    bootstrapConfig = { rootComp: rootComp, config: config || {} };
    if (config && Array.isArray(config.providers)) {
      config.providers.forEach(function (p) {
        if (p && p.__ngRouterRoutes) routerRoutes = p.__ngRouterRoutes;
      });
    }
    return Promise.resolve({ rootComp: rootComp });
  }

  // ---------- rxjs minimal ----------
  function Subject() { this._subs = []; }
  Subject.prototype.subscribe = function (fnOrObs) {
    var fn = typeof fnOrObs === "function" ? fnOrObs : function (v) { if (fnOrObs && fnOrObs.next) fnOrObs.next(v); };
    var s = this._subs; s.push(fn);
    return { unsubscribe: function () { var i = s.indexOf(fn); if (i !== -1) s.splice(i, 1); } };
  };
  Subject.prototype.next = function (v) { this._subs.slice().forEach(function (fn) { fn(v); }); };
  function BehaviorSubject(init) { Subject.call(this); this.value = init; }
  BehaviorSubject.prototype = Object.create(Subject.prototype);
  BehaviorSubject.prototype.getValue = function () { return this.value; };
  BehaviorSubject.prototype.next = function (v) { this.value = v; Subject.prototype.next.call(this, v); };
  BehaviorSubject.prototype.subscribe = function (fnOrObs) {
    var sub = Subject.prototype.subscribe.call(this, fnOrObs);
    var fn = typeof fnOrObs === "function" ? fnOrObs : function (v) { if (fnOrObs && fnOrObs.next) fnOrObs.next(v); };
    fn(this.value);
    return sub;
  };

  var packages = {
    "@angular/core": {
      Component: Component, Injectable: Injectable, Directive: Directive, Pipe: Pipe,
      Input: Input, Output: Output, ViewChild: ViewChild, HostListener: HostListener,
      EventEmitter: EventEmitter, signal: signal, computed: computed, effect: effect,
      input: inputFn, output: outputFn, model: modelFn, inject: inject,
      InjectionToken: function (desc) { this.desc = desc; },
    },
    "@angular/common": {
      CommonModule: CommonModule, UpperCasePipe: UpperCasePipe, LowerCasePipe: LowerCasePipe,
      TitleCasePipe: TitleCasePipe, CurrencyPipe: CurrencyPipe, DecimalPipe: DecimalPipe,
      PercentPipe: PercentPipe, DatePipe: DatePipe, JsonPipe: JsonPipe, SlicePipe: SlicePipe,
      NgIf: NgIf, NgFor: NgFor, NgClass: NgClass, NgStyle: NgStyle,
    },
    "@angular/forms": {
      FormsModule: FormsModule, ReactiveFormsModule: ReactiveFormsModule,
      FormControl: FormControl, FormGroup: FormGroup, Validators: Validators,
    },
    "@angular/router": {
      RouterOutlet: RouterOutlet, RouterLink: RouterLink, RouterLinkActive: RouterLinkActive,
      Router: Router, ActivatedRoute: ActivatedRoute,
      provideRouter: provideRouter, withComponentInputBinding: withComponentInputBinding,
    },
    "@angular/platform-browser": {
      bootstrapApplication: bootstrapApplication,
    },
    rxjs: { Subject: Subject, BehaviorSubject: BehaviorSubject },
  };

  // ---------- module loader ----------
  var moduleCache = {};
  function makeRequire(from) {
    return function require(name) {
      if (packages.hasOwnProperty(name)) return packages[name];
      var p = resolveFile(from, name);
      if (!p) {
        if (/^(\.|@\/|\/)/.test(name)) throw new Error("Module not found: Can't resolve '" + name + "' in " + (dirname(from) || "the project root"));
        throw new Error("Module not found: '" + name + "'. CodeQuest's Angular sandbox includes @angular/core, @angular/common, @angular/forms, @angular/router, @angular/platform-browser and rxjs.");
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
    if (!/\.(j|t)s$/.test(p)) { m.exports = f.content; return m; }
    if (f.compileError) throw new SyntaxError(f.compileError);
    var src = f.compiled !== undefined ? f.compiled : f.content;
    var fn = new Function("require", "module", "exports", src);
    fn.call(m.exports, makeRequire(p), m, m.exports);
    indexExports(p, m.exports);
    return m;
  }

  // ---------- template parser ----------
  var VOID_TAGS = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };

  function parseTemplate(src) {
    var pos = 0, len = src.length;

    function skipWs() { while (pos < len && /\s/.test(src.charAt(pos))) pos++; }

    function readParenGroup() {
      skipWs();
      if (src.charAt(pos) !== "(") throw new SyntaxError("Template error: expected '('");
      pos++;
      var start = pos, depth = 1, q = null;
      while (pos < len && depth > 0) {
        var ch = src.charAt(pos);
        if (q) { if (ch === "\\") { pos += 2; continue; } if (ch === q) q = null; pos++; continue; }
        if (ch === "'" || ch === '"' || ch === String.fromCharCode(96)) { q = ch; pos++; continue; }
        if (ch === "(") depth++;
        else if (ch === ")") depth--;
        if (depth === 0) break;
        pos++;
      }
      var inner = src.slice(start, pos);
      pos++; // skip ')'
      return inner;
    }

    function readBraceBlock() {
      skipWs();
      if (src.charAt(pos) !== "{") throw new SyntaxError("Template error: expected '{'");
      pos++;
      var nodes = parseNodes(true);
      if (src.charAt(pos) === "}") pos++;
      return nodes;
    }

    function parseAttrList() {
      var attrs = [], props = [], events = [], twoWay = [], refs = [], structural = [];
      while (pos < len) {
        skipWs();
        if (pos >= len) break;
        var ch = src.charAt(pos);
        if (ch === ">" || (ch === "/" && src.charAt(pos + 1) === ">")) break;
        var nameStart = pos;
        while (pos < len && !/[\s=/>]/.test(src.charAt(pos))) pos++;
        var name = src.slice(nameStart, pos);
        if (!name) { pos++; continue; }
        skipWs();
        var hasVal = false, val = "";
        if (src.charAt(pos) === "=") {
          pos++;
          skipWs();
          hasVal = true;
          var q = src.charAt(pos);
          if (q === '"' || q === "'") {
            pos++;
            var vStart = pos;
            while (pos < len && src.charAt(pos) !== q) pos++;
            val = src.slice(vStart, pos);
            if (src.charAt(pos) === q) pos++;
          } else {
            var vStart2 = pos;
            while (pos < len && !/[\s/>]/.test(src.charAt(pos))) pos++;
            val = src.slice(vStart2, pos);
          }
        }
        if (name.indexOf("[(") === 0 && name.slice(-2) === ")]") {
          twoWay.push({ name: name.slice(2, -2), expr: val });
        } else if (name.charAt(0) === "[" && name.slice(-1) === "]") {
          props.push({ name: name.slice(1, -1), expr: val });
        } else if (name.charAt(0) === "(" && name.slice(-1) === ")") {
          events.push({ name: name.slice(1, -1), expr: val });
        } else if (name.charAt(0) === "#") {
          refs.push({ name: name.slice(1), exportAs: hasVal ? val : null });
        } else if (name.charAt(0) === "*") {
          structural.push({ name: name.slice(1), expr: val });
        } else {
          attrs.push({ name: name, value: hasVal ? val : "" });
        }
      }
      return { attrs: attrs, props: props, events: events, twoWay: twoWay, refs: refs, structural: structural };
    }

    function parseNodes(stopOnBrace, stopTag) {
      var out = [];
      while (pos < len) {
        if (stopOnBrace) {
          var save = pos;
          skipWs();
          if (src.charAt(pos) === "}") return out;
          pos = save;
        }
        if (stopTag && src.slice(pos, pos + 2) === "</") {
          var endClose = src.indexOf(">", pos);
          var closeName = src.slice(pos + 2, endClose === -1 ? len : endClose).trim().toLowerCase();
          if (closeName === stopTag.toLowerCase()) return out;
        }
        // HTML comment
        if (src.slice(pos, pos + 4) === "<!--") {
          var ce = src.indexOf("-->", pos + 4);
          pos = ce === -1 ? len : ce + 3;
          continue;
        }
        // Control flow @if / @for / @switch
        if (src.charAt(pos) === "@") {
          if (/^@if\b/.test(src.slice(pos))) {
            pos += 3;
            var branches = [{ cond: readParenGroup(), body: readBraceBlock() }];
            var elseBranch = null;
            while (pos < len) {
              var s1 = pos;
              skipWs();
              if (/^@else\s+if\b/.test(src.slice(pos))) {
                pos += src.slice(pos).match(/^@else\s+if/)[0].length;
                branches.push({ cond: readParenGroup(), body: readBraceBlock() });
              } else if (/^@else\b/.test(src.slice(pos))) {
                pos += 5;
                elseBranch = readBraceBlock();
                break;
              } else { pos = s1; break; }
            }
            out.push({ type: "if", branches: branches, elseBranch: elseBranch });
            continue;
          }
          if (/^@for\b/.test(src.slice(pos))) {
            pos += 4;
            var header = readParenGroup();
            var body = readBraceBlock();
            var emptyBranch = null;
            var s2 = pos;
            skipWs();
            if (/^@empty\b/.test(src.slice(pos))) {
              pos += 6;
              emptyBranch = readBraceBlock();
            } else { pos = s2; }
            var parts = header.split(";").map(function (x) { return x.trim(); }).filter(Boolean);
            var ofMatch = /^([A-Za-z_$][\w$]*)\s+of\s+([\s\S]+)$/.exec(parts[0] || "");
            if (!ofMatch) throw new SyntaxError("Invalid @for header: " + header);
            var trackExpr = null, lets = [];
            parts.slice(1).forEach(function (p) {
              if (/^track\s+/.test(p)) trackExpr = p.replace(/^track\s+/, "").trim();
              else if (/^let\s+/.test(p)) {
                p.replace(/^let\s+/, "").split(",").forEach(function (assign) {
                  var kv = assign.split("=");
                  if (kv.length === 2) lets.push({ name: kv[0].trim(), expr: kv[1].trim() });
                });
              }
            });
            out.push({ type: "for", varName: ofMatch[1], iterableExpr: ofMatch[2].trim(), trackExpr: trackExpr, lets: lets, body: body, emptyBranch: emptyBranch });
            continue;
          }
          if (/^@switch\b/.test(src.slice(pos))) {
            pos += 7;
            var swExpr = readParenGroup();
            skipWs();
            if (src.charAt(pos) === "{") pos++;
            var cases = [], defBranch = null;
            while (pos < len) {
              skipWs();
              if (src.charAt(pos) === "}") { pos++; break; }
              if (/^@case\b/.test(src.slice(pos))) {
                pos += 5;
                cases.push({ expr: readParenGroup(), body: readBraceBlock() });
              } else if (/^@default\b/.test(src.slice(pos))) {
                pos += 8;
                defBranch = readBraceBlock();
              } else { pos++; }
            }
            out.push({ type: "switch", expr: swExpr, cases: cases, defaultBranch: defBranch });
            continue;
          }
        }
        // Stray closing tag without matching open
        if (src.slice(pos, pos + 2) === "</") {
          var ce2 = src.indexOf(">", pos);
          pos = ce2 === -1 ? len : ce2 + 1;
          continue;
        }
        // Element
        if (src.charAt(pos) === "<" && /[A-Za-z!]/.test(src.charAt(pos + 1))) {
          pos++;
          if (src.charAt(pos) === "!") {
            var ge = src.indexOf(">", pos);
            pos = ge === -1 ? len : ge + 1;
            continue;
          }
          var tStart = pos;
          while (pos < len && !/[\s/>]/.test(src.charAt(pos))) pos++;
          var tag = src.slice(tStart, pos);
          var parsed = parseAttrList();
          var selfClosing = false;
          if (src.slice(pos, pos + 2) === "/>") { selfClosing = true; pos += 2; }
          else if (src.charAt(pos) === ">") { pos++; }
          var children = [];
          if (!selfClosing && !VOID_TAGS[tag.toLowerCase()]) {
            children = parseNodes(false, tag);
            if (src.slice(pos, pos + 2) === "</") {
              var ge2 = src.indexOf(">", pos);
              pos = ge2 === -1 ? len : ge2 + 1;
            }
          }
          out.push({ type: "element", tag: tag, attrs: parsed.attrs, props: parsed.props, events: parsed.events, twoWay: parsed.twoWay, refs: parsed.refs, structural: parsed.structural, children: children });
          continue;
        }
        // Text node (stop before '<', '<!--', '@if/@else/@for/@empty/@switch/@case/@default', or closing '}' inside blocks)
        var textStart = pos;
        while (pos < len) {
          var c = src.charAt(pos);
          if (c === "<") break;
          if (stopOnBrace && c === "}" && src.charAt(pos + 1) !== "}") break;
          if (c === "@" && /^@(if|else|for|empty|switch|case|default)\b/.test(src.slice(pos))) break;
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
        if (pos === textStart) { pos++; }
        var txt = src.slice(textStart, pos);
        if (txt) out.push({ type: "text", value: txt });
      }
      return out;
    }

    return parseNodes(false, null);
  }

  // ---------- expression & pipe evaluation ----------
  function splitPipes(expr) {
    var parts = [], cur = "", q = null, depth = 0;
    for (var i = 0; i < expr.length; i++) {
      var ch = expr.charAt(i);
      if (q) { cur += ch; if (ch === "\\") { cur += expr.charAt(++i) || ""; } else if (ch === q) q = null; continue; }
      if (ch === "'" || ch === '"' || ch === String.fromCharCode(96)) { q = ch; cur += ch; continue; }
      if (ch === "(" || ch === "[" || ch === "{") depth++;
      else if (ch === ")" || ch === "]" || ch === "}") depth = Math.max(0, depth - 1);
      if (ch === "|" && depth === 0 && expr.charAt(i + 1) !== "|" && expr.charAt(i - 1) !== "|") {
        parts.push(cur.trim()); cur = ""; continue;
      }
      cur += ch;
    }
    parts.push(cur.trim());
    return parts;
  }
  function splitColonArgs(s) {
    var parts = [], cur = "", q = null, depth = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (q) { cur += ch; if (ch === "\\") { cur += s.charAt(++i) || ""; } else if (ch === q) q = null; continue; }
      if (ch === "'" || ch === '"' || ch === String.fromCharCode(96)) { q = ch; cur += ch; continue; }
      if (ch === "(" || ch === "[" || ch === "{") depth++;
      else if (ch === ")" || ch === "]" || ch === "}") depth = Math.max(0, depth - 1);
      if (ch === ":" && depth === 0) { parts.push(cur.trim()); cur = ""; continue; }
      cur += ch;
    }
    parts.push(cur.trim());
    return parts;
  }

  function makeScope(instance, locals) {
    var refs = locals && locals.__cqRefs;
    return new Proxy(locals, {
      has: function (t, k) {
        if (k === Symbol.unscopables) return false;
        return (k in t) || (refs && k in refs) || (k in instance);
      },
      get: function (t, k) {
        if (k in t) return t[k];
        if (refs && k in refs) return refs[k];
        var v = instance[k];
        return typeof v === "function" && !v.__isSignal ? v.bind(instance) : v;
      },
      set: function (t, k, v) {
        if (k in t) { t[k] = v; return true; }
        if (refs && k in refs) { refs[k] = v; return true; }
        instance[k] = v;
        return true;
      },
    });
  }

  function evalRaw(expr, instance, locals) {
    var jsExpr = expr.replace(/([A-Za-z0-9_$\)\]])!\./g, "$1.");
    var scope = makeScope(instance, locals || {});
    var fn = new Function("scope", "with(scope){ return (" + jsExpr + "); }");
    return fn.call(instance, scope);
  }

  function execStmt(stmt, instance, locals) {
    var scope = makeScope(instance, locals || {});
    var fn = new Function("scope", "with(scope){ " + stmt + "; }");
    return fn.call(instance, scope);
  }

  function evalExpr(expr, instance, locals, pipesMap) {
    var parts = splitPipes(expr);
    var val = evalRaw(parts[0], instance, locals);
    for (var i = 1; i < parts.length; i++) {
      var segs = splitColonArgs(parts[i]);
      var pName = segs[0];
      var pipeInst = pipesMap && pipesMap[pName];
      if (!pipeInst) {
        throw new Error("NG0302: The pipe '" + pName + "' could not be found! Import it or CommonModule in the component's imports array.");
      }
      var args = segs.slice(1).map(function (a) { return evalRaw(a, instance, locals); });
      val = pipeInst.transform.apply(pipeInst, [val].concat(args));
    }
    return val;
  }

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

  function evalInterpolated(str, instance, locals, pipesMap) {
    if (str.indexOf("{{") === -1) return str;
    return str.replace(/\{\{([\s\S]*?)\}\}/g, function (_, expr) {
      var v = evalExpr(expr.trim(), instance, locals, pipesMap);
      return v === null || v === undefined ? "" : String(v);
    });
  }

  function resolveTwoWay(expr, instance, locals) {
    var parts = expr.split(".");
    var rootName = parts[0].trim();
    var target = locals && (rootName in locals) ? locals : instance;
    for (var i = 0; i < parts.length - 1; i++) {
      target = target[parts[i].trim()];
      if (!target) return null;
    }
    var key = parts[parts.length - 1].trim();
    return {
      get: function () {
        var cur = target[key];
        return typeof cur === "function" && cur.__isSignal ? cur() : cur;
      },
      set: function (v) {
        var cur = target[key];
        if (typeof cur === "function" && cur.__isSignal && typeof cur.set === "function") cur.set(v);
        else target[key] = v;
      },
    };
  }

  // ---------- component registry & template lookup ----------
  var styleTags = [];
  var compIdCounter = 0;
  function clearStyles() { styleTags.forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); }); styleTags = []; }

  function flattenImports(list, out) {
    out = out || [];
    (list || []).forEach(function (item) {
      if (Array.isArray(item)) flattenImports(item, out);
      else if (item) out.push(item);
    });
    return out;
  }

  // Map every loaded module's exports so we know which file each Component class came from (for relative templateUrl/styleUrl).
  var classToFile = new WeakMap();
  function indexExports(filePath, exp) {
    if (typeof exp === "function") classToFile.set(exp, filePath);
    else if (exp && typeof exp === "object") {
      Object.keys(exp).forEach(function (k) {
        if (typeof exp[k] === "function") classToFile.set(exp[k], filePath);
      });
    }
  }
  function resolveComponentResources(Cls) {
    var meta = Cls.__ngComp || {};
    var filePath = classToFile.get(Cls) || "app/app.component.ts";
    if (!Cls.__ngAst) {
      var tpl = meta.template;
      if (tpl === undefined && meta.templateUrl) {
        var tp = resolveFile(filePath, meta.templateUrl);
        if (!tp) throw new Error("Template file not found: " + meta.templateUrl);
        tpl = files[tp].content;
      }
      Cls.__ngAst = parseTemplate(tpl || "");
      Cls.__ngContentSelectors = [];
      (function walk(nodes) {
        nodes.forEach(function (nd) {
          if (nd.type === "element") {
            if (nd.tag.toLowerCase() === "ng-content") {
              var sa = nd.attrs.filter(function (a) { return a.name === "select"; })[0];
              if (sa) Cls.__ngContentSelectors.push(sa.value);
            }
            walk(nd.children || []);
          } else if (nd.type === "if") {
            nd.branches.forEach(function (b) { walk(b.body); });
            if (nd.elseBranch) walk(nd.elseBranch);
          } else if (nd.type === "for") {
            walk(nd.body);
            if (nd.emptyBranch) walk(nd.emptyBranch);
          } else if (nd.type === "switch") {
            nd.cases.forEach(function (c) { walk(c.body); });
            if (nd.defaultBranch) walk(nd.defaultBranch);
          }
        });
      })(Cls.__ngAst);
    }
    if (!Cls.__ngScopeAttr) {
      Cls.__ngScopeAttr = "data-ng-c" + (compIdCounter++);
      var cssList = [];
      if (typeof meta.styles === "string") cssList.push(meta.styles);
      else if (Array.isArray(meta.styles)) cssList = cssList.concat(meta.styles);
      var styleUrls = meta.styleUrl ? [meta.styleUrl] : (Array.isArray(meta.styleUrls) ? meta.styleUrls : []);
      styleUrls.forEach(function (su) {
        var sp = resolveFile(filePath, su);
        if (!sp) throw new Error("Style file not found: " + su);
        cssList.push(files[sp].content);
      });
      if (cssList.length) {
        var combined = cssList.join("\n").replace(/:host/g, "[" + Cls.__ngScopeAttr + "]");
        var st = doc.createElement("style");
        st.setAttribute("data-cq-ng-css", Cls.__ngScopeAttr);
        st.textContent = combined;
        doc.head.appendChild(st);
        styleTags.push(st);
      }
    }
  }

  // ---------- router state ----------
  var currentUrl = "/";
  var historyStack = ["/"];
  var navigateTo = function () {};

  function matchRoute(pathname, routes) {
    var parts = pathname.split("/").filter(Boolean);
    for (var i = 0; i < routes.length; i++) {
      var r = routes[i];
      var rp = (r.path || "").split("/").filter(Boolean);
      if (r.path === "**") return { route: r, params: {} };
      if (r.path === "" && parts.length === 0) {
        if (r.redirectTo !== undefined) return matchRoute(r.redirectTo.charAt(0) === "/" ? r.redirectTo : "/" + r.redirectTo, routes);
        return { route: r, params: {} };
      }
      if (rp.length !== parts.length) continue;
      var ok = true, params = {};
      for (var k = 0; k < rp.length; k++) {
        if (rp[k].charAt(0) === ":") params[rp[k].slice(1)] = decodeURIComponent(parts[k]);
        else if (rp[k] !== parts[k]) { ok = false; break; }
      }
      if (ok) {
        if (r.redirectTo !== undefined) return matchRoute(r.redirectTo.charAt(0) === "/" ? r.redirectTo : "/" + r.redirectTo, routes);
        return { route: r, params: params };
      }
    }
    return null;
  }

  // ---------- component mounting & rendering ----------
  function mountApp(rootEl) {
    var destroyedCallbacks = [];
    var allMounts = new Set();
    var renderQueued = false;
    var app = {
      disposed: false,
      rendering: false,
      registerEffect: function (fn) { destroyedCallbacks.push(fn); },
      scheduleRender: function () {
        if (renderQueued || app.disposed) return;
        renderQueued = true;
        Promise.resolve().then(function () {
          renderQueued = false;
          if (!app.disposed) app.renderAll();
        });
      },
      renderAll: function () {},
      destroy: function () {
        app.disposed = true;
        destroyedCallbacks.forEach(function (fn) { fn(); });
        allMounts.forEach(function (m) { m.destroy(); });
        allMounts.clear();
      },
    };
    activeApp = app;

    function createComponentMount(Cls, hostEl) {
      resolveComponentResources(Cls);
      var instance = instantiateClass(Cls);
      var meta = Cls.__ngComp || {};
      var flatImports = flattenImports(meta.imports);
      var childCompByTag = {};
      var pipesMap = {};
      var hasFormsModule = false, hasReactiveForms = false, hasRouterOutlet = false, hasRouterLink = false;
      flatImports.forEach(function (imp) {
        if (imp === FormsModule) hasFormsModule = true;
        else if (imp === ReactiveFormsModule) hasReactiveForms = true;
        else if (imp === RouterOutlet) hasRouterOutlet = true;
        else if (imp === RouterLink || imp === RouterLinkActive) hasRouterLink = true;
        else if (imp && imp.__ngComp && imp.__ngComp.selector) {
          imp.__ngComp.selector.split(",").forEach(function (sel) { childCompByTag[sel.trim().toLowerCase()] = imp; });
        } else if (imp && imp.__ngPipe && imp.__ngPipe.name) {
          pipesMap[imp.__ngPipe.name] = instantiateClass(imp);
        }
      });

      if (Cls.__ngScopeAttr && hostEl) hostEl.setAttribute(Cls.__ngScopeAttr, "");
      if (Cls.__ngHostListeners && hostEl) {
        Cls.__ngHostListeners.forEach(function (hl) {
          hostEl.addEventListener(hl.event, function (e) { instance[hl.method](e); app.renderAll(); scheduleEffects(); });
        });
      }

      var childMounts = {};
      var inited = false;
      var viewInited = false;
      var mount = {
        Cls: Cls,
        instance: instance,
        hostEl: hostEl,
        lastInputs: {},
        projectedNodes: [],
        activeRouteComp: null,
        activeRouteKey: null,
        applyInputs: function (inputVals, outputHandlers) {
          var changed = false;
          // Decorator @Input
          var decInputs = Cls.__ngInputs || {};
          Object.keys(decInputs).forEach(function (propKey) {
            var alias = decInputs[propKey].alias;
            if (alias in inputVals) {
              if (!Object.is(instance[propKey], inputVals[alias])) { instance[propKey] = inputVals[alias]; changed = true; }
            }
          });
          // Signal input() / model()
          Object.keys(instance).forEach(function (propKey) {
            var val = instance[propKey];
            if (typeof val === "function" && val.__isSignalInput) {
              var alias = (val.__inputOpts && val.__inputOpts.alias) || propKey;
              if (alias in inputVals && !Object.is(val(), inputVals[alias])) {
                val.set(inputVals[alias]);
                changed = true;
              }
            }
          });
          // Outputs wiring (reset subscriptions each bind cleanly)
          mount.outputSubs = mount.outputSubs || [];
          mount.outputSubs.forEach(function (s) { s.unsubscribe(); });
          mount.outputSubs = [];
          var decOutputs = Cls.__ngOutputs || {};
          Object.keys(decOutputs).forEach(function (propKey) {
            var alias = decOutputs[propKey];
            var emitter = instance[propKey];
            if (emitter && typeof emitter.subscribe === "function" && outputHandlers[alias]) {
              mount.outputSubs.push(emitter.subscribe(outputHandlers[alias]));
            }
          });
          Object.keys(instance).forEach(function (propKey) {
            var out = instance[propKey];
            if (out && out.__isSignalOutput && outputHandlers[propKey]) {
              mount.outputSubs.push(out.subscribe(outputHandlers[propKey]));
            }
            if (typeof out === "function" && out.__isModel && outputHandlers[propKey + "Change"]) {
              // Hook model set() -> emit propChange
              if (!out.__cqModelHooked) {
                out.__cqModelHooked = true;
                var origSet = out.set;
                out.set = function (nv) {
                  origSet(nv);
                  if (mount._latestOutputs && mount._latestOutputs[propKey + "Change"]) mount._latestOutputs[propKey + "Change"](nv);
                };
              }
            }
          });
          mount._latestOutputs = outputHandlers;
          return changed;
        },
        ensureInit: function () {
          if (!inited) {
            inited = true;
            if (typeof instance.ngOnInit === "function") instance.ngOnInit();
          }
        },
        render: function () {
          mount.ensureInit();
          var targetHost = mount.hostEl;
          // Preserve focused input inside this host across DOM re-render
          var active = doc.activeElement;
          var focusSnap = null;
          if (active && targetHost.contains(active) && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT")) {
            var sameTag = Array.prototype.slice.call(targetHost.querySelectorAll(active.tagName));
            focusSnap = {
              tag: active.tagName,
              name: active.getAttribute("name"),
              id: active.getAttribute("id"),
              idx: sameTag.indexOf(active),
              selStart: active.selectionStart,
              selEnd: active.selectionEnd,
            };
          }

          var refMap = {};
          var prevByNk = {};
          (mount._uncontrolled || []).forEach(function (u) {
            prevByNk[u.__cqNk] = { value: u.value, checked: u.checked };
          });
          mount._uncontrolled = [];
          var seenChildKeys = {};
          var frag = doc.createDocumentFragment();
          var routerOutletHost = null;

          function renderNodes(nodes, parentDom, locals, keyPrefix) {
            for (var i = 0; i < nodes.length; i++) {
              var n = nodes[i];
              var nk = keyPrefix + "." + i;
              if (n.type === "text") {
                var txt = decodeEntities(evalInterpolated(n.value, instance, locals, pipesMap));
                parentDom.appendChild(doc.createTextNode(txt));
                continue;
              }
              if (n.type === "if") {
                var matched = false;
                for (var bi = 0; bi < n.branches.length; bi++) {
                  if (evalExpr(n.branches[bi].cond, instance, locals, pipesMap)) {
                    renderNodes(n.branches[bi].body, parentDom, locals, nk + "b" + bi);
                    matched = true;
                    break;
                  }
                }
                if (!matched && n.elseBranch) renderNodes(n.elseBranch, parentDom, locals, nk + "e");
                continue;
              }
              if (n.type === "for") {
                var list = evalExpr(n.iterableExpr, instance, locals, pipesMap) || [];
                var arr = Array.from(list);
                if (arr.length === 0) {
                  if (n.emptyBranch) renderNodes(n.emptyBranch, parentDom, locals, nk + "em");
                } else {
                  for (var fi = 0; fi < arr.length; fi++) {
                    var item = arr[fi];
                    var loopLocals = Object.assign({}, locals, {
                      $index: fi, $count: arr.length, $first: fi === 0, $last: fi === arr.length - 1, $even: fi % 2 === 0, $odd: fi % 2 === 1,
                    });
                    loopLocals[n.varName] = item;
                    n.lets.forEach(function (lt) { loopLocals[lt.name] = evalRaw(lt.expr, instance, loopLocals); });
                    var tk = n.trackExpr ? evalRaw(n.trackExpr, instance, loopLocals) : fi;
                    renderNodes(n.body, parentDom, loopLocals, nk + "f[" + String(tk) + "]");
                  }
                }
                continue;
              }
              if (n.type === "switch") {
                var sv = evalExpr(n.expr, instance, locals, pipesMap);
                var swMatched = false;
                for (var ci = 0; ci < n.cases.length; ci++) {
                  if (Object.is(sv, evalExpr(n.cases[ci].expr, instance, locals, pipesMap))) {
                    renderNodes(n.cases[ci].body, parentDom, locals, nk + "c" + ci);
                    swMatched = true;
                    break;
                  }
                }
                if (!swMatched && n.defaultBranch) renderNodes(n.defaultBranch, parentDom, locals, nk + "d");
                continue;
              }
              if (n.type === "element") {
                (function (n, nk) {
                // Handle *ngIf / *ngFor structural directives
                if (n.structural && n.structural.length) {
                  var stDir = n.structural[0];
                  var restNode = Object.assign({}, n, { structural: n.structural.slice(1) });
                  if (stDir.name === "ngIf") {
                    if (evalExpr(stDir.expr, instance, locals, pipesMap)) renderNodes([restNode], parentDom, locals, nk + "si");
                    return;
                  }
                  if (stDir.name === "ngFor") {
                    var fm = /^\s*let\s+([A-Za-z_$][\w$]*)\s+of\s+([^;]+)(?:;\s*(.*))?$/.exec(stDir.expr);
                    if (fm) {
                      var sList = Array.from(evalExpr(fm[2].trim(), instance, locals, pipesMap) || []);
                      var idxName = null;
                      if (fm[3]) { var im = /index\s+as\s+([A-Za-z_$][\w$]*)/.exec(fm[3]); if (im) idxName = im[1]; }
                      for (var sfi = 0; sfi < sList.length; sfi++) {
                        var sl = Object.assign({}, locals, { $index: sfi });
                        sl[fm[1]] = sList[sfi];
                        if (idxName) sl[idxName] = sfi;
                        renderNodes([restNode], parentDom, sl, nk + "sf" + sfi);
                      }
                    }
                    return;
                  }
                }

                var tagLower = n.tag.toLowerCase();
                if (tagLower === "ng-container") {
                  renderNodes(n.children, parentDom, locals, nk);
                  return;
                }
                if (tagLower === "ng-content") {
                  var selAttr = n.attrs.filter(function (a) { return a.name === "select"; })[0];
                  var proj = mount.projectedNodes || [];
                  var slotSels = Cls.__ngContentSelectors || [];
                  proj.forEach(function (pn) {
                    if (selAttr) {
                      if (pn.nodeType === 1 && pn.matches && pn.matches(selAttr.value)) parentDom.appendChild(pn);
                    } else {
                      var claimedBySlot = pn.nodeType === 1 && pn.matches && slotSels.some(function (s) { return pn.matches(s); });
                      if (!claimedBySlot) parentDom.appendChild(pn);
                    }
                  });
                  return;
                }
                if (tagLower === "router-outlet") {
                  if (!hasRouterOutlet) throw new Error("NG0304: 'router-outlet' is not a known element. Import RouterOutlet in your component's imports array.");
                  var outletBox = doc.createElement("div");
                  outletBox.setAttribute("data-cq-router-outlet", "");
                  parentDom.appendChild(outletBox);
                  routerOutletHost = outletBox;
                  return;
                }

                // Child Angular Component?
                var ChildCls = childCompByTag[tagLower];
                if (ChildCls) {
                  var cHost = doc.createElement(n.tag);
                  n.attrs.forEach(function (a) { cHost.setAttribute(a.name, evalInterpolated(a.value, instance, locals, pipesMap)); });
                  var inputVals = {}, outputHandlers = {};
                  n.attrs.forEach(function (a) { inputVals[a.name] = evalInterpolated(a.value, instance, locals, pipesMap); });
                  n.props.forEach(function (p) { inputVals[p.name] = evalExpr(p.expr, instance, locals, pipesMap); });
                  n.events.forEach(function (ev) {
                    outputHandlers[ev.name] = function (val) {
                      var l2 = Object.assign({}, locals, { $event: val });
                      execStmt(ev.expr, instance, l2);
                      app.renderAll();
                      scheduleEffects();
                    };
                  });
                  n.twoWay.forEach(function (tw) {
                    var acc = resolveTwoWay(tw.expr, instance, locals);
                    if (acc) {
                      inputVals[tw.name] = acc.get();
                      outputHandlers[tw.name + "Change"] = function (val) { acc.set(val); app.renderAll(); scheduleEffects(); };
                    }
                  });
                  var childKey = nk + ":" + ChildCls.name;
                  seenChildKeys[childKey] = true;
                  var cm = childMounts[childKey];
                  if (!cm) { cm = createComponentMount(ChildCls, cHost); childMounts[childKey] = cm; }
                  else { cm.hostEl = cHost; if (ChildCls.__ngScopeAttr) cHost.setAttribute(ChildCls.__ngScopeAttr, ""); }
                  // Render projected content in parent scope
                  var projFrag = doc.createDocumentFragment();
                  renderNodes(n.children, projFrag, locals, nk + "proj");
                  cm.projectedNodes = Array.prototype.slice.call(projFrag.childNodes);
                  cm.applyInputs(inputVals, outputHandlers);
                  n.refs.forEach(function (r) { refMap[r.name] = cm.instance; });
                  cm.render();
                  parentDom.appendChild(cHost);
                  return;
                }

                var el = doc.createElement(n.tag);
                if (Cls.__ngScopeAttr) el.setAttribute(Cls.__ngScopeAttr, "");
                var formGroupObj = null;
                var formControlNameVal = null;
                var activeClass = null, linkTarget = null;
                var isControlled = false;

                n.attrs.forEach(function (a) {
                  var av = evalInterpolated(a.value, instance, locals, pipesMap);
                  if (a.name === "routerLink") { linkTarget = av; el.setAttribute("href", av); }
                  else if (a.name === "routerLinkActive") activeClass = av;
                  else if (a.name === "formControlName") { formControlNameVal = av; isControlled = true; }
                  else {
                    if (a.name === "value" || a.name === "checked") isControlled = true;
                    el.setAttribute(a.name, av);
                  }
                });

                n.props.forEach(function (p) {
                  var pv = evalExpr(p.expr, instance, locals, pipesMap);
                  if (p.name === "routerLink") {
                    linkTarget = Array.isArray(pv) ? "/" + pv.map(function (s) { return String(s).replace(/^\/+|\/+$/g, ""); }).filter(Boolean).join("/") : String(pv);
                    el.setAttribute("href", linkTarget);
                  } else if (p.name === "formGroup") {
                    if (!hasReactiveForms) throw new Error("Can't bind to 'formGroup'. Import ReactiveFormsModule in your component's imports array.");
                    formGroupObj = pv;
                  } else if (p.name === "formControl") {
                    if (!hasReactiveForms) throw new Error("Can't bind to 'formControl'. Import ReactiveFormsModule in your component's imports array.");
                    isControlled = true;
                    bindFormControlEl(el, pv, app);
                  } else if (p.name.indexOf("class.") === 0) {
                    el.classList.toggle(p.name.slice(6), !!pv);
                  } else if (p.name === "ngClass" || p.name === "class") {
                    if (typeof pv === "string") el.className = pv;
                    else if (Array.isArray(pv)) pv.forEach(function (c) { if (c) el.classList.add(c); });
                    else if (pv && typeof pv === "object") Object.keys(pv).forEach(function (c) { el.classList.toggle(c, !!pv[c]); });
                  } else if (p.name.indexOf("style.") === 0) {
                    var sp = p.name.slice(6).split(".");
                    el.style[sp[0]] = pv == null ? "" : (sp[1] ? String(pv) + sp[1] : String(pv));
                  } else if (p.name === "ngStyle" || p.name === "style") {
                    if (pv && typeof pv === "object") Object.keys(pv).forEach(function (k) { el.style[k] = pv[k]; });
                  } else if (p.name.indexOf("attr.") === 0) {
                    var an = p.name.slice(5);
                    if (pv === null || pv === undefined || pv === false) el.removeAttribute(an);
                    else el.setAttribute(an, String(pv));
                  } else if (p.name === "disabled" || p.name === "checked" || p.name === "hidden" || p.name === "selected" || p.name === "readOnly" || p.name === "required") {
                    if (p.name === "checked") isControlled = true;
                    el[p.name] = !!pv;
                    if (pv) el.setAttribute(p.name.toLowerCase(), ""); else el.removeAttribute(p.name.toLowerCase());
                  } else if (p.name === "value") {
                    isControlled = true;
                    el.value = pv == null ? "" : String(pv);
                  } else if (p.name === "innerHTML") {
                    el.innerHTML = pv == null ? "" : String(pv);
                  } else {
                    el[p.name] = pv;
                  }
                });

                if (linkTarget !== null) {
                  (function (href) {
                    el.addEventListener("click", function (e) {
                      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                      e.preventDefault();
                      navigateTo(href);
                    });
                    if (activeClass) {
                      var curPath = currentUrl.split("?")[0];
                      var isExact = href === "/";
                      var match = isExact ? curPath === "/" : (curPath === href || curPath.indexOf(href + "/") === 0);
                      activeClass.split(/\s+/).filter(Boolean).forEach(function (cls) { el.classList.toggle(cls, match); });
                    }
                  })(linkTarget);
                }

                // Two-way [(ngModel)]
                n.twoWay.forEach(function (tw) {
                  if (tw.name === "ngModel") {
                    isControlled = true;
                    if (!hasFormsModule) throw new Error("NG8002: Can't bind to 'ngModel' since it isn't a known property of '<" + n.tag + ">'. Import FormsModule in your component's imports array.");
                    var acc = resolveTwoWay(tw.expr, instance, locals);
                    if (acc) {
                      var cur = acc.get();
                      if (el.type === "checkbox") {
                        el.checked = !!cur;
                        el.addEventListener("change", function () { acc.set(!!el.checked); app.renderAll(); scheduleEffects(); });
                      } else {
                        el.value = cur == null ? "" : String(cur);
                        var evName = el.tagName === "SELECT" ? "change" : "input";
                        el.addEventListener(evName, function () {
                          var v = el.type === "number" && el.value !== "" ? Number(el.value) : el.value;
                          acc.set(v);
                          app.renderAll();
                          scheduleEffects();
                        });
                      }
                    }
                  }
                });

                if (!isControlled && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")) {
                  el.__cqNk = nk;
                  mount._uncontrolled.push(el);
                  if (nk in prevByNk) {
                    el.value = prevByNk[nk].value;
                    el.checked = prevByNk[nk].checked;
                  }
                }

                n.refs.forEach(function (r) { try { el.nativeElement = el; } catch (e) {} refMap[r.name] = el; });
                var childLocals = Object.assign({}, locals, refMap, { __cqRefs: refMap });

                // Events
                n.events.forEach(function (ev) {
                  var evParts = ev.name.split(".");
                  var domEv = evParts[0];
                  var keyFilter = evParts[1] || null;
                  if (domEv === "ngSubmit") domEv = "submit";
                  el.addEventListener(domEv, function (e) {
                    if (domEv === "submit" && e && typeof e.preventDefault === "function") e.preventDefault();
                    if (keyFilter && e.key && e.key.toLowerCase() !== keyFilter.toLowerCase()) return;
                    var l2 = Object.assign({}, childLocals, { $event: e });
                    execStmt(ev.expr, instance, l2);
                    app.renderAll();
                    scheduleEffects();
                  });
                });

                if (formGroupObj) childLocals.__cqFormGroup = formGroupObj;
                if (formControlNameVal && locals.__cqFormGroup) {
                  var ctrl = locals.__cqFormGroup.get(formControlNameVal);
                  if (ctrl) bindFormControlEl(el, ctrl, app);
                }
                renderNodes(n.children, el, childLocals, nk);
                parentDom.appendChild(el);
                })(n, nk);
              }
            }
          }

          renderNodes(Cls.__ngAst, frag, { __cqRefs: refMap }, "r");
          // Clean up unmounted child components
          Object.keys(childMounts).forEach(function (k) {
            if (!seenChildKeys[k]) { childMounts[k].destroy(); delete childMounts[k]; }
          });

          targetHost.innerHTML = "";
          targetHost.appendChild(frag);

          // Bind @ViewChild references
          if (Cls.__ngViewChildren) {
            Object.keys(Cls.__ngViewChildren).forEach(function (propKey) {
              var sel = Cls.__ngViewChildren[propKey];
              if (typeof sel === "string") instance[propKey] = refMap[sel] || targetHost.querySelector(sel) || null;
            });
          }

          // Render <router-outlet> if present
          if (routerOutletHost && routerRoutes.length) {
            var m = matchRoute(currentUrl.split("?")[0], routerRoutes);
            if (m && m.route.component) {
              var qStr = currentUrl.indexOf("?") !== -1 ? currentUrl.slice(currentUrl.indexOf("?") + 1) : "";
              var qp = {};
              new URLSearchParams(qStr).forEach(function (v, k) { qp[k] = v; });
              routeSingleton.snapshot = {
                params: m.params,
                queryParams: qp,
                paramMap: makeParamMap(m.params),
                queryParamMap: makeParamMap(qp),
              };
              var rKey = m.route.component.name + ":" + currentUrl;
              if (!mount.activeRouteComp || mount.activeRouteKey !== rKey) {
                if (mount.activeRouteComp) mount.activeRouteComp.destroy();
                var rEl = doc.createElement("div");
                mount.activeRouteKey = rKey;
                mount.activeRouteComp = createComponentMount(m.route.component, rEl);
                mount.activeRouteComp.applyInputs(m.params, {});
              }
              mount.activeRouteComp.render();
              routerOutletHost.appendChild(mount.activeRouteComp.hostEl);
            }
          }

          if (!viewInited) {
            viewInited = true;
            if (typeof instance.ngAfterViewInit === "function") instance.ngAfterViewInit();
          }

          // Restore focus if needed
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
        },
        destroy: function () {
          if (mount._destroyed) return;
          mount._destroyed = true;
          (mount.outputSubs || []).forEach(function (s) { s.unsubscribe(); });
          if (mount.activeRouteComp) mount.activeRouteComp.destroy();
          Object.keys(childMounts).forEach(function (k) { childMounts[k].destroy(); });
          if (typeof instance.ngOnDestroy === "function") instance.ngOnDestroy();
        },
      };
      allMounts.add(mount);
      return mount;
    }

    function bindFormControlEl(el, ctrl, appRef) {
      if (el.type === "checkbox") {
        el.checked = !!ctrl.value;
        el.addEventListener("change", function () { ctrl.dirty = true; ctrl.setValue(!!el.checked); });
      } else {
        el.value = ctrl.value == null ? "" : String(ctrl.value);
        var evName = el.tagName === "SELECT" ? "change" : "input";
        el.addEventListener(evName, function () { ctrl.dirty = true; ctrl.setValue(el.value); });
      }
      el.addEventListener("blur", function () { ctrl.markAsTouched(); });
      el.classList.toggle("ng-valid", ctrl.valid);
      el.classList.toggle("ng-invalid", ctrl.invalid);
      el.classList.toggle("ng-touched", ctrl.touched);
      el.classList.toggle("ng-dirty", ctrl.dirty);
    }

    // Load files to find bootstrap or root component
    bootstrapConfig = null;
    routerRoutes = [];
    currentUrl = "/";
    historyStack = ["/"];
    routerSingleton.url = "/";

    var fileNames = Object.keys(files);
    // Load main.ts first if present, else app/app.routes.ts then app/app.component.ts then all ts files
    if (files["main.ts"]) {
      indexExports("main.ts", loadModule("main.ts").exports);
    }
    fileNames.forEach(function (fn) {
      if (/\.(ts|js)$/.test(fn) && fn !== "main.ts") {
        indexExports(fn, loadModule(fn).exports);
      }
    });

    // Auto-discover routes if app/app.routes.ts exists and wasn't passed to provideRouter
    if (!routerRoutes.length && files["app/app.routes.ts"]) {
      var rexp = loadModule("app/app.routes.ts").exports;
      if (rexp && Array.isArray(rexp.routes)) routerRoutes = rexp.routes;
    }

    var RootComp = bootstrapConfig && bootstrapConfig.rootComp;
    if (!RootComp) {
      // Find AppComponent or App or first @Component in app/app.component.ts
      var cand = files["app/app.component.ts"] ? loadModule("app/app.component.ts").exports : null;
      if (cand) {
        RootComp = cand.AppComponent || cand.App || cand.default;
        if (!RootComp) {
          Object.keys(cand).forEach(function (k) { if (!RootComp && cand[k] && cand[k].__ngComp) RootComp = cand[k]; });
        }
      }
      if (!RootComp) {
        fileNames.forEach(function (fn) {
          if (RootComp || !/\.ts$/.test(fn)) return;
          var ex = loadModule(fn).exports;
          Object.keys(ex).forEach(function (k) { if (!RootComp && ex[k] && ex[k].__ngComp) RootComp = ex[k]; });
        });
      }
    }
    if (!RootComp) throw new Error("No root @Component found. Define and export AppComponent in app/app.component.ts.");

    var rootHost = doc.createElement((RootComp.__ngComp && RootComp.__ngComp.selector) || "app-root");
    rootEl.innerHTML = "";
    rootEl.appendChild(rootHost);
    var rootMount = createComponentMount(RootComp, rootHost);

    app.renderAll = function () {
      if (app.disposed) return;
      app.rendering = true;
      try { rootMount.render(); } finally { app.rendering = false; }
      scheduleEffects();
    };

    navigateTo = function (href, fromHistory) {
      var u = new URL(href, ORIGIN + currentUrl);
      currentUrl = u.pathname + u.search;
      routerSingleton.url = currentUrl;
      if (!fromHistory) historyStack.push(currentUrl);
      if (chrome) chrome.setUrl(currentUrl);
      app.renderAll();
      return settle();
    };
    if (chrome) {
      chrome.setUrl(currentUrl);
      chrome.onNavigate(function (where) {
        if (where === "back") {
          if (historyStack.length > 1) { historyStack.pop(); navigateTo(historyStack[historyStack.length - 1], true); }
        } else {
          navigateTo(where);
        }
      });
    }

    app.renderAll();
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
    diSingletons = new Map();
    diSingletons.set(Router, routerSingleton);
    diSingletons.set(ActivatedRoute, routeSingleton);
    pendingEffects = [];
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

  function makeHelpers(boot) {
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
      $instance: function () { return boot.rootMount.instance; },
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
        try {
          boot = runSingleBoot();
        } catch (e) {
          results.push({ name: t.name, passed: false, message: errmsg(e) });
          return;
        }
        var h = makeHelpers(boot);
        var names = Object.keys(h);
        var vals = names.map(function (k) { return h[k]; });
        var fn = new Function(names.join(","), '"use strict"; return (async function(){ return (' + t.value + '); })();');
        return settle().then(function () {
          return fn.apply(null, vals);
        }).then(function (ok) {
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
      try {
        liveBoot = runSingleBoot();
        return settle();
      } catch (e) {
        onLog(errmsg(e));
        return Promise.resolve();
      }
    }
    function unmount() {
      if (liveBoot) { liveBoot.app.destroy(); liveBoot = null; }
      restoreConsole();
      restoreReflect();
    }
    return { logs: logs, error: initialError, results: results, start: start, unmount: unmount };
  });
}
`;

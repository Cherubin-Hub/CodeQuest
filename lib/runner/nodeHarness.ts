/**
 * Plain-JS source of the Node.js lesson runner. It runs in a sandboxed Web Worker in the browser
 * (lib/runner/runNode.ts) and in the content checker (scripts/verify-content.ts), so lessons are
 * graded the same way everywhere. Kept as a string so it ships verbatim into the worker.
 * Do not use backticks or dollar-brace inside it.
 *
 *   __cq_node_run(env, files, source, tests) -> Promise<{ logs, error, results }>
 *
 * env:   { macrotask(fn), onRejection(handler) -> unsubscribe }
 * files: [{ name, content, compiled?, error?, learner }]  (compiled = JS after sucrase's import
 *        transform; the first learner .js file is the entry point, run like `node index.js`)
 *
 * Nothing touches the real machine: the built-in modules are small in-memory stand-ins.
 *  - fs / fs/promises: a virtual folder (/app) holding the lesson's files
 *  - path, events, util, os, url, querystring, assert, crypto (randomUUID, randomInt, sha256),
 *    timers/promises, readline (reading lines from a file stream)
 *  - http: createServer + listen register the server; tests (and fetch to localhost) call it
 *  - express: an Express 5-compatible subset (routing, params, query, json, Router, static)
 *  - timers run on a simulated clock, so setTimeout(fn, 5000) is instant and ordered
 *
 * Test types: exitcode (the process exit code equals the value; a crash is 1), expr (async, evaluated inside the entry file after the program settles, so it can
 * use the learner's variables and functions by name), output, includes, code, nocode.
 * Helpers in expr tests: $logs() -> array of lines, $out() -> all output, $file(p) -> text or null,
 * $files() -> paths, $req(method, path, { body, headers, port }) -> { status, headers, body, json() },
 * $exit() -> exit code or null, $exports(name) -> module.exports of a learner file.
 */
export const NODE_RUNNER = String.raw`
function __cq_node_run(env, inputFiles, source, tests) {
  var CWD = "/app";
  var logs = [];
  var partial = "";
  var groupIndent = "";
  var fatal = null;
  var exited = false;
  var exitCode = null;
  var LOG_CAP = 2000;

  // ---------- formatting (close to Node's util.inspect) ----------
  function quote(s) {
    if (s.indexOf("'") === -1) return "'" + s.replace(/\n/g, "\\n") + "'";
    if (s.indexOf('"') === -1) return '"' + s.replace(/\n/g, "\\n") + '"';
    return "'" + s.replace(/'/g, "\\'").replace(/\n/g, "\\n") + "'";
  }
  function keyName(k) { return /^[A-Za-z_$][\w$]*$/.test(k) ? k : quote(k); }
  function inspect(v, depth, seen) {
    depth = depth || 0;
    seen = seen || [];
    var t = typeof v;
    if (t === "string") return depth ? quote(v) : v;
    if (t === "number") return Object.is(v, -0) ? "-0" : String(v);
    if (t === "bigint") return String(v) + "n";
    if (t === "symbol") return v.toString();
    if (v === undefined) return "undefined";
    if (v === null) return "null";
    if (t === "boolean") return String(v);
    if (t === "function") {
      if (/^class[\s{]/.test(Function.prototype.toString.call(v))) return "[class " + (v.name || "(anonymous)") + "]";
      return v.name ? "[Function: " + v.name + "]" : "[Function (anonymous)]";
    }
    if (seen.indexOf(v) !== -1) return "[Circular *1]";
    if (v instanceof Error) return depth ? "[" + errName(v) + "]" : errName(v);
    if (v instanceof Date) return isNaN(v.getTime()) ? "Invalid Date" : v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (typeof Promise !== "undefined" && v instanceof Promise) return "Promise { <pending> }";
    if (v instanceof CqBuffer) {
      var hex = [];
      for (var bi = 0; bi < Math.min(v.length, 50); bi++) hex.push((v[bi] < 16 ? "0" : "") + v[bi].toString(16));
      return "<Buffer" + (hex.length ? " " + hex.join(" ") : "") + (v.length > 50 ? " ... " + (v.length - 50) + " more bytes" : "") + ">";
    }
    var next = seen.concat([v]);
    var parts, open, close, prefix = "";
    if (Array.isArray(v)) {
      if (depth > 2) return "[Array]";
      parts = [];
      for (var i = 0; i < v.length && i < 100; i++) parts.push(i in v ? inspect(v[i], depth + 1, next) : "<1 empty item>");
      if (v.length > 100) parts.push("... " + (v.length - 100) + " more items");
      Object.keys(v).forEach(function (k) { if (!/^\d+$/.test(k)) parts.push(keyName(k) + ": " + inspect(v[k], depth + 1, next)); });
      open = "["; close = "]";
    } else if (v instanceof Map) {
      if (depth > 2) return "[Map]";
      parts = [];
      v.forEach(function (val, k) { parts.push(inspect(k, depth + 1, next) + " => " + inspect(val, depth + 1, next)); });
      prefix = "Map(" + v.size + ") "; open = "{"; close = "}";
    } else if (v instanceof Set) {
      if (depth > 2) return "[Set]";
      parts = [];
      v.forEach(function (val) { parts.push(inspect(val, depth + 1, next)); });
      prefix = "Set(" + v.size + ") "; open = "{"; close = "}";
    } else {
      var proto = Object.getPrototypeOf(v);
      var ctor = proto && proto.constructor && proto.constructor.name;
      if (proto === null) prefix = "[Object: null prototype] ";
      else if (ctor && ctor !== "Object") prefix = ctor + " ";
      if (depth > 2) return "[" + (ctor && ctor !== "Object" ? ctor : "Object") + "]";
      parts = Object.keys(v).map(function (k) { return keyName(k) + ": " + inspect(v[k], depth + 1, next); });
      open = "{"; close = "}";
    }
    if (!parts.length) return prefix + open + close;
    var one = prefix + open + " " + parts.join(", ") + " " + close;
    if (one.length <= 72 && one.indexOf("\n") === -1) return one;
    var pad = "  ";
    return prefix + open + "\n" + parts.map(function (p) { return pad + p.replace(/\n/g, "\n" + pad); }).join(",\n") + "\n" + close;
  }
  function errName(e) { return (e && e.name ? e.name : "Error") + ": " + (e && e.message !== undefined ? e.message : String(e)); }
  function format(args) {
    args = Array.prototype.slice.call(args);
    var head = "";
    if (typeof args[0] === "string" && /%[sdifjoOc%]/.test(args[0])) {
      head = args.shift().replace(/%([sdifjoOc%])/g, function (m, k) {
        if (k === "%") return "%";
        if (!args.length) return m;
        var a = args.shift();
        if (k === "s") return typeof a === "string" ? a : inspect(a, 1);
        if (k === "d" || k === "i") return String(k === "i" ? parseInt(a, 10) : Number(a));
        if (k === "f") return String(parseFloat(a));
        if (k === "j") return JSON.stringify(a);
        if (k === "c") return "";
        return inspect(a, 1);
      });
      return [head].concat(args.map(function (a) { return inspect(a, 0); })).join(" ");
    }
    return args.map(function (a) { return inspect(a, 0); }).join(" ");
  }

  // ---------- output ----------
  function write(text) {
    if (logs.length >= LOG_CAP) return;
    text = partial + String(text);
    var lines = text.split("\n");
    partial = lines.pop();
    lines.forEach(function (l) { if (logs.length < LOG_CAP) logs.push(l); });
    if (logs.length >= LOG_CAP) logs.push("(CodeQuest stopped showing output after " + LOG_CAP + " lines.)");
  }
  function line(text) { write(String(text).split("\n").map(function (l) { return groupIndent + l; }).join("\n") + "\n"); }
  var counts = {}, timersStart = {};
  var fakeConsole = {
    log: function () { line(format(arguments)); },
    table: function (d) { line(format([d])); },
    dir: function (v) { line(inspect(v, 0)); },
    group: function () { if (arguments.length) line(format(arguments)); groupIndent += "  "; },
    groupEnd: function () { groupIndent = groupIndent.slice(2); },
    count: function (label) { label = label === undefined ? "default" : String(label); counts[label] = (counts[label] || 0) + 1; line(label + ": " + counts[label]); },
    countReset: function (label) { counts[label === undefined ? "default" : String(label)] = 0; },
    time: function (label) { timersStart[label === undefined ? "default" : String(label)] = clock; },
    timeEnd: function (label) { label = label === undefined ? "default" : String(label); line(label + ": " + (clock - (timersStart[label] || 0)).toFixed(3) + "ms"); },
    assert: function (ok) { if (!ok) line("Assertion failed" + (arguments.length > 1 ? ": " + format(Array.prototype.slice.call(arguments, 1)) : "")); },
    trace: function () { line("Trace: " + format(arguments)); },
  };
  fakeConsole.info = fakeConsole.log;
  fakeConsole.debug = fakeConsole.log;
  fakeConsole.warn = fakeConsole.log;
  fakeConsole.error = fakeConsole.log;
  fakeConsole.groupCollapsed = fakeConsole.group;
  fakeConsole.timeLog = fakeConsole.timeEnd;

  // ---------- simulated event loop ----------
  var clock = 0, seq = 0, timers = [], immediates = [];
  var TIME_CAP = 60000;
  var timeCapHit = false;
  function Timeout(id) { this._id = id; }
  Timeout.prototype.ref = function () { return this; };
  Timeout.prototype.unref = function () { return this; };
  Timeout.prototype.hasRef = function () { return true; };
  Timeout.prototype.refresh = function () { var me = this; timers.forEach(function (t) { if (t.id === me._id) t.at = clock + t.ms; }); return this; };
  Timeout.prototype[Symbol.toPrimitive] = function () { return this._id; };
  function addTimer(fn, ms, args, repeat) {
    if (typeof fn !== "function") throw new TypeError('The "callback" argument must be of type function. Received ' + inspect(fn, 1));
    ms = Math.max(1, Math.floor(Number(ms)) || 1);
    var id = ++seq;
    timers.push({ id: id, at: clock + ms, ms: ms, seq: id, fn: fn, args: args, repeat: repeat });
    return new Timeout(id);
  }
  function clearTimer(h) {
    if (h === undefined || h === null) return;
    var id = typeof h === "object" ? h._id : Number(h);
    timers = timers.filter(function (t) { return t.id !== id; });
    immediates = immediates.filter(function (t) { return t.id !== id; });
  }
  function fakeSetTimeout(fn, ms) { return addTimer(fn, ms, Array.prototype.slice.call(arguments, 2), false); }
  function fakeSetInterval(fn, ms) { return addTimer(fn, ms, Array.prototype.slice.call(arguments, 2), true); }
  function fakeSetImmediate(fn) {
    var id = ++seq;
    immediates.push({ id: id, fn: fn, args: Array.prototype.slice.call(arguments, 1) });
    return new Timeout(id);
  }
  function guard(fn, args) {
    try { fn.apply(null, args || []); } catch (e) { crash(e); }
  }
  function crash(e) {
    if (e && e.__cqExit) return;
    if (!fatal) fatal = errName(e);
    stop();
  }
  function stop() { exited = true; timers = []; immediates = []; }
  function runNextTimer() {
    timers.sort(function (a, b) { return a.at - b.at || a.seq - b.seq; });
    var t = timers[0];
    if (t.at > TIME_CAP) { timeCapHit = true; timers = []; return; }
    clock = Math.max(clock, t.at);
    if (t.repeat) { t.at = clock + t.ms; t.seq = ++seq; } else timers.shift();
    guard(t.fn, t.args);
  }
  // Runs queued callbacks until the program has nothing left to do (or isDone() says stop).
  function drive(isDone) {
    var steps = 0, idle = 0;
    return new Promise(function (resolve) {
      function loop() {
        env.macrotask(function () {
          if (exited || ++steps > 20000) return resolve();
          if (isDone && isDone()) return resolve();
          if (immediates.length) { var q = immediates; immediates = []; q.forEach(function (t) { guard(t.fn, t.args); }); idle = 0; return loop(); }
          if (timers.length) { runNextTimer(); idle = 0; return loop(); }
          if (!isDone || ++idle > 50) return resolve();
          loop();
        });
      }
      loop();
    });
  }

  // ---------- virtual file system ----------
  var vfs = {};          // absolute path -> text
  var dirs = { "/": true, "/app": true };
  function addDirsFor(p) { var d = pathMod.dirname(p); while (d && !dirs[d]) { dirs[d] = true; d = pathMod.dirname(d); } }
  function abs(p) {
    if (p && typeof p === "object" && p.href) p = fileURLToPath(p);
    if (typeof p !== "string") throw new TypeError('The "path" argument must be of type string. Received ' + inspect(p, 1));
    return pathMod.resolve(CWD, p);
  }
  function fsError(code, syscall, p, dest) {
    var msgs = { ENOENT: "no such file or directory", EEXIST: "file already exists", EISDIR: "illegal operation on a directory", ENOTDIR: "not a directory", ENOTEMPTY: "directory not empty" };
    var e = new Error(code + ": " + msgs[code] + ", " + syscall + " '" + p + "'" + (dest ? " -> '" + dest + "'" : ""));
    e.code = code; e.syscall = syscall; e.path = p;
    e.errno = { ENOENT: -2, EEXIST: -17, EISDIR: -21, ENOTDIR: -20, ENOTEMPTY: -39 }[code];
    return e;
  }
  function encOf(o) { return typeof o === "string" ? o : o && o.encoding ? o.encoding : null; }
  function toText(data) {
    if (data instanceof Uint8Array) return new TextDecoder().decode(data);
    if (typeof data === "string") return data;
    if (data === undefined || data === null) throw new TypeError('The "data" argument must be of type string or an instance of Buffer. Received ' + inspect(data, 1));
    if (typeof data === "object") throw new TypeError('The "data" argument must be of type string or an instance of Buffer. Received an instance of ' + (data.constructor && data.constructor.name || "Object") + ". (Tip: JSON.stringify() turns an object into text.)");
    return String(data);
  }
  function requireParent(p, original, syscall) {
    if (!dirs[pathMod.dirname(p)]) throw fsError("ENOENT", syscall, original);
  }
  function stats(p) {
    var isDir = !!dirs[p];
    return {
      size: isDir ? 4096 : new TextEncoder().encode(vfs[p]).length,
      isFile: function () { return !isDir; },
      isDirectory: function () { return isDir; },
      isSymbolicLink: function () { return false; },
      mtime: new Date(0), birthtime: new Date(0), mtimeMs: 0, mode: isDir ? 16877 : 33188,
    };
  }
  var fsSync = {
    readFileSync: function (p, o) {
      var a = abs(p);
      if (dirs[a]) throw fsError("EISDIR", "read", p);
      if (!(a in vfs)) throw fsError("ENOENT", "open", p);
      var enc = encOf(o);
      return enc ? vfs[a] : CqBuffer.from(vfs[a]);
    },
    writeFileSync: function (p, data, o) {
      var a = abs(p);
      if (dirs[a]) throw fsError("EISDIR", "open", p);
      requireParent(a, p, "open");
      if (o && o.flag === "a") vfs[a] = (vfs[a] || "") + toText(data); else vfs[a] = toText(data);
    },
    appendFileSync: function (p, data) {
      var a = abs(p);
      if (dirs[a]) throw fsError("EISDIR", "open", p);
      requireParent(a, p, "open");
      vfs[a] = (vfs[a] || "") + toText(data);
    },
    existsSync: function (p) { try { var a = abs(p); return a in vfs || !!dirs[a]; } catch (e) { return false; } },
    mkdirSync: function (p, o) {
      var a = abs(p);
      var recursive = o && o.recursive;
      if (dirs[a] || a in vfs) { if (recursive && dirs[a]) return undefined; throw fsError("EEXIST", "mkdir", p); }
      if (!recursive && !dirs[pathMod.dirname(a)]) throw fsError("ENOENT", "mkdir", p);
      addDirsFor(a + "/x");
      return recursive ? a : undefined;
    },
    readdirSync: function (p, o) {
      var a = abs(p);
      if (a in vfs) throw fsError("ENOTDIR", "scandir", p);
      if (!dirs[a]) throw fsError("ENOENT", "scandir", p);
      var names = {};
      var pre = a === "/" ? "/" : a + "/";
      Object.keys(vfs).concat(Object.keys(dirs)).forEach(function (k) {
        if (k.indexOf(pre) === 0 && k !== a) { var rest = k.slice(pre.length).split("/")[0]; if (rest) names[rest] = true; }
      });
      var list = Object.keys(names).sort();
      if (o && o.withFileTypes) return list.map(function (n) { var full = pre + n; return { name: n, parentPath: a, isFile: function () { return !dirs[full]; }, isDirectory: function () { return !!dirs[full]; } }; });
      return list;
    },
    statSync: function (p) { var a = abs(p); if (!(a in vfs) && !dirs[a]) throw fsError("ENOENT", "stat", p); return stats(a); },
    unlinkSync: function (p) { var a = abs(p); if (dirs[a]) throw fsError("EISDIR", "unlink", p); if (!(a in vfs)) throw fsError("ENOENT", "unlink", p); delete vfs[a]; },
    rmSync: function (p, o) {
      var a = abs(p);
      if (a in vfs) { delete vfs[a]; return; }
      if (!dirs[a]) { if (o && o.force) return; throw fsError("ENOENT", "rm", p); }
      if (!(o && o.recursive)) { var e = new Error("Path is a directory: rm returned EISDIR (is a directory) " + p); e.code = "ERR_FS_EISDIR"; throw e; }
      var pre = a + "/";
      Object.keys(vfs).forEach(function (k) { if (k.indexOf(pre) === 0) delete vfs[k]; });
      Object.keys(dirs).forEach(function (k) { if (k === a || k.indexOf(pre) === 0) delete dirs[k]; });
    },
    rmdirSync: function (p) {
      var a = abs(p);
      if (!dirs[a]) throw fsError("ENOENT", "rmdir", p);
      if (fsSync.readdirSync(p).length) throw fsError("ENOTEMPTY", "rmdir", p);
      delete dirs[a];
    },
    renameSync: function (from, to) {
      var a = abs(from), b = abs(to);
      if (!(a in vfs)) throw fsError("ENOENT", "rename", from, to);
      requireParent(b, to, "rename");
      vfs[b] = vfs[a]; delete vfs[a];
    },
    copyFileSync: function (from, to) {
      var a = abs(from), b = abs(to);
      if (!(a in vfs)) throw fsError("ENOENT", "copyfile", from, to);
      requireParent(b, to, "copyfile");
      vfs[b] = vfs[a];
    },
    accessSync: function (p) { var a = abs(p); if (!(a in vfs) && !dirs[a]) throw fsError("ENOENT", "access", p); },
  };
  var fsMod = {};
  var fsPromises = {};
  Object.keys(fsSync).forEach(function (name) {
    var fn = fsSync[name];
    fsMod[name] = fn;
    if (name === "existsSync") return;
    var base = name.replace(/Sync$/, "");
    fsMod[base] = function () {
      var args = Array.prototype.slice.call(arguments);
      var cb = typeof args[args.length - 1] === "function" ? args.pop() : null;
      if (!cb) throw new TypeError('The "cb" argument must be of type function. Received undefined');
      fakeSetImmediate(function () {
        var r, err = null;
        try { r = fn.apply(null, args); } catch (e) { err = e; }
        if (base === "exists") cb(r); else cb(err, r);
      });
    };
    fsPromises[base] = function () {
      var args = arguments;
      return new Promise(function (resolve, reject) {
        fakeSetImmediate(function () { try { resolve(fn.apply(null, args)); } catch (e) { reject(e); } });
      });
    };
  });
  fsMod.promises = fsPromises;
  fsMod.constants = { F_OK: 0, R_OK: 4, W_OK: 2, X_OK: 1 };
  fsMod.createReadStream = function (p, o) {
    var s = new EventEmitter();
    var enc = encOf(o);
    s.pipe = function (dest) { s.on("data", function (c) { dest.write(c); }); s.on("end", function () { if (dest.end) dest.end(); }); return dest; };
    s.setEncoding = function (e) { enc = e; return s; };
    s.__cqText = null;
    fakeSetImmediate(function () {
      try { var t = fsSync.readFileSync(p, "utf8"); s.__cqText = t; s.emit("open"); s.emit("data", enc ? t : CqBuffer.from(t)); s.emit("end"); s.emit("close"); }
      catch (e) { if (s.listenerCount("error")) s.emit("error", e); else crash(e); }
    });
    s.__cqPath = p;
    return s;
  };
  fsMod.createWriteStream = function (p, o) {
    var a = abs(p);
    requireParent(a, p, "open");
    if (!(o && o.flags === "a")) vfs[a] = "";
    var s = new EventEmitter();
    s.write = function (c) { vfs[a] = (vfs[a] || "") + toText(c); return true; };
    s.end = function (c) { if (c !== undefined && typeof c !== "function") s.write(c); fakeSetImmediate(function () { s.emit("finish"); s.emit("close"); }); };
    return s;
  };

  // ---------- path ----------
  function normalizeParts(parts, absolute) {
    var out = [];
    parts.forEach(function (p) {
      if (!p || p === ".") return;
      if (p === "..") { if (out.length && out[out.length - 1] !== "..") out.pop(); else if (!absolute) out.push(".."); }
      else out.push(p);
    });
    return out;
  }
  var pathMod = {
    sep: "/", delimiter: ":",
    normalize: function (p) {
      var a = p.charAt(0) === "/";
      var trailing = p.length > 1 && p.charAt(p.length - 1) === "/";
      var r = normalizeParts(p.split("/"), a).join("/");
      return (a ? "/" : "") + (r || (a ? "" : ".")) + (trailing && r ? "/" : "");
    },
    join: function () {
      var parts = Array.prototype.filter.call(arguments, function (x) { if (typeof x !== "string") throw new TypeError('The "path" argument must be of type string. Received ' + inspect(x, 1)); return x !== ""; });
      return parts.length ? pathMod.normalize(parts.join("/")) : ".";
    },
    resolve: function () {
      var r = "";
      for (var i = arguments.length - 1; i >= 0; i--) {
        var p = arguments[i];
        if (typeof p !== "string") throw new TypeError('The "path" argument must be of type string. Received ' + inspect(p, 1));
        if (!p) continue;
        r = p + (r ? "/" + r : "");
        if (p.charAt(0) === "/") break;
      }
      if (r.charAt(0) !== "/") r = CWD + (r ? "/" + r : "");
      var out = "/" + normalizeParts(r.split("/"), true).join("/");
      return out;
    },
    isAbsolute: function (p) { return p.charAt(0) === "/"; },
    dirname: function (p) {
      if (!p) return ".";
      var s = p.replace(/\/+$/, "");
      if (!s) return "/";
      var i = s.lastIndexOf("/");
      if (i === -1) return ".";
      return i === 0 ? "/" : s.slice(0, i);
    },
    basename: function (p, ext) {
      var b = p.replace(/\/+$/, "");
      b = b.slice(b.lastIndexOf("/") + 1);
      if (ext && b.slice(-ext.length) === ext && b !== ext) b = b.slice(0, -ext.length);
      return b;
    },
    extname: function (p) {
      var b = pathMod.basename(p);
      var i = b.lastIndexOf(".");
      return i <= 0 ? "" : b.slice(i);
    },
    parse: function (p) {
      var base = pathMod.basename(p), ext = pathMod.extname(p);
      var dir = p.indexOf("/") === -1 ? "" : pathMod.dirname(p);
      return { root: p.charAt(0) === "/" ? "/" : "", dir: dir, base: base, ext: ext, name: ext ? base.slice(0, -ext.length) : base };
    },
    format: function (o) {
      var base = o.base || (o.name || "") + (o.ext ? (o.ext.charAt(0) === "." ? "" : ".") + o.ext : "");
      var dir = o.dir || o.root || "";
      return dir ? (dir === o.root ? dir + base : dir + "/" + base) : base;
    },
    relative: function (from, to) {
      var a = pathMod.resolve(from).split("/").filter(Boolean), b = pathMod.resolve(to).split("/").filter(Boolean);
      var i = 0;
      while (i < a.length && i < b.length && a[i] === b[i]) i++;
      return a.slice(i).map(function () { return ".."; }).concat(b.slice(i)).join("/");
    },
    toNamespacedPath: function (p) { return p; },
  };
  pathMod.posix = pathMod;

  // ---------- events ----------
  function EventEmitter() { this._events = {}; }
  EventEmitter.prototype.on = function (n, fn) {
    if (typeof fn !== "function") throw new TypeError('The "listener" argument must be of type function. Received ' + inspect(fn, 1));
    if (!this._events) this._events = {};
    if (n !== "newListener" && this._events.newListener) this.emit("newListener", n, fn);
    (this._events[n] = this._events[n] || []).push(fn);
    return this;
  };
  EventEmitter.prototype.addListener = EventEmitter.prototype.on;
  EventEmitter.prototype.prependListener = function (n, fn) { this.on(n, fn); var l = this._events[n]; l.unshift(l.pop()); return this; };
  EventEmitter.prototype.once = function (n, fn) {
    var me = this;
    function w() { me.off(n, w); return fn.apply(me, arguments); }
    w.listener = fn;
    return this.on(n, w);
  };
  EventEmitter.prototype.off = function (n, fn) {
    var l = this._events && this._events[n];
    if (!l) return this;
    for (var i = l.length - 1; i >= 0; i--) if (l[i] === fn || l[i].listener === fn) { l.splice(i, 1); break; }
    if (!l.length) delete this._events[n];
    return this;
  };
  EventEmitter.prototype.removeListener = EventEmitter.prototype.off;
  EventEmitter.prototype.removeAllListeners = function (n) { if (!this._events) return this; if (n === undefined) this._events = {}; else delete this._events[n]; return this; };
  EventEmitter.prototype.emit = function (n) {
    var l = this._events && this._events[n];
    var args = Array.prototype.slice.call(arguments, 1);
    if (n === "error" && (!l || !l.length)) {
      var err = args[0];
      if (err instanceof Error) throw err;
      var e = new Error("Unhandled error. (" + inspect(err, 1) + ")");
      e.code = "ERR_UNHANDLED_ERROR";
      throw e;
    }
    if (!l || !l.length) return false;
    var me = this;
    l.slice().forEach(function (fn) { fn.apply(me, args); });
    return true;
  };
  EventEmitter.prototype.listenerCount = function (n) { var l = this._events && this._events[n]; return l ? l.length : 0; };
  EventEmitter.prototype.listeners = function (n) { var l = this._events && this._events[n]; return l ? l.map(function (f) { return f.listener || f; }) : []; };
  EventEmitter.prototype.rawListeners = function (n) { return (this._events && this._events[n] || []).slice(); };
  EventEmitter.prototype.eventNames = function () { return Object.keys(this._events || {}); };
  EventEmitter.prototype.setMaxListeners = function () { return this; };
  EventEmitter.prototype.getMaxListeners = function () { return 10; };
  EventEmitter.EventEmitter = EventEmitter;
  EventEmitter.defaultMaxListeners = 10;
  EventEmitter.once = function (em, n) { return new Promise(function (res) { em.once(n, function () { res(Array.prototype.slice.call(arguments)); }); }); };

  // ---------- Buffer ----------
  class CqBuffer extends Uint8Array {
    static from(v, enc) {
      if (typeof v === "string") {
        if (enc === "base64" || enc === "base64url") {
          var s = v.replace(/-/g, "+").replace(/_/g, "/");
          var bin = atob(s + "===".slice((s.length + 3) % 4));
          var b = new CqBuffer(bin.length);
          for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
          return b;
        }
        if (enc === "hex") {
          var h = new CqBuffer(Math.floor(v.length / 2));
          for (var j = 0; j < h.length; j++) h[j] = parseInt(v.substr(j * 2, 2), 16);
          return h;
        }
        if (enc === "latin1" || enc === "binary" || enc === "ascii") {
          var l = new CqBuffer(v.length);
          for (var k = 0; k < v.length; k++) l[k] = v.charCodeAt(k) & 255;
          return l;
        }
        var u = new TextEncoder().encode(v);
        var out = new CqBuffer(u.length);
        out.set(u);
        return out;
      }
      var arr = new CqBuffer(v.length || v.byteLength || 0);
      arr.set(v instanceof ArrayBuffer ? new Uint8Array(v) : v);
      return arr;
    }
    static alloc(n, fill) { var b = new CqBuffer(n); if (fill !== undefined) b.fill(typeof fill === "string" ? fill.charCodeAt(0) : fill); return b; }
    static isBuffer(b) { return b instanceof CqBuffer; }
    static byteLength(s) { return typeof s === "string" ? new TextEncoder().encode(s).length : s.length; }
    static concat(list) {
      var len = list.reduce(function (n, b) { return n + b.length; }, 0);
      var out = new CqBuffer(len), off = 0;
      list.forEach(function (b) { out.set(b, off); off += b.length; });
      return out;
    }
    toString(enc) {
      if (enc === "base64" || enc === "base64url") {
        var bin = "";
        for (var i = 0; i < this.length; i++) bin += String.fromCharCode(this[i]);
        var s = btoa(bin);
        return enc === "base64url" ? s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : s;
      }
      if (enc === "hex") { var h = ""; for (var j = 0; j < this.length; j++) h += (this[j] < 16 ? "0" : "") + this[j].toString(16); return h; }
      if (enc === "latin1" || enc === "binary" || enc === "ascii") { var l = ""; for (var k = 0; k < this.length; k++) l += String.fromCharCode(this[k]); return l; }
      return new TextDecoder().decode(this);
    }
    toJSON() { return { type: "Buffer", data: Array.prototype.slice.call(this) }; }
    equals(o) { if (o.length !== this.length) return false; for (var i = 0; i < this.length; i++) if (o[i] !== this[i]) return false; return true; }
    write(s, off) { var b = CqBuffer.from(s); this.set(b.subarray(0, this.length - (off || 0)), off || 0); return Math.min(b.length, this.length - (off || 0)); }
  }

  // ---------- process ----------
  var envVars = { NODE_ENV: "development", HOME: "/home/learner", USER: "learner", PATH: "/usr/local/bin:/usr/bin:/bin", LANG: "en_US.UTF-8" };
  var processObj = new EventEmitter();
  function ExitSignal(code) { this.__cqExit = true; this.code = code; }
  Object.assign(processObj, {
    argv: ["/usr/local/bin/node", "/app/index.js"],
    argv0: "node",
    execPath: "/usr/local/bin/node",
    env: envVars,
    platform: "linux",
    arch: "x64",
    pid: 4242,
    version: "v24.11.0",
    versions: { node: "24.11.0", v8: "13.6.233.10" },
    release: { name: "node", lts: "Krypton" },
    title: "node",
    exitCode: undefined,
    cwd: function () { return CWD; },
    chdir: function (d) { var a = abs(d); if (!dirs[a]) throw fsError("ENOENT", "chdir", d); CWD = a; },
    exit: function (code) {
      if (exited) throw new ExitSignal(code);
      exitCode = code === undefined ? (processObj.exitCode || 0) : Number(code);
      processObj.emit("exit", exitCode);
      stop();
      throw new ExitSignal(exitCode);
    },
    nextTick: function (fn) { var args = Array.prototype.slice.call(arguments, 1); queueMicrotask(function () { guard(fn, args); }); },
    uptime: function () { return clock / 1000; },
    hrtime: Object.assign(function () { return [Math.floor(clock / 1000), (clock % 1000) * 1e6]; }, { bigint: function () { return BigInt(Math.round(clock * 1e6)); } }),
    memoryUsage: function () { return { rss: 41943040, heapTotal: 8388608, heapUsed: 5242880, external: 1048576, arrayBuffers: 16384 }; },
    stdout: { write: function (s) { write(String(s)); return true; }, isTTY: false, columns: 80 },
    stderr: { write: function (s) { write(String(s)); return true; }, isTTY: false },
    stdin: new EventEmitter(),
    loadEnvFile: function (p) {
      p = p || ".env";
      var text = fsSync.readFileSync(p, "utf8");
      text.split("\n").forEach(function (l) {
        var m = /^\s*(?:export\s+)?([A-Za-z_][\w.]*)\s*=\s*(.*)?\s*$/.exec(l);
        if (!m || /^\s*#/.test(l)) return;
        var v = (m[2] || "").trim();
        if (/^(['"]).*\1$/.test(v)) v = v.slice(1, -1); else v = v.replace(/\s+#.*$/, "");
        if (!(m[1] in envVars)) envVars[m[1]] = v;
      });
    },
    emitWarning: function (w) { line("(node:4242) Warning: " + (w && w.message || w)); },
  });

  // ---------- misc modules ----------
  function fileURLToPath(u) { var s = typeof u === "string" ? u : u.href; return decodeURIComponent(s.replace(/^file:\/\//, "")); }
  function pathToFileURL(p) { return new URL("file://" + pathMod.resolve(p)); }
  function promisify(fn) {
    return function () {
      var args = Array.prototype.slice.call(arguments), me = this;
      return new Promise(function (resolve, reject) {
        fn.apply(me, args.concat([function (err, v) { if (err) reject(err); else resolve(v); }]));
      });
    };
  }
  function deepEqual(a, b, strict) {
    if (strict ? Object.is(a, b) : a == b) return true;
    if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
    if (strict && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
    if (a instanceof Map || a instanceof Set) {
      if (a.size !== b.size) return false;
      var ea = Array.from(a.entries()), eb = Array.from(b.entries());
      return ea.every(function (x, i) { return deepEqual(x, eb[i], strict); });
    }
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every(function (k) { return Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k], strict); });
  }
  var utilMod = {
    format: function () { return format(arguments); },
    inspect: function (v) { return inspect(v, 1).replace(/^'|'$/g, typeof v === "string" ? "'" : ""); },
    promisify: promisify,
    isDeepStrictEqual: function (a, b) { return deepEqual(a, b, true); },
    inherits: function (c, p) { Object.setPrototypeOf(c.prototype, p.prototype); Object.setPrototypeOf(c, p); },
    types: { isPromise: function (p) { return p instanceof Promise; }, isDate: function (d) { return d instanceof Date; }, isRegExp: function (r) { return r instanceof RegExp; } },
    deprecate: function (fn) { return fn; },
  };
  utilMod.inspect = function (v) { return typeof v === "string" ? quote(v) : inspect(v, 0); };
  function AssertionError(msg, actual, expected, operator) {
    var e = new Error(msg);
    e.name = "AssertionError";
    e.code = "ERR_ASSERTION";
    e.actual = actual; e.expected = expected; e.operator = operator;
    return e;
  }
  function assertFn(v, msg) { if (!v) throw msg instanceof Error ? msg : AssertionError(msg || "The expression evaluated to a falsy value:\n\n  assert(" + inspect(v, 1) + ")\n", v, true, "=="); }
  Object.assign(assertFn, {
    ok: function (v, msg) { assertFn(v, msg); },
    equal: function (a, b, msg) { if (a != b) throw AssertionError(msg || inspect(a, 1) + " == " + inspect(b, 1), a, b, "=="); },
    notEqual: function (a, b, msg) { if (a == b) throw AssertionError(msg || inspect(a, 1) + " != " + inspect(b, 1), a, b, "!="); },
    strictEqual: function (a, b, msg) { if (!Object.is(a, b)) throw AssertionError(msg || "Expected values to be strictly equal:\n\n" + inspect(a, 1) + " !== " + inspect(b, 1) + "\n", a, b, "strictEqual"); },
    notStrictEqual: function (a, b, msg) { if (Object.is(a, b)) throw AssertionError(msg || 'Expected "actual" to be strictly unequal to: ' + inspect(b, 1), a, b, "notStrictEqual"); },
    deepStrictEqual: function (a, b, msg) { if (!deepEqual(a, b, true)) throw AssertionError(msg || "Expected values to be strictly deep-equal:\n" + inspect(a, 1) + "\n\nshould equal\n\n" + inspect(b, 1), a, b, "deepStrictEqual"); },
    deepEqual: function (a, b, msg) { if (!deepEqual(a, b, false)) throw AssertionError(msg || "Expected values to be loosely deep-equal:\n" + inspect(a, 1) + "\n\nshould loosely deep-equal\n\n" + inspect(b, 1), a, b, "deepEqual"); },
    notDeepStrictEqual: function (a, b, msg) { if (deepEqual(a, b, true)) throw AssertionError(msg || 'Expected "actual" not to be strictly deep-equal to: ' + inspect(b, 1), a, b, "notDeepStrictEqual"); },
    match: function (s, re, msg) { if (!re.test(s)) throw AssertionError(msg || "The input did not match the regular expression " + String(re) + ". Input:\n\n" + inspect(s, 1) + "\n", s, re, "match"); },
    fail: function (msg) { throw AssertionError(msg || "Failed", undefined, undefined, "fail"); },
    throws: function (fn, expected, msg) {
      var threw = false, err;
      try { fn(); } catch (e) { threw = true; err = e; }
      if (!threw) throw AssertionError(typeof expected === "string" ? expected : msg || "Missing expected exception.", undefined, expected, "throws");
      checkExpected(err, expected);
    },
    doesNotThrow: function (fn) { try { fn(); } catch (e) { throw AssertionError("Got unwanted exception.\nActual message: \"" + (e && e.message) + "\"", e, undefined, "doesNotThrow"); } },
    rejects: function (p, expected) {
      return Promise.resolve(typeof p === "function" ? p() : p).then(function () { throw AssertionError("Missing expected rejection.", undefined, expected, "rejects"); }, function (e) { checkExpected(e, expected); });
    },
  });
  function checkExpected(err, expected) {
    if (!expected || typeof expected === "string") return;
    if (expected instanceof RegExp) { if (!expected.test(String(err && err.message !== undefined ? errName(err) : err))) throw AssertionError("The error message did not match " + String(expected), err, expected, "throws"); return; }
    if (typeof expected === "function") {
      if (expected.prototype !== undefined && err instanceof expected) return;
      if (Error.isPrototypeOf(expected) || expected === Error) throw AssertionError("The error is expected to be an instance of \"" + expected.name + "\". Received \"" + (err && err.name) + "\"", err, expected, "throws");
      if (expected(err) !== true) throw AssertionError("The validation function is expected to return \"true\". Received false", err, expected, "throws");
      return;
    }
    Object.keys(expected).forEach(function (k) {
      var want = expected[k], got = err && err[k];
      var ok = want instanceof RegExp ? want.test(got) : deepEqual(got, want, true);
      if (!ok) throw AssertionError("Expected values to be strictly deep-equal:\n+ actual - expected\n\n  " + k + ": " + inspect(got, 1) + " !== " + inspect(want, 1), err, expected, "throws");
    });
  }
  assertFn.strict = assertFn;
  assertFn.AssertionError = function (o) { return AssertionError(o && o.message || "Failed"); };

  // SHA-256 (for crypto.createHash), on UTF-8 bytes.
  function sha256(bytes) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var l = bytes.length;
    var withPad = new Uint8Array(((l + 9 + 63) >> 6) << 6);
    withPad.set(bytes);
    withPad[l] = 0x80;
    var bits = l * 8;
    var dv = new DataView(withPad.buffer);
    dv.setUint32(withPad.length - 4, bits >>> 0);
    dv.setUint32(withPad.length - 8, Math.floor(bits / 4294967296));
    var W = new Uint32Array(64);
    for (var off = 0; off < withPad.length; off += 64) {
      for (var t = 0; t < 16; t++) W[t] = dv.getUint32(off + t * 4);
      for (t = 16; t < 64; t++) {
        var x = W[t - 15], y = W[t - 2];
        var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        var s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + W[t]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = new CqBuffer(32);
    var odv = new DataView(out.buffer);
    H.forEach(function (v, i) { odv.setUint32(i * 4, v >>> 0); });
    return out;
  }
  var cryptoMod = {
    randomUUID: function () { return globalThis.crypto.randomUUID(); },
    randomInt: function (min, max) { if (max === undefined) { max = min; min = 0; } return min + Math.floor(Math.random() * (max - min)); },
    randomBytes: function (n) { var b = new CqBuffer(n); globalThis.crypto.getRandomValues(b); return b; },
    createHash: function (alg) {
      if (String(alg).toLowerCase() !== "sha256") throw new Error("Digest method not supported in CodeQuest: " + alg + " (use 'sha256')");
      var chunks = [];
      var h = {
        update: function (d) { chunks.push(typeof d === "string" ? CqBuffer.from(d) : d); return h; },
        digest: function (enc) { var r = sha256(CqBuffer.concat(chunks)); return enc ? r.toString(enc) : r; },
      };
      return h;
    },
    webcrypto: globalThis.crypto,
  };
  var osMod = {
    EOL: "\n",
    platform: function () { return "linux"; }, type: function () { return "Linux"; }, arch: function () { return "x64"; },
    release: function () { return "6.8.0-codequest"; }, hostname: function () { return "codequest"; },
    homedir: function () { return "/home/learner"; }, tmpdir: function () { return "/tmp"; },
    uptime: function () { return 3600; }, totalmem: function () { return 8589934592; }, freemem: function () { return 4294967296; },
    cpus: function () { var c = []; for (var i = 0; i < 4; i++) c.push({ model: "CodeQuest Virtual CPU", speed: 2400 }); return c; },
    availableParallelism: function () { return 4; },
    userInfo: function () { return { username: "learner", homedir: "/home/learner", shell: "/bin/bash", uid: 1000, gid: 1000 }; },
  };
  var querystringMod = {
    parse: function (s) {
      var o = {};
      new URLSearchParams(s).forEach(function (v, k) { if (k in o) o[k] = [].concat(o[k], v); else o[k] = v; });
      return o;
    },
    stringify: function (o) {
      var p = new URLSearchParams();
      Object.keys(o).forEach(function (k) { [].concat(o[k]).forEach(function (v) { p.append(k, v); }); });
      return p.toString();
    },
  };
  var timersPromises = {
    setTimeout: function (ms, value) { return new Promise(function (r) { fakeSetTimeout(function () { r(value); }, ms); }); },
    setImmediate: function (value) { return new Promise(function (r) { fakeSetImmediate(function () { r(value); }); }); },
  };
  var readlineMod = {
    createInterface: function (o) {
      var rl = new EventEmitter();
      var input = o && o.input;
      var lines = null, waiting = [];
      function deliver(text) {
        lines = text.split(/\r?\n/);
        if (lines.length && lines[lines.length - 1] === "") lines.pop();
        lines.forEach(function (l) { rl.emit("line", l); });
        rl.emit("close");
        waiting.forEach(function (w) { w(); });
      }
      if (input && input.__cqPath !== undefined) {
        input.on("data", function (c) { deliver(typeof c === "string" ? c : c.toString()); });
        input.on("error", function (e) { rl.emit("error", e); });
      } else {
        fakeSetImmediate(function () { deliver(""); });
      }
      rl.close = function () {};
      rl.question = function (q, cb) { line(q + "(CodeQuest has no keyboard input; answering with an empty string)"); fakeSetImmediate(function () { cb(""); }); };
      rl[Symbol.asyncIterator] = function () {
        var i = 0;
        return {
          next: function () {
            return new Promise(function (res) {
              function give() { res(i < lines.length ? { value: lines[i++], done: false } : { value: undefined, done: true }); }
              if (lines) give(); else waiting.push(give);
            });
          },
          return: function () { return Promise.resolve({ done: true }); },
        };
      };
      return rl;
    },
  };

  // ---------- http ----------
  var STATUS = { 200: "OK", 201: "Created", 202: "Accepted", 204: "No Content", 301: "Moved Permanently", 302: "Found", 303: "See Other", 304: "Not Modified", 307: "Temporary Redirect", 308: "Permanent Redirect", 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 409: "Conflict", 415: "Unsupported Media Type", 422: "Unprocessable Entity", 429: "Too Many Requests", 500: "Internal Server Error", 501: "Not Implemented", 503: "Service Unavailable" };
  var servers = {};
  var lastServer = null;
  function createServer(opts, handler) {
    if (typeof opts === "function") handler = opts;
    var server = new EventEmitter();
    if (handler) server.on("request", handler);
    server.listening = false;
    server.listen = function () {
      var args = Array.prototype.slice.call(arguments);
      var cb = typeof args[args.length - 1] === "function" ? args.pop() : null;
      var port = args[0] && typeof args[0] === "object" ? args[0].port : args[0];
      port = port === undefined || port === null || port === 0 ? 3000 : Number(port);
      if (isNaN(port)) throw new RangeError('options.port should be >= 0 and < 65536. Received ' + inspect(args[0], 1) + ".");
      if (servers[port] && servers[port] !== server) {
        var e = new Error("listen EADDRINUSE: address already in use :::" + port);
        e.code = "EADDRINUSE";
        fakeSetImmediate(function () { server.emit("error", e); });
        return server;
      }
      servers[port] = server;
      lastServer = server;
      server.port = port;
      server.listening = true;
      if (cb) server.once("listening", cb);
      fakeSetImmediate(function () { server.emit("listening"); });
      return server;
    };
    server.address = function () { return server.listening ? { address: "::", family: "IPv6", port: server.port } : null; };
    server.close = function (cb) {
      if (servers[server.port] === server) delete servers[server.port];
      if (lastServer === server) lastServer = null;
      server.listening = false;
      fakeSetImmediate(function () { server.emit("close"); if (cb) cb(); });
      return server;
    };
    server.setTimeout = function () { return server; };
    return server;
  }
  // Delivers one request to a listening server; resolves when the response ends.
  function dispatch(server, method, url, headers, body) {
    return new Promise(function (resolve) {
      var req = new EventEmitter();
      req.method = String(method || "GET").toUpperCase();
      req.url = url || "/";
      req.headers = {};
      Object.keys(headers || {}).forEach(function (k) { req.headers[k.toLowerCase()] = String(headers[k]); });
      if (!req.headers.host) req.headers.host = "localhost:" + server.port;
      req.httpVersion = "1.1";
      req.socket = req.connection = { remoteAddress: "::1" };
      req.__cqBody = body || "";
      req.setEncoding = function () { return req; };
      req[Symbol.asyncIterator] = function () {
        var done = false;
        return { next: function () { if (done || !req.__cqBody) return Promise.resolve({ done: true, value: undefined }); done = true; return Promise.resolve({ done: false, value: CqBuffer.from(req.__cqBody) }); } };
      };
      var res = new EventEmitter();
      var resHeaders = {};
      var chunks = [];
      var finished = false;
      res.statusCode = 200;
      res.statusMessage = "";
      res.headersSent = false;
      res.req = req;
      res.setHeader = function (n, v) { if (finished) throwHeadersSent(); resHeaders[String(n).toLowerCase()] = v; return res; };
      res.getHeader = function (n) { return resHeaders[String(n).toLowerCase()]; };
      res.getHeaders = function () { return Object.assign({}, resHeaders); };
      res.hasHeader = function (n) { return String(n).toLowerCase() in resHeaders; };
      res.removeHeader = function (n) { delete resHeaders[String(n).toLowerCase()]; };
      res.writeHead = function (code, msg, hdrs) {
        if (typeof msg === "object") { hdrs = msg; msg = undefined; }
        res.statusCode = code;
        if (msg) res.statusMessage = msg;
        Object.keys(hdrs || {}).forEach(function (k) { resHeaders[k.toLowerCase()] = hdrs[k]; });
        res.headersSent = true;
        return res;
      };
      res.write = function (c) {
        if (finished) { crash(Object.assign(new Error("write after end"), { code: "ERR_STREAM_WRITE_AFTER_END" })); return false; }
        res.headersSent = true;
        chunks.push(typeof c === "string" ? c : c instanceof Uint8Array ? new TextDecoder().decode(c) : String(c));
        return true;
      };
      res.end = function (c, enc, cb) {
        if (typeof c === "function") { cb = c; c = undefined; }
        if (typeof enc === "function") cb = enc;
        if (finished) return res;
        if (c !== undefined && c !== null) res.write(c);
        finished = true;
        res.headersSent = true;
        res.writableEnded = true;
        res.finished = true;
        // Like Node, 204 and 304 responses never carry a body.
        var text = res.statusCode === 204 || res.statusCode === 304 ? "" : chunks.join("");
        res.emit("finish");
        if (cb) fakeSetImmediate(cb);
        resolve({
          status: res.statusCode,
          headers: resHeaders,
          body: text,
          text: text,
          json: function () { return JSON.parse(text); },
        });
        return res;
      };
      function throwHeadersSent() { var e = new Error("Cannot set headers after they are sent to the client"); e.code = "ERR_HTTP_HEADERS_SENT"; throw e; }
      res.__cqDone = function () { return finished; };
      try { server.emit("request", req, res); } catch (e) { crash(e); }
      fakeSetImmediate(function () { if (req.__cqBody) req.emit("data", CqBuffer.from(req.__cqBody)); req.emit("end"); });
    });
  }
  var httpMod = { createServer: createServer, STATUS_CODES: STATUS, METHODS: ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"] };

  // fetch: only reaches servers this program started on localhost.
  function fakeFetch(input, init) {
    init = init || {};
    var url;
    try { url = new URL(typeof input === "string" ? input : input.url, "http://localhost:3000"); } catch (e) { return Promise.reject(new TypeError("Failed to parse URL from " + input)); }
    var port = Number(url.port || 80);
    var local = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "::1";
    if (!local) return Promise.reject(Object.assign(new TypeError("fetch failed"), { cause: new Error("CodeQuest's sandbox has no internet access. Only servers you start on http://localhost can be reached.") }));
    var server = servers[port];
    if (!server) return Promise.reject(Object.assign(new TypeError("fetch failed"), { cause: Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:" + port), { code: "ECONNREFUSED" }) }));
    var headers = {};
    var h = init.headers || {};
    if (typeof h.forEach === "function" && !Array.isArray(h)) h.forEach(function (v, k) { headers[k] = v; });
    else Object.keys(h).forEach(function (k) { headers[k] = h[k]; });
    var body = init.body === undefined || init.body === null ? "" : typeof init.body === "string" ? init.body : init.body instanceof URLSearchParams ? init.body.toString() : String(init.body);
    if (init.body instanceof URLSearchParams && !headers["content-type"]) headers["content-type"] = "application/x-www-form-urlencoded;charset=UTF-8";
    else if (body && !Object.keys(headers).some(function (k) { return k.toLowerCase() === "content-type"; })) headers["content-type"] = "text/plain;charset=UTF-8";
    return dispatch(server, init.method || "GET", url.pathname + url.search, headers, body).then(function (r) {
      var noBody = r.status === 204 || r.status === 304;
      var hdrs = {};
      Object.keys(r.headers).forEach(function (k) { hdrs[k] = String(r.headers[k]); });
      var resp = new Response(noBody ? null : r.body, { status: r.status, headers: hdrs });
      return resp;
    });
  }

  // ---------- express (subset) ----------
  var MIME = { html: "text/html; charset=utf-8", json: "application/json; charset=utf-8", text: "text/plain; charset=utf-8", txt: "text/plain; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", svg: "image/svg+xml", xml: "application/xml" };
  function compilePath(p, end) {
    if (p instanceof RegExp) return { re: p, keys: [] };
    var keys = [];
    var src = String(p).replace(/\/+$/, "") || "";
    var re = src.replace(/[.+^$|()[\]\\]/g, "\\$&")
      .replace(/\{\/:(\w+)\}/g, function (m, k) { keys.push(k); return "(?:/([^/]+))?"; })
      .replace(/\/:(\w+)\?/g, function (m, k) { keys.push(k); return "(?:/([^/]+))?"; })
      .replace(/:(\w+)/g, function (m, k) { keys.push(k); return "([^/]+)"; })
      .replace(/\/\*(\w+)/g, function (m, k) { keys.push(k); return "/(.*)"; })
      .replace(/\*/g, "(.*)");
    return { re: new RegExp("^" + re + (end ? "/?$" : "(?=/|$)"), "i"), keys: keys };
  }
  function makeRouter() {
    var stack = [];
    function router(req, res, next) { router.handle(req, res, next); }
    router.stack = stack;
    function add(method, path, fns, end) {
      fns.forEach(function (fn) {
        if (typeof fn === "function" || (fn && fn.handle)) {
          var c = compilePath(path, end);
          stack.push({ method: method, re: c.re, keys: c.keys, fn: fn, end: end, path: path });
        } else if (Array.isArray(fn)) add(method, path, fn, end);
        else throw new TypeError("argument handler must be a function");
      });
    }
    router.use = function () {
      var args = Array.prototype.slice.call(arguments);
      var path = typeof args[0] === "string" || args[0] instanceof RegExp ? args.shift() : "/";
      add(null, path === "/" ? "" : path, args, false);
      return router;
    };
    ["get", "post", "put", "patch", "delete", "options", "head", "all"].forEach(function (m) {
      router[m] = function (path) {
        if (m === "get" && arguments.length === 1 && router.__cqSettings) return router.__cqSettings[path];
        add(m === "all" ? "*" : m.toUpperCase(), path, Array.prototype.slice.call(arguments, 1), true);
        return router;
      };
    });
    router.route = function (path) {
      var r = {};
      ["get", "post", "put", "patch", "delete", "all"].forEach(function (m) { r[m] = function () { router[m].apply(null, [path].concat(Array.prototype.slice.call(arguments))); return r; }; });
      return r;
    };
    router.param = function () { return router; };
    router.handle = function (req, res, done) {
      var idx = 0;
      var baseUrl = req.baseUrl || "";
      var url = req.url;
      function next(err) {
        req.url = url;
        req.baseUrl = baseUrl;
        if (err === "route") err = undefined;
        if (err === "router") return done();
        var path = req.url.split("?")[0] || "/";
        while (idx < stack.length) {
          var layer = stack[idx++];
          if (layer.method && layer.method !== "*" && layer.method !== req.method && !(layer.method === "GET" && req.method === "HEAD")) continue;
          var m = layer.re.exec(path === "/" && !layer.end ? "" : path);
          if (!m) { if (!(layer.method === null && layer.path === "")) continue; m = [""]; }
          var params = {};
          layer.keys.forEach(function (k, i) { if (m[i + 1] !== undefined) params[k] = decodeURIComponent(m[i + 1]); });
          var isErrorHandler = typeof layer.fn === "function" && layer.fn.length === 4;
          if (err ? !isErrorHandler : isErrorHandler) continue;
          req.params = Object.assign({}, layer.method ? {} : req.params, params);
          if (!layer.method && m[0]) {
            req.baseUrl = baseUrl + m[0];
            req.url = req.url.slice(m[0].length) || "/";
            if (req.url.charAt(0) !== "/") req.url = "/" + req.url;
          }
          req.path = req.url.split("?")[0] || "/";
          try {
            var ret = err ? layer.fn(err, req, res, next) : (layer.fn.handle && typeof layer.fn !== "function" ? layer.fn.handle(req, res, next) : layer.fn(req, res, next));
            if (ret && typeof ret.then === "function") ret.then(null, function (e) { next(e || new Error("Rejected promise")); });
          } catch (e) { next(e); }
          return;
        }
        done(err);
      }
      next();
    };
    return router;
  }
  function decorate(req, res, app) {
    if (req.__cqDecorated) return;
    req.__cqDecorated = true;
    var u = new URL(req.url, "http://localhost");
    req.originalUrl = req.url;
    req.path = u.pathname;
    req.query = querystringMod.parse(u.search.slice(1));
    req.params = {};
    req.body = undefined;
    req.app = app;
    req.ip = "::1";
    req.hostname = "localhost";
    req.protocol = "http";
    req.secure = false;
    req.get = req.header = function (n) { return req.headers[String(n).toLowerCase()]; };
    req.is = function (t) { var ct = req.headers["content-type"] || ""; return ct.indexOf(t === "json" ? "json" : t) !== -1 ? t : false; };
    req.cookies = {};
    (req.headers.cookie || "").split(";").forEach(function (c) { var i = c.indexOf("="); if (i > 0) req.cookies[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); });
    res.locals = {};
    res.app = app;
    res.status = function (c) { res.statusCode = c; return res; };
    res.set = res.header = function (f, v) {
      if (typeof f === "object") Object.keys(f).forEach(function (k) { res.setHeader(k, f[k]); });
      else res.setHeader(f, f.toLowerCase() === "content-type" && MIME[v] ? MIME[v] : v);
      return res;
    };
    res.get = function (f) { return res.getHeader(f); };
    res.type = function (t) { res.setHeader("content-type", MIME[t.replace(/^\./, "")] || t); return res; };
    res.json = function (obj) {
      if (!res.hasHeader("content-type")) res.setHeader("content-type", MIME.json);
      res.end(JSON.stringify(obj));
      return res;
    };
    res.send = function (b) {
      if (b === null || b === undefined) { res.end(""); return res; }
      if (typeof b === "object" && !(b instanceof Uint8Array)) return res.json(b);
      if (typeof b === "number") { b = String(b); }
      if (!res.hasHeader("content-type")) res.setHeader("content-type", typeof b === "string" ? MIME.html : "application/octet-stream");
      res.end(b);
      return res;
    };
    res.sendStatus = function (c) { res.statusCode = c; res.type("text"); res.end(STATUS[c] || String(c)); return res; };
    res.location = function (u) { res.setHeader("location", u); return res; };
    res.redirect = function (a, b) {
      var code = typeof a === "number" ? a : 302, u = typeof a === "number" ? b : a;
      res.statusCode = code;
      res.setHeader("location", u);
      res.type("text");
      res.end((STATUS[code] || "Found") + ". Redirecting to " + u);
      return res;
    };
    res.cookie = function (n, v, o) {
      var c = n + "=" + encodeURIComponent(typeof v === "object" ? "j:" + JSON.stringify(v) : v) + "; Path=" + (o && o.path || "/");
      if (o && o.httpOnly) c += "; HttpOnly";
      if (o && o.maxAge) c += "; Max-Age=" + Math.floor(o.maxAge / 1000);
      var prev = res.getHeader("set-cookie");
      res.setHeader("set-cookie", prev ? [].concat(prev, c) : [c]);
      return res;
    };
    res.clearCookie = function (n) { return res.cookie(n, "", { maxAge: 1 }); };
    res.sendFile = function (p) {
      try { var t = fsSync.readFileSync(p, "utf8"); res.type(pathMod.extname(p) || "html"); res.end(t); }
      catch (e) { res.statusCode = 404; res.end("Not Found"); }
    };
  }
  function express() {
    var settings = { env: "development", "x-powered-by": true };
    var router = makeRouter();
    router.__cqSettings = settings;
    var app = function (req, res, next) {
      decorate(req, res, app);
      if (settings["x-powered-by"]) res.setHeader("x-powered-by", "Express");
      router.handle(req, res, function (err) {
        if (next) return next(err);
        if (res.__cqDone && res.__cqDone()) return;
        if (err) {
          var code = err.status || err.statusCode || 500;
          if (code === 500) line(errName(err));
          res.statusCode = code;
          res.setHeader("content-type", MIME.html);
          res.end(code === 500 ? "Internal Server Error" : err.expose === false ? STATUS[code] : err.message || STATUS[code]);
        } else {
          res.statusCode = 404;
          res.setHeader("content-type", MIME.html);
          res.end("Cannot " + req.method + " " + req.path);
        }
      });
    };
    ["use", "get", "post", "put", "patch", "delete", "options", "head", "all", "route", "param"].forEach(function (m) {
      app[m] = function () { var r = router[m].apply(null, arguments); return r === router ? app : r; };
    });
    app.locals = {};
    app.set = function (k, v) { settings[k] = v; return app; };
    app.enable = function (k) { settings[k] = true; return app; };
    app.disable = function (k) { settings[k] = false; return app; };
    app.enabled = function (k) { return !!settings[k]; };
    app.disabled = function (k) { return !settings[k]; };
    app.listen = function () { var s = createServer(app); return s.listen.apply(s, arguments); };
    app.handle = function (req, res, next) { app(req, res, next); };
    return app;
  }
  function bodyReader(test, parse) {
    return function (req, res, next) {
      if (req.__cqParsed || !test(req.headers["content-type"] || "")) return next();
      req.__cqParsed = true;
      if (!req.__cqBody) { req.body = parse === jsonParse ? {} : {}; return next(); }
      try { req.body = parse(req.__cqBody); }
      catch (e) {
        var err = new SyntaxError("Unexpected token in JSON: " + e.message);
        err.status = 400; err.statusCode = 400; err.type = "entity.parse.failed"; err.expose = true;
        return next(err);
      }
      next();
    };
  }
  function jsonParse(t) { return JSON.parse(t); }
  express.json = function () { return bodyReader(function (ct) { return /json/i.test(ct); }, jsonParse); };
  express.urlencoded = function () { return bodyReader(function (ct) { return /x-www-form-urlencoded/i.test(ct); }, querystringMod.parse); };
  express.text = function () { return bodyReader(function (ct) { return /^text\//i.test(ct); }, function (t) { return t; }); };
  express.static = function (root) {
    return function (req, res, next) {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      var p = pathMod.join(abs(root), decodeURIComponent(req.path));
      if (dirs[p]) p = pathMod.join(p, "index.html");
      if (!(p in vfs)) return next();
      var ext = pathMod.extname(p).slice(1);
      res.setHeader("content-type", MIME[ext] || "application/octet-stream");
      res.end(vfs[p]);
    };
  };
  express.Router = function () { return makeRouter(); };

  // ---------- modules ----------
  var builtins = {
    fs: fsMod, "fs/promises": fsPromises, path: pathMod, "path/posix": pathMod, events: EventEmitter, util: utilMod,
    os: osMod, url: { URL: URL, URLSearchParams: URLSearchParams, fileURLToPath: fileURLToPath, pathToFileURL: pathToFileURL },
    querystring: querystringMod, assert: assertFn, "assert/strict": assertFn, crypto: cryptoMod, http: httpMod,
    "timers/promises": timersPromises, timers: { setTimeout: fakeSetTimeout, setInterval: fakeSetInterval, setImmediate: fakeSetImmediate, clearTimeout: clearTimer, clearInterval: clearTimer, clearImmediate: clearTimer },
    readline: readlineMod, process: processObj, buffer: { Buffer: CqBuffer }, express: express,
  };
  var unavailable = { child_process: 1, cluster: 1, worker_threads: 1, net: 1, https: 1, http2: 1, dgram: 1, dns: 1, tls: 1, vm: 1, zlib: 1, stream: 1, "node:test": 1, test: 1, sqlite: 1, inspector: 1, v8: 1 };
  var files = {};
  inputFiles.forEach(function (f) {
    var p = pathMod.resolve(CWD, f.name);
    files[p] = f;
    vfs[p] = f.content;
    addDirsFor(p);
  });
  if (vfs["/app/.argv"] !== undefined) {
    processObj.argv = processObj.argv.concat(vfs["/app/.argv"].trim().split(/\s+/).filter(Boolean));
  }
  var cache = {};
  var globalObj = { process: processObj, Buffer: CqBuffer, console: fakeConsole, setTimeout: fakeSetTimeout, setInterval: fakeSetInterval, setImmediate: fakeSetImmediate, clearTimeout: clearTimer, clearInterval: clearTimer, clearImmediate: clearTimer, fetch: fakeFetch };
  globalObj.global = globalObj;
  globalObj.globalThis = globalObj;
  var PARAMS = ["require", "module", "exports", "__filename", "__dirname", "__cq_import_meta", "process", "Buffer", "console", "setTimeout", "setInterval", "setImmediate", "clearTimeout", "clearInterval", "clearImmediate", "fetch", "global", "__h"];

  function resolveFile(fromDir, req) {
    var base = pathMod.resolve(fromDir, req);
    var tries = [base, base + ".js", base + ".mjs", base + ".cjs", base + ".ts", base + ".json", base + "/index.js", base + "/index.ts"];
    for (var i = 0; i < tries.length; i++) if (tries[i] in vfs && !dirs[tries[i]]) return tries[i];
    return null;
  }
  function makeRequire(fromFile) {
    var fromDir = pathMod.dirname(fromFile);
    return function require(name) {
      if (typeof name !== "string") throw new TypeError('The "id" argument must be of type string. Received ' + inspect(name, 1));
      var bare = name.replace(/^node:/, "");
      if (builtins.hasOwnProperty(bare)) return builtins[bare];
      if (unavailable[bare]) throw new Error("The '" + bare + "' module isn't available in CodeQuest's Node.js sandbox.");
      if (/^(\.{1,2}\/|\/)/.test(name)) {
        var p = resolveFile(fromDir, name);
        if (!p) {
          var e = new Error("Cannot find module '" + name + "'\nRequire stack:\n- " + fromFile);
          e.code = "MODULE_NOT_FOUND";
          throw e;
        }
        return load(p).exports;
      }
      var err = new Error("Cannot find module '" + name + "'. CodeQuest's sandbox includes Node's built-in modules (fs, path, events, http, ...) and express, but no other npm packages.");
      err.code = "MODULE_NOT_FOUND";
      throw err;
    };
  }
  function load(p, tail) {
    if (cache[p] && !tail) return cache[p];
    var f = files[p];
    var m = { exports: {}, id: p, filename: p, loaded: false, children: [], paths: [] };
    cache[p] = m;
    if (/\.json$/.test(p)) {
      try { m.exports = JSON.parse(vfs[p]); } catch (e) { throw new SyntaxError(p + ": " + e.message); }
      return m;
    }
    if (!/\.(c|m)?(j|t)s$/.test(p)) throw new Error("Can't run " + p + ": only .js, .mjs, .cjs, .ts and .json files can be loaded.");
    if (f && f.error) throw new SyntaxError(f.error);
    var code = f && f.compiled !== undefined ? f.compiled : vfs[p];
    var meta = { url: "file://" + p, filename: p, dirname: pathMod.dirname(p), resolve: function (s) { return "file://" + pathMod.resolve(pathMod.dirname(p), s); } };
    var body = code;
    if (tail) {
      // The checks are a hoisted function declaration registered first, so they exist even if the
      // program stops early with process.exit() (they still see whatever was set before that).
      var strict = /^\s*["']use strict["'];?/.exec(code);
      var head = strict ? strict[0] : "";
      body = "return (async function () {" + head + "\n__h.__register(__cq_checks);\n" + code.slice(head.length) + "\n;" + tail + "\n}).call(this);";
    }
    var fn = new Function(PARAMS.join(","), body);
    var r = fn.call(m.exports, makeRequire(p), m, m.exports, p, pathMod.dirname(p), meta, processObj, CqBuffer, fakeConsole, fakeSetTimeout, fakeSetInterval, fakeSetImmediate, clearTimer, clearTimer, clearTimer, fakeFetch, globalObj, helpers);
    m.loaded = true;
    if (tail) m.__cqResult = r;
    return m;
  }

  // ---------- test helpers ----------
  var helpers = {
    $logs: function () { return logs.concat(partial ? [partial] : []); },
    $out: function () { return helpers.$logs().join("\n").replace(/[ \t]+$/gm, "").trim(); },
    $file: function (p) { var a = pathMod.resolve(CWD, p); return a in vfs ? vfs[a] : null; },
    $files: function () { return Object.keys(vfs).map(function (k) { return pathMod.relative("/app", k); }).sort(); },
    $exit: function () { return exitCode !== null ? exitCode : processObj.exitCode === undefined ? null : processObj.exitCode; },
    __register: function (fn) { checksFn = fn; },
    $exports: function (name) { var p = resolveFile("/app", "./" + String(name).replace(/^\.\//, "")); return p && cache[p] ? cache[p].exports : undefined; },
    $req: function (method, path, opts) {
      opts = opts || {};
      var server = opts.port ? servers[opts.port] : lastServer;
      if (!server) return Promise.reject(new Error(opts.port ? "No server is listening on port " + opts.port + "." : "No server is listening. Did you call listen()?"));
      var headers = Object.assign({}, opts.headers || {});
      var body = opts.body;
      if (body !== undefined && typeof body !== "string") { body = JSON.stringify(body); if (!headers["content-type"]) headers["content-type"] = "application/json"; }
      exited = false;
      var done = false, result;
      var p = dispatch(server, method, path, headers, body || "").then(function (r) { done = true; result = r; });
      return drive(function () { return done; }).then(function () {
        // The program went idle without answering: report it instead of waiting forever.
        if (!done) throw new Error("The server never sent a response to " + String(method).toUpperCase() + " " + path + ". Did you forget res.end(), res.send() or res.json()?");
        return p.then(function () { return result; });
      });
    },
  };
  var helperNames = Object.keys(helpers);

  // ---------- run ----------
  var learner = inputFiles.filter(function (f) { return f.learner; });
  var jsFiles = learner.filter(function (f) { return /\.(c|m)?(j|t)s$/.test(f.name); });
  var entry = jsFiles.filter(function (f) { return f.name === "index.js" || f.name === "index.ts"; })[0] || jsFiles[0];
  var exprTests = tests.filter(function (t) { return t.type === "expr"; });
  var checks = exprTests.map(function (t) {
    return "async function () { var " + helperNames.map(function (n) { return n + " = __h." + n; }).join(", ") + "; return (" + t.value + "); }";
  });
  var tail = "function __cq_checks() { return [" + checks.join(",\n") + "]; }";
  var checksFn = null;
  var mainResult = null;
  var mainDone = false;
  var compileError = inputFiles.filter(function (f) { return f.error && f.learner; })[0];
  var unsubscribe = env.onRejection(function (reason) { crash(reason); });

  function regex(s) { var m = /^\/(.*)\/([a-z]*)$/.exec(s); return m ? new RegExp(m[1], m[2]) : new RegExp(s); }
  function finish() {
    unsubscribe();
    if (partial) { logs.push(partial); partial = ""; }
    return { logs: logs, error: fatal || undefined, results: results };
  }
  var results = [];

  var started;
  if (compileError) {
    fatal = compileError.error;
    started = Promise.resolve();
  } else if (!entry) {
    fatal = "There's no .js file to run.";
    started = Promise.resolve();
  } else {
    started = new Promise(function (resolve) {
      var m;
      try { m = load(pathMod.resolve(CWD, entry.name), tail); }
      catch (e) { crash(e); mainDone = true; return resolve(); }
      Promise.resolve(m.__cqResult).then(function () { mainDone = true; }, function (e) { crash(e); mainDone = true; });
      drive(function () { return mainDone && !immediates.length && !timers.length; }).then(resolve);
    });
  }

  return started.then(function () {
    if (timeCapHit && !fatal) line("(CodeQuest stopped the program after 60 seconds of timers. Did you forget clearInterval()?)");
    var out = helpers.$out();
    var crashedFirst = fatal;
    if (checksFn && !fatal) { try { mainResult = { checks: checksFn() }; } catch (e) { fatal = crashedFirst = errName(e); } }
    var exprIndex = 0;
    function next(i) {
      if (i >= tests.length) return Promise.resolve();
      var t = tests[i];
      if (t.type === "code") { results.push({ name: t.name, passed: regex(t.value).test(source) }); return next(i + 1); }
      if (t.type === "nocode") { results.push({ name: t.name, passed: !regex(t.value).test(source) }); return next(i + 1); }
      if (t.type === "exitcode") {
        var code = fatal && exitCode === null ? 1 : exitCode !== null ? exitCode : (processObj.exitCode || 0);
        results.push({ name: t.name, passed: String(code) === String(t.value).trim(), message: "Exit code: " + code });
        return next(i + 1);
      }
      if (t.type === "expr") {
        var idx = exprIndex++;
        if (crashedFirst || !mainResult) { results.push({ name: t.name, passed: false, message: crashedFirst ? "Your program crashed" : "Your program didn't finish" }); return next(i + 1); }
        // Keep the simulated event loop running while the test awaits the learner's async code.
        var settled = false, value, failure = null;
        Promise.resolve().then(function () { return mainResult.checks[idx](); }).then(function (v) { settled = true; value = v; }, function (e) { settled = true; failure = e; });
        exited = false;
        return drive(function () { return settled; }).then(function () {
          if (!settled) results.push({ name: t.name, passed: false, message: "This check is waiting for something that never finishes (a promise that never resolves?)" });
          else if (failure) results.push({ name: t.name, passed: false, message: errName(failure) });
          else results.push({ name: t.name, passed: !!value });
          return next(i + 1);
        });
      }
      if (crashedFirst) { results.push({ name: t.name, passed: false, message: "Your program crashed" }); return next(i + 1); }
      var expected = String(t.value).replace(/\\n/g, "\n").trim();
      if (t.type === "output") results.push({ name: t.name, passed: out === expected, message: out === expected ? undefined : "Expected output:\n" + expected });
      else if (t.type === "includes") results.push({ name: t.name, passed: out.indexOf(expected) !== -1 });
      else results.push({ name: t.name, passed: false, message: "Unknown test type" });
      return next(i + 1);
    }
    var firstFatal = fatal;
    return next(0).then(function () {
      // Errors raised while tests poked the program (e.g. a crashing route) are shown too.
      if (fatal && !firstFatal) logs.push(fatal);
      fatal = firstFatal;
      return finish();
    });
  });
}
`;

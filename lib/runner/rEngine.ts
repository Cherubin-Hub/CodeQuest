import { R_LIB_SOURCE } from "./rLib.ts";

/**
 * Zero-network R interpreter core: values, coercion, R-style printing, lexer, parser,
 * evaluator, indexing and the condition system. The builtin library lives in rLib.ts
 * and is appended inside the same engine function.
 * Kept as plain-JS String.raw text so it ships verbatim into a Blob worker.
 * Do not use backticks or dollar-brace inside these sources.
 *
 *   __cq_r_engine(hostEnv) -> { run(files), evalString(code), toJS(value), ... }
 */
const R_CORE_SOURCE = String.raw`
function __cq_r_engine(hostEnv) {
  hostEnv = hostEnv || {};
  var maxTicks = hostEnv.maxTicks || 3000000;
  var ticks = 0;
  var outBuf = [];
  var visible = true;
  var BT = String.fromCharCode(96);
  function write(s) { outBuf.push(String(s)); }

  // ---------------------------------------------------------------- values
  var NULLV = { t: "NULL", v: [], a: null };
  var MISSING = { t: "MISSING", v: [], a: null };
  function vec(t, v, a) { return { t: t, v: v, a: a || null }; }
  function dbl(v, a) { return vec("double", v, a); }
  function int(v, a) { return vec("integer", v, a); }
  function chr(v, a) { return vec("character", v, a); }
  function lgl(v, a) { return vec("logical", v, a); }
  function rlist(v, names) { return vec("list", v, names ? { names: names } : null); }
  function S(s) { return chr([s]); }
  function D(x) { return dbl([x]); }
  function I(x) { return int([x]); }
  function L(b) { return lgl([b]); }
  function isAtomic(x) { return x.t === "logical" || x.t === "integer" || x.t === "double" || x.t === "character"; }
  function isNumLike(x) { return x.t === "logical" || x.t === "integer" || x.t === "double"; }
  function isFn(x) { return x && (x.t === "closure" || x.t === "builtin"); }
  function isVec(x) { return isAtomic(x) || x.t === "list"; }
  function len(x) { return x.t === "NULL" ? 0 : (isDF(x) ? x.v.length : (x.v ? x.v.length : 1)); }
  function copyA(a) { if (!a) return {}; var o = {}; for (var k in a) o[k] = a[k]; return o; }
  function cleanA(a) { for (var k in a) if (a[k] === undefined || a[k] === null) delete a[k]; return Object.keys(a).length ? a : null; }
  function setA(x, n, val) { var a = copyA(x.a); a[n] = val; return { t: x.t, v: x.v, a: cleanA(a), src: x.src, params: x.params, body: x.body, env: x.env }; }
  function namesOf(x) { return x && x.a && x.a.names ? x.a.names : null; }
  function classAttr(x) { return x && x.a && x.a.class ? x.a.class : null; }
  function hasClass(x, c) { var k = classAttr(x); return !!k && k.indexOf(c) >= 0; }
  function isFactor(x) { return hasClass(x, "factor"); }
  function isDF(x) { return hasClass(x, "data.frame"); }
  function isTable(x) { return hasClass(x, "table"); }
  function implicitClass(x) {
    switch (x.t) {
      case "double": return ["numeric"];
      case "integer": return ["integer"];
      case "character": return ["character"];
      case "logical": return ["logical"];
      case "list": return ["list"];
      case "closure": case "builtin": return ["function"];
      case "NULL": return ["NULL"];
      case "lang": return ["call"];
      case "formula": return ["formula"];
      case "env": return ["environment"];
    }
    return [x.t];
  }
  function rclass(x) { return classAttr(x) || implicitClass(x); }
  function inherits(x, c) { return rclass(x).indexOf(c) >= 0; }

  // data frames
  function makeDF(cols, names, rownames) {
    return { t: "list", v: cols, a: { names: names, class: ["data.frame"], rownames: rownames || null } };
  }
  function dfNrow(df) {
    if (df.v.length) return df.v[0].v.length;
    return df.a.rownames ? df.a.rownames.length : 0;
  }
  function dfRowNames(df) {
    if (df.a.rownames) return df.a.rownames;
    var n = dfNrow(df), r = [];
    for (var i = 1; i <= n; i++) r.push(String(i));
    return r;
  }

  // ---------------------------------------------------------------- errors & conditions
  var callStack = [];
  var handlerStack = [];
  var BREAK = { __rBreak: true }, NEXT = { __rNext: true };
  function makeCond(msg, call, classes) {
    var c = rlist([S(msg), call ? { t: "lang", node: call, a: null } : NULLV], ["message", "call"]);
    c.a.class = classes;
    return c;
  }
  function condThrow(cond) {
    var e = new Error(condMsg(cond));
    e.__rCond = cond;
    return e;
  }
  function condMsg(cond) {
    var i = (namesOf(cond) || []).indexOf("message");
    return i >= 0 && cond.v[i].v.length ? String(cond.v[i].v[0]) : "";
  }
  function condCall(cond) {
    var i = (namesOf(cond) || []).indexOf("call");
    return i >= 0 && cond.v[i].t === "lang" ? cond.v[i].node : null;
  }
  function topCall() {
    var f = callStack[callStack.length - 1];
    return f ? f.node : null;
  }
  function closureCall() {
    for (var i = callStack.length - 1; i >= 0; i--) if (callStack[i].closure) return callStack[i].node;
    return null;
  }
  function rerr(msg, call) {
    return condThrow(makeCond(msg, call === undefined ? topCall() : call, ["simpleError", "error", "condition"]));
  }
  // signal a non-error condition (warning/message); returns true if muffled/unhandled
  function signalSoft(cond) {
    var cls = rclass(cond);
    for (var i = handlerStack.length - 1; i >= 0; i--) {
      var h = handlerStack[i];
      if (h.muffle && cls.indexOf(h.muffle) >= 0) return true;
      if (h.classes) {
        for (var j = 0; j < h.classes.length; j++) if (cls.indexOf(h.classes[j]) >= 0) throw condThrow(cond);
      }
    }
    return false;
  }
  var pendingWarnings = [];
  function rwarn(msg, call) {
    var cond = makeCond(msg, call === undefined ? topCall() : call, ["simpleWarning", "warning", "condition"]);
    if (!signalSoft(cond)) pendingWarnings.push(msg);
  }
  function tick() {
    ticks++;
    if (ticks > maxTicks) { var e = new Error("Execution timed out (infinite loop?)"); e.__rFatal = true; throw e; }
  }

  // ---------------------------------------------------------------- coercion
  var RANK = { NULL: 0, logical: 1, integer: 2, double: 3, character: 4, list: 5 };
  function factorLabels(x) {
    var lv = (x.a && x.a.levels) || [];
    return x.v.map(function (c) { return c === null ? null : lv[c - 1]; });
  }
  function parseNum(s) {
    if (s === null) return null;
    var t = s.trim();
    if (t === "") return null;
    if (/^[+-]?(Inf|inf)$/.test(t)) return t[0] === "-" ? -Infinity : Infinity;
    if (t === "NaN") return NaN;
    if (t === "NA") return null;
    if (/^[+-]?(0[xX][0-9a-fA-F]+|([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?)$/.test(t)) return Number(t);
    return undefined;
  }
  function coerceArr(x, t) {
    if (x.t === "NULL") return [];
    if (isFactor(x)) {
      if (t === "character") return factorLabels(x);
      if (t === "list") return x.v.map(function (c, i) { return vec("character", [factorLabels(x)[i]]); });
    }
    if (x.t === t) return x.v;
    var v = x.v, i, out = [];
    if (t === "list") {
      if (x.t === "list") return v;
      return v.map(function (e) { return vec(x.t, [e]); });
    }
    if (x.t === "list") {
      return v.map(function (e) {
        if (e.t === "NULL" || !isAtomic(e) || e.v.length !== 1) {
          if (t === "character") return deparseValue(e);
          throw rerr("(list) object cannot be coerced to type '" + t + "'");
        }
        return coerceArr(e, t)[0];
      });
    }
    var warned = false;
    for (i = 0; i < v.length; i++) {
      var e = v[i];
      if (e === null) { out.push(null); continue; }
      switch (t) {
        case "logical":
          if (x.t === "character") {
            if (["TRUE", "true", "T", "True"].indexOf(e) >= 0) out.push(true);
            else if (["FALSE", "false", "F", "False"].indexOf(e) >= 0) out.push(false);
            else out.push(null);
          } else out.push(isNaN(e) ? null : e !== 0);
          break;
        case "integer":
          if (x.t === "logical") out.push(e ? 1 : 0);
          else if (x.t === "character") {
            var pn = parseNum(e);
            if (pn === undefined) { out.push(null); warned = true; }
            else out.push(pn === null || isNaN(pn) ? null : Math.trunc(pn));
          } else out.push(isNaN(e) || !isFinite(e) ? null : Math.trunc(e));
          break;
        case "double":
          if (x.t === "logical") out.push(e ? 1 : 0);
          else if (x.t === "character") {
            var pd = parseNum(e);
            if (pd === undefined) { out.push(null); warned = true; } else out.push(pd);
          } else out.push(e);
          break;
        case "character":
          if (x.t === "logical") out.push(e ? "TRUE" : "FALSE");
          else if (x.t === "integer") out.push(String(e));
          else out.push(num2str(e));
          break;
      }
    }
    if (warned) rwarn("NAs introduced by coercion");
    return out;
  }
  function higherType(a, b) { return RANK[a] >= RANK[b] ? a : b; }
  function asType(x, t) { return vec(t, coerceArr(x, t)); }
  function keepNames(x, y) { var n = namesOf(x); return n ? setA(y, "names", n) : y; }

  // scalar helpers
  function asNum(x, def) {
    if (!x || x === MISSING || x.t === "NULL" || !x.v.length) return def;
    var v = coerceArr(x, "double")[0];
    return v;
  }
  function asIntS(x, def) { var v = asNum(x, def); return v === null || v === undefined ? v : Math.trunc(v); }
  function asStr(x, def) {
    if (!x || x === MISSING || x.t === "NULL" || !x.v.length) return def;
    return coerceArr(x, "character")[0];
  }
  function asBool(x, def) {
    if (!x || x === MISSING || x.t === "NULL" || !x.v.length) return def;
    return coerceArr(x, "logical")[0];
  }
  function strArr(x) { return x.t === "NULL" ? [] : coerceArr(x, "character"); }
  function numArr(x) { return x.t === "NULL" ? [] : coerceArr(x, "double"); }

  // ---------------------------------------------------------------- number formatting
  function sciInfo(x, digits) {
    var s = Math.abs(x).toExponential(Math.max(0, digits - 1));
    var ei = s.indexOf("e");
    var mant = s.slice(0, ei).replace(".", "").replace(/0+$/, "");
    if (mant === "") mant = "0";
    return { kp: parseInt(s.slice(ei + 1), 10), nsig: mant.length };
  }
  function toSci(x, d) {
    var s = x.toExponential(Math.max(0, d));
    var m = /e([+-])(\d+)$/.exec(s);
    var ex = m[2].length < 2 ? "0" + m[2] : m[2];
    return s.slice(0, m.index) + "e" + m[1] + ex;
  }
  function formatReal(xs, digits, nsmall, naStr) {
    digits = digits || 7;
    var mxsl = 1, rgt = 0, mxns = 1, neg = 0, anyF = false, maxE = 0;
    for (var i = 0; i < xs.length; i++) {
      var x = xs[i];
      if (x === null || !isFinite(x)) continue;
      anyF = true;
      var p = sciInfo(x, digits);
      var left = p.kp >= 0 ? p.kp + 1 : 1;
      var sl = (x < 0 ? 1 : 0) + left;
      if (x < 0) neg = 1;
      var r = Math.max(0, p.nsig - p.kp - 1);
      if (r > rgt) rgt = r;
      if (sl > mxsl) mxsl = sl;
      if (p.nsig > mxns) mxns = p.nsig;
      if (Math.abs(p.kp) > maxE) maxE = Math.abs(p.kp);
    }
    var useSci = false;
    if (anyF) {
      var wF = mxsl + rgt + (rgt ? 1 : 0);
      var wE = neg + mxns + (mxns > 1 ? 1 : 0) + (maxE >= 100 ? 5 : 4);
      useSci = wF > wE;
      if (!useSci && nsmall && rgt < nsmall) rgt = Math.min(nsmall, 20);
    }
    return xs.map(function (x) {
      if (x === null) return naStr || "NA";
      if (isNaN(x)) return "NaN";
      if (!isFinite(x)) return x > 0 ? "Inf" : "-Inf";
      var s = useSci ? toSci(x, mxns - 1) : x.toFixed(rgt);
      if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
      return s;
    });
  }
  function num2str(x) {
    if (x === null) return "NA";
    return formatReal([x], 15)[0];
  }
  function bigMark(s, mark) {
    if (!mark) return s;
    var m = /^(-?)(\d+)(.*)$/.exec(s);
    if (!m) return s;
    return m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, mark) + m[3];
  }

  // ---------------------------------------------------------------- printing
  function padL(s, w) { s = String(s); while (s.length < w) s = " " + s; return s; }
  function padR(s, w) { s = String(s); while (s.length < w) s = s + " "; return s; }
  function maxLen(a) { var m = 0; for (var i = 0; i < a.length; i++) if (a[i].length > m) m = a[i].length; return m; }
  function encodeStr(s) {
    return '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(/\r/g, "\\r") + '"';
  }
  function formatElems(x, opt) {
    opt = opt || {};
    if (isFactor(x)) return factorLabels(x).map(function (s) { return s === null ? "<NA>" : s; });
    switch (x.t) {
      case "double": return formatReal(x.v, opt.digits || 7, opt.nsmall || 0);
      case "integer": return x.v.map(function (v) { return v === null ? "NA" : String(v); });
      case "logical": return x.v.map(function (v) { return v === null ? "NA" : (v ? "TRUE" : "FALSE"); });
      case "character": return x.v.map(function (s) { return s === null ? (opt.quote ? "NA" : "<NA>") : (opt.quote ? encodeStr(s) : s); });
      case "list": return x.v.map(function (e) { return deparseValue(e); });
    }
    return x.v.map(String);
  }
  var EMPTY_NAMES = { logical: "logical(0)", integer: "integer(0)", double: "numeric(0)", character: "character(0)", list: "list()" };
  function printNamedCols(s, names) {
    var w = Math.max(maxLen(s), maxLen(names));
    var per = Math.max(1, Math.floor(80 / (w + 1)));
    var lines = [];
    for (var i = 0; i < s.length; i += per) {
      var a = "", b = "";
      for (var j = i; j < Math.min(s.length, i + per); j++) {
        a += padL(names[j], w) + " ";
        b += padL(s[j], w) + " ";
      }
      lines.push(a, b);
    }
    return lines;
  }
  function printPlain(s, leftAlign) {
    var n = s.length, w = maxLen(s);
    var labw = String(n).length + 2;
    var per = Math.max(1, Math.floor((80 - labw) / (w + 1)));
    var lines = [];
    for (var i = 0; i < n; i += per) {
      var line = padL("[" + (i + 1) + "]", labw);
      for (var j = i; j < Math.min(n, i + per); j++) line += " " + (leftAlign ? padR(s[j], w) : padL(s[j], w));
      lines.push(line);
    }
    return lines;
  }
  function printAtomic(x, opt) {
    opt = opt || {};
    var n = x.v.length;
    if (n === 0) return [EMPTY_NAMES[x.t] || "NULL"];
    var quote = opt.quote !== false;
    var s = formatElems(x, { quote: quote, digits: opt.digits });
    var nm = namesOf(x);
    if (nm) return printNamedCols(s, nm.map(function (z) { return z === null ? "<NA>" : z; }));
    return printPlain(s, x.t === "character");
  }
  function printFactor(x) {
    var labs = factorLabels(x);
    var lines;
    if (!labs.length) lines = ["factor(0)"];
    else lines = printPlain(labs.map(function (s) { return s === null ? "<NA>" : s; }), true);
    var lev = (x.a.levels || []).slice();
    var ordered = hasClass(x, "ordered");
    var sep = ordered ? " < " : " ";
    var width = 80 - (8 + 3 + 1 + 3);
    var n = lev.length, maxl = n, cum = 0;
    if (n > 1) {
      var lens = [];
      for (var i = 0; i < n; i++) { cum += lev[i].length + sep.length; lens.push(cum); }
      if (lens[n - 1] > width) {
        var first = 0;
        for (i = 0; i < n; i++) if (lens[i] > width) { first = i + 1; break; }
        maxl = Math.max(1, first - 1);
      }
    }
    var drop = n > maxl;
    var shown = drop ? lev.slice(0, Math.max(1, maxl - 1)).concat(["..."], maxl > 1 ? [lev[n - 1]] : []) : lev;
    lines.push((drop ? n + " " : "") + "Levels: " + shown.join(sep));
    return lines;
  }
  function formatColumn(col) {
    if (isFactor(col)) return factorLabels(col).map(function (s) { return s === null ? "<NA>" : s; });
    if (col.t === "character") return col.v.map(function (s) { return s === null ? "<NA>" : s; });
    if (col.t === "list") return col.v.map(function (e) { return formatElems(e, {}).join(", "); });
    return formatElems(col, {});
  }
  function printDF(df, opt) {
    var names = df.a.names || [];
    var nr = dfNrow(df);
    if (!df.v.length) return ["data frame with 0 columns and " + nr + " rows"];
    if (nr === 0) return printPlain(names, true).concat(["<0 rows> (or 0-length row.names)"]);
    var rn = dfRowNames(df);
    var rnw = maxLen(rn);
    var cells = df.v.map(function (c) { return formatColumn(c); });
    var widths = cells.map(function (c, j) { return Math.max(maxLen(c), names[j].length); });
    var lines = [];
    var start = 0;
    while (start < df.v.length) {
      var tot = rnw, end = start;
      while (end < df.v.length && (end === start || tot + 1 + widths[end] <= 80)) { tot += 1 + widths[end]; end++; }
      var h = padR("", rnw);
      for (var j = start; j < end; j++) h += " " + padL(names[j], widths[j]);
      lines.push(h);
      for (var i = 0; i < nr; i++) {
        var line = padR(rn[i], rnw);
        for (j = start; j < end; j++) line += " " + padL(cells[j][i], widths[j]);
        lines.push(line);
      }
      start = end;
    }
    return lines;
  }
  var SYNTACTIC = /^((([A-Za-z]|[.][A-Za-z._])[A-Za-z0-9._]*)|[.])$/;
  function printList(x, prefix, lines) {
    if (!x.v.length) { lines.push("list()"); return; }
    var nm = namesOf(x);
    for (var i = 0; i < x.v.length; i++) {
      var name = nm ? nm[i] : null;
      var tag = prefix + (name ? "$" + (SYNTACTIC.test(name) ? name : BT + name + BT) : "[[" + (i + 1) + "]]");
      lines.push(tag);
      var el = x.v[i];
      if (el.t === "list" && !classAttr(el) && el.v.length) printList(el, tag, lines);
      else { var sub = printValue(el, {}); for (var k = 0; k < sub.length; k++) lines.push(sub[k]); }
      lines.push("");
    }
  }
  function printValue(x, opt) {
    opt = opt || {};
    if (x.t === "NULL") return ["NULL"];
    if (x.t === "closure") return (x.src || "function(...) NULL").split("\n");
    if (x.t === "builtin") return ["function (...) .Primitive(\"" + x.name + "\")"];
    if (x.t === "lang") return [deparse(x.node)];
    if (x.t === "formula") return [deparse(x.node)];
    if (x.t === "env") return ["<environment>"];
    if (isDF(x)) return printDF(x, opt);
    if (isFactor(x)) return printFactor(x);
    if (inherits(x, "condition") && x.t === "list") {
      var cl = rclass(x)[0], call = condCall(x);
      return ["<" + cl + (call ? " in " + deparse(call) : "") + ": " + condMsg(x) + ">"];
    }
    if (isTable(x) && isAtomic(x)) {
      var title = x.a.dimnamesName;
      var s = formatElems(x, {});
      var nm = (namesOf(x) || []).map(function (z) { return z === null ? "<NA>" : z; });
      var head = title === undefined || title === null ? [] : [title];
      if (!s.length) return head.concat(["< table of extent 0 >"]);
      return head.concat(printNamedCols(s, nm));
    }
    if (x.t === "list") { var lines = []; printList(x, "", lines); return lines; }
    if (isAtomic(x)) return printAtomic(x, opt);
    return ["<" + x.t + ">"];
  }
  function printOut(x, opt) {
    write(printValue(x, opt).join("\n") + "\n");
  }

  // ---------------------------------------------------------------- deparse
  var BINOPS = { "+": 1, "-": 1, "*": 1, "/": 1, "^": 0, "==": 1, "!=": 1, "<": 1, ">": 1, "<=": 1, ">=": 1, "&": 1, "&&": 1, "|": 1, "||": 1, ":": 0, "~": 1 };
  function deparseValue(x) {
    if (x.t === "NULL") return "NULL";
    if (isFactor(x)) x = asType(x, "character");
    if (isAtomic(x)) {
      var parts = x.v.map(function (e) {
        if (e === null) return "NA";
        if (x.t === "character") return encodeStr(e);
        if (x.t === "logical") return e ? "TRUE" : "FALSE";
        if (x.t === "integer") return String(e) + "L";
        return num2str(e);
      });
      var nm = namesOf(x);
      if (nm) parts = parts.map(function (p, i) { return nm[i] ? nm[i] + " = " + p : p; });
      if (parts.length === 1 && !nm) return parts[0];
      if (x.t === "integer" && !nm && parts.length > 1) {
        var ok = true;
        for (var i = 1; i < x.v.length; i++) if (x.v[i] !== x.v[i - 1] + 1) ok = false;
        if (ok && x.v[0] !== null) return x.v[0] + ":" + x.v[x.v.length - 1];
      }
      return "c(" + parts.join(", ") + ")";
    }
    if (x.t === "list") {
      var nm2 = namesOf(x);
      return "list(" + x.v.map(function (e, i) { return (nm2 && nm2[i] ? nm2[i] + " = " : "") + deparseValue(e); }).join(", ") + ")";
    }
    if (x.t === "closure") return x.src || "function(...)";
    if (x.t === "lang") return deparse(x.node);
    return "<" + x.t + ">";
  }
  function deparseArgs(args) {
    return args.map(function (a) {
      var v = a.value ? deparse(a.value) : "";
      return a.name !== null && a.name !== undefined ? a.name + " = " + v : v;
    }).join(", ");
  }
  function deparse(n) {
    if (!n) return "";
    switch (n.type) {
      case "const": return deparseValue(n.value);
      case "id": return SYNTACTIC.test(n.name) || n.name === "..." ? n.name : BT + n.name + BT;
      case "paren": return "(" + deparse(n.e) + ")";
      case "block": return "{\n" + n.exprs.map(function (e) { return "    " + deparse(e); }).join("\n") + "\n}";
      case "assign": return deparse(n.target) + " " + n.op + " " + deparse(n.value);
      case "dollar": return deparse(n.obj) + "$" + n.name;
      case "index": return deparse(n.obj) + "[" + deparseArgs(n.args) + "]";
      case "index2": return deparse(n.obj) + "[[" + deparseArgs(n.args) + "]]";
      case "formula": return (n.lhs ? deparse(n.lhs) + " " : "") + "~" + (n.lhs ? " " : "") + deparse(n.rhs);
      case "func": return n.src || "function(...)";
      case "if": return "if (" + deparse(n.cond) + ") " + deparse(n.then) + (n.els ? " else " + deparse(n.els) : "");
      case "for": return "for (" + n.var + " in " + deparse(n.seq) + ") " + deparse(n.body);
      case "while": return "while (" + deparse(n.cond) + ") " + deparse(n.body);
      case "repeat": return "repeat " + deparse(n.body);
      case "break": return "break";
      case "next": return "next";
      case "call":
        if (n.fn.type === "id") {
          var op = n.fn.name;
          if (n.args.length === 2 && (BINOPS.hasOwnProperty(op) || /^%.*%$/.test(op))) {
            var sp = BINOPS[op] === 0 ? "" : " ";
            return deparse(n.args[0].value) + sp + op + sp + deparse(n.args[1].value);
          }
          if (n.args.length === 1 && (op === "-" || op === "+" || op === "!")) return op + deparse(n.args[0].value);
          return deparse(n.fn) + "(" + deparseArgs(n.args) + ")";
        }
        return deparse(n.fn) + "(" + deparseArgs(n.args) + ")";
    }
    return "<expr>";
  }

  // ---------------------------------------------------------------- lexer
  function synErr(msg) { var e = new Error(msg); e.__rSyntax = true; return e; }
  function tokenize(src) {
    var toks = [], i = 0, n = src.length, depth = [];
    function push(type, value, start, extra) {
      var t = { type: type, value: value, pos: start, end: i };
      if (extra) t.bt = true;
      toks.push(t);
    }
    var OPS3 = ["<<-", "->>"];
    var OPS2 = ["<-", "->", "<=", ">=", "==", "!=", "&&", "||", "|>", "::", "[["];
    while (i < n) {
      var c = src[i], st = i, m;
      if (c === "#") { while (i < n && src[i] !== "\n") i++; continue; }
      if (c === "\n") {
        var top = depth[depth.length - 1];
        i++;
        if (top !== "(" && top !== "[") push("nl", "\n", st);
        continue;
      }
      if (c === " " || c === "\t" || c === "\r" || c === "\f" || c === " ") { i++; continue; }
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] || ""))) {
        m = /^(0[xX][0-9a-fA-F]+|(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)(L|i)?/.exec(src.slice(i));
        i += m[0].length;
        push(m[2] === "L" ? "int" : "num", Number(m[1]), st);
        continue;
      }
      if (/[A-Za-z._]/.test(c) || c.charCodeAt(0) > 127) {
        m = /^[A-Za-z._\u0080-￿][A-Za-z0-9._\u0080-￿]*/.exec(src.slice(i));
        i += m[0].length;
        push("id", m[0], st);
        continue;
      }
      if (c === '"' || c === "'") {
        var q = c, s = "";
        i++;
        while (i < n && src[i] !== q) {
          var ch = src[i];
          if (ch === "\\") {
            var nx = src[i + 1];
            i += 2;
            if (nx === "n") s += "\n";
            else if (nx === "t") s += "\t";
            else if (nx === "r") s += "\r";
            else if (nx === "0") s += "\0";
            else if (nx === "x") { var hx = /^[0-9a-fA-F]{1,2}/.exec(src.slice(i))[0]; s += String.fromCharCode(parseInt(hx, 16)); i += hx.length; }
            else if (nx === "u" || nx === "U") {
              var um = /^\{?([0-9a-fA-F]{1,8})\}?/.exec(src.slice(i));
              s += String.fromCodePoint(parseInt(um[1], 16)); i += um[0].length;
            }
            else s += nx;
          } else { s += ch; i++; }
        }
        if (i >= n) throw synErr("unexpected INCOMPLETE_STRING");
        i++;
        push("str", s, st);
        continue;
      }
      if (c === BT) {
        var e2 = src.indexOf(BT, i + 1);
        if (e2 < 0) throw synErr("unexpected end of input");
        var name = src.slice(i + 1, e2);
        i = e2 + 1;
        push("id", name, st, true);
        continue;
      }
      if (c === "%") {
        m = /^%[^%\n]*%/.exec(src.slice(i));
        if (!m) throw synErr("unexpected input");
        i += m[0].length;
        push("op", m[0], st);
        continue;
      }
      var three = src.substr(i, 3), two = src.substr(i, 2);
      if (OPS3.indexOf(three) >= 0) { i += 3; push("op", three, st); continue; }
      if (OPS2.indexOf(two) >= 0) {
        i += 2;
        push("op", two, st);
        if (two === "[[") { depth.push("["); depth.push("["); }
        continue;
      }
      if ("+-*/^<>!&|~?:=$@(){}[],;\\".indexOf(c) >= 0) {
        i++;
        if (c === "(" || c === "{" || c === "[") depth.push(c);
        else if (c === ")" || c === "}" || c === "]") depth.pop();
        push("op", c, st);
        continue;
      }
      throw synErr("unexpected input '" + c + "'");
    }
    toks.push({ type: "eof", value: "", pos: n, end: n });
    return toks;
  }

  // ---------------------------------------------------------------- parser
  var BIN = {
    "?": [1, 1], "=": [2, 1], "<-": [3, 2], "<<-": [3, 2], "->": [4, 4], "->>": [4, 4], "~": [5, 5],
    "||": [6, 6], "|": [6, 6], "&&": [7, 7], "&": [7, 7],
    "==": [9, 9], "!=": [9, 9], "<": [9, 9], ">": [9, 9], "<=": [9, 9], ">=": [9, 9],
    "+": [10, 10], "-": [10, 10], "*": [11, 11], "/": [11, 11], "|>": [12, 12], ":": [13, 13], "^": [15, 14],
    "(": [16, 16], "[": [16, 16], "[[": [16, 16], "$": [16, 16], "@": [16, 16]
  };
  function parse(src) {
    var toks = tokenize(src), p = 0;
    function peek(k) { return toks[p + (k || 0)]; }
    function next() { return toks[p++]; }
    function isOp(v, k) { var t = toks[p + (k || 0)]; return t.type === "op" && t.value === v; }
    function isKw(v) { var t = toks[p]; return t.type === "id" && !t.bt && t.value === v; }
    function tokDesc(t) {
      if (t.type === "eof") return "end of input";
      if (t.type === "str") return "string constant";
      if (t.type === "num" || t.type === "int") return "numeric constant";
      if (t.type === "id") return "symbol";
      if (t.type === "nl") return "end of line";
      return "'" + t.value + "'";
    }
    function fail(t) { throw synErr("unexpected " + tokDesc(t || peek())); }
    function expectOp(v) { if (!isOp(v)) fail(); return next(); }
    function skipNl() { while (peek().type === "nl") p++; }
    function parseExpr(minbp) {
      var left = parsePrefix();
      for (;;) {
        var tk = peek();
        if (tk.type !== "op") break;
        var op = tk.value;
        var info = BIN[op] || (op[0] === "%" ? [12, 12] : null);
        if (!info || info[0] <= minbp) break;
        next();
        if (op === "(") { left = { type: "call", fn: left, args: parseArgs(")") }; continue; }
        if (op === "[") { left = { type: "index", obj: left, args: parseArgs("]") }; continue; }
        if (op === "[[") { var a2 = parseArgs("]"); expectOp("]"); left = { type: "index2", obj: left, args: a2 }; continue; }
        if (op === "$" || op === "@") {
          var nt = next();
          if (nt.type !== "id" && nt.type !== "str") fail(nt);
          left = { type: "dollar", obj: left, name: String(nt.value) };
          continue;
        }
        skipNl();
        var right = parseExpr(info[1]);
        if (op === "<-" || op === "=" || op === "<<-") left = { type: "assign", op: op === "<<-" ? "<<-" : (op === "=" ? "=" : "<-"), target: left, value: right };
        else if (op === "->" || op === "->>") left = { type: "assign", op: op === "->" ? "<-" : "<<-", target: right, value: left };
        else if (op === "|>") {
          if (right.type !== "call") throw synErr("The pipe operator requires a function call as RHS");
          right.args.unshift({ name: null, value: left });
          left = right;
        }
        else if (op === "~") left = { type: "formula", lhs: left, rhs: right };
        else if (op === "?") left = { type: "const", value: NULLV };
        else left = { type: "call", fn: { type: "id", name: op }, args: [{ name: null, value: left }, { name: null, value: right }] };
      }
      return left;
    }
    function parseArgs(close) {
      var args = [];
      if (isOp(close)) { next(); return args; }
      for (;;) {
        var arg = { name: null, value: null };
        var tk = peek();
        if ((tk.type === "id" || tk.type === "str") && isOp("=", 1)) {
          arg.name = String(tk.value);
          next(); next();
          if (!(isOp(",") || isOp(close))) arg.value = parseExpr(2);
        } else if (!(isOp(",") || isOp(close))) arg.value = parseExpr(2);
        args.push(arg);
        if (isOp(",")) { next(); continue; }
        if (isOp(close)) { next(); break; }
        fail();
      }
      return args;
    }
    function parseFunction(startTok) {
      expectOp("(");
      var params = [];
      if (!isOp(")")) {
        for (;;) {
          var t = next();
          if (t.type !== "id") fail(t);
          var prm = { name: t.value, def: null };
          if (isOp("=")) { next(); prm.def = parseExpr(2); }
          params.push(prm);
          if (isOp(",")) { next(); continue; }
          break;
        }
      }
      expectOp(")");
      skipNl();
      var body = parseExpr(2);
      var endTok = toks[p - 1];
      return { type: "func", params: params, body: body, src: src.slice(startTok.pos, endTok.end) };
    }
    function parsePrefix() {
      var tk = next();
      switch (tk.type) {
        case "num": return { type: "const", value: D(tk.value) };
        case "int": return { type: "const", value: I(tk.value) };
        case "str": return { type: "const", value: S(tk.value) };
        case "id":
          if (tk.bt) return { type: "id", name: tk.value };
          switch (tk.value) {
            case "TRUE": return { type: "const", value: L(true) };
            case "FALSE": return { type: "const", value: L(false) };
            case "NULL": return { type: "const", value: NULLV };
            case "NA": return { type: "const", value: L(null) };
            case "NA_integer_": return { type: "const", value: I(null) };
            case "NA_real_": return { type: "const", value: D(null) };
            case "NA_character_": return { type: "const", value: S(null) };
            case "Inf": return { type: "const", value: D(Infinity) };
            case "NaN": return { type: "const", value: D(NaN) };
            case "function": return parseFunction(tk);
            case "if": {
              expectOp("("); var cond = parseExpr(0); expectOp(")"); skipNl();
              var thn = parseExpr(2);
              var save = p; skipNl();
              if (isKw("else")) { next(); skipNl(); return { type: "if", cond: cond, then: thn, els: parseExpr(2) }; }
              p = save;
              return { type: "if", cond: cond, then: thn, els: null };
            }
            case "for": {
              expectOp("("); var v = next(); if (v.type !== "id") fail(v);
              if (!isKw("in")) fail(); next();
              var sq = parseExpr(0); expectOp(")"); skipNl();
              return { type: "for", var: v.value, seq: sq, body: parseExpr(2) };
            }
            case "while": {
              expectOp("("); var wc = parseExpr(0); expectOp(")"); skipNl();
              return { type: "while", cond: wc, body: parseExpr(2) };
            }
            case "repeat": skipNl(); return { type: "repeat", body: parseExpr(2) };
            case "break": return { type: "break" };
            case "next": return { type: "next" };
            case "else": case "in": fail(tk);
          }
          if (isOp("::") || (peek().type === "op" && peek().value === ":" && isOp(":", 1) && isOp(":", 2))) {
            if (isOp("::")) next(); else { next(); next(); next(); }
            var nm = next();
            return { type: "id", name: nm.value };
          }
          return { type: "id", name: tk.value };
        case "op":
          switch (tk.value) {
            case "(": { var e = parseExpr(0); expectOp(")"); return { type: "paren", e: e }; }
            case "{": {
              var exprs = [];
              for (;;) {
                while (peek().type === "nl" || isOp(";")) p++;
                if (isOp("}")) { next(); break; }
                exprs.push(parseExpr(0));
                if (!(peek().type === "nl" || isOp(";") || isOp("}"))) fail();
              }
              return { type: "block", exprs: exprs };
            }
            case "-": case "+": {
              var o = parseExpr(14);
              if (o.type === "const" && tk.value === "-" && (o.value.t === "double" || o.value.t === "integer") && o.value.v[0] !== null) {
                return { type: "call", fn: { type: "id", name: "-" }, args: [{ name: null, value: o }], negConst: true };
              }
              return { type: "call", fn: { type: "id", name: tk.value }, args: [{ name: null, value: o }] };
            }
            case "!": return { type: "call", fn: { type: "id", name: "!" }, args: [{ name: null, value: parseExpr(8) }] };
            case "~": return { type: "formula", lhs: null, rhs: parseExpr(5) };
            case "\\": return parseFunction(tk);
          }
      }
      fail(tk);
    }
    var exprs = [];
    for (;;) {
      while (peek().type === "nl" || isOp(";")) p++;
      if (peek().type === "eof") break;
      exprs.push(parseExpr(0));
      var t = peek();
      if (!(t.type === "nl" || t.type === "eof" || isOp(";"))) fail(t);
    }
    return exprs;
  }

  // ---------------------------------------------------------------- environments
  function newEnv(parent) { return { t: "env", vars: Object.create(null), parent: parent, dots: null, a: null }; }
  var baseEnv = newEnv(null);
  var globalEnv = newEnv(baseEnv);
  function force(env, name) {
    var v = env.vars[name];
    if (v && v.t === "promise") {
      if (v.busy) throw rerr("promise already under evaluation: recursive default argument reference or earlier problems?");
      v.busy = true;
      try { var r = evalNode(v.expr, v.env); } finally { v.busy = false; }
      env.vars[name] = r;
      return r;
    }
    if (v === MISSING) throw rerr("argument \"" + name + "\" is missing, with no default", closureCall());
    return v;
  }
  function getVar(name, env) {
    for (var e = env; e; e = e.parent) if (name in e.vars) return force(e, name);
    throw rerr("object '" + name + "' not found", null);
  }
  function findFn(name, env) {
    for (var e = env; e; e = e.parent) {
      if (name in e.vars) {
        var v = e.vars[name];
        if (v === MISSING) continue;
        v = force(e, name);
        if (isFn(v)) return v;
      }
    }
    throw rerr("could not find function \"" + name + "\"", null);
  }
  function setVar(name, val, env, sup) {
    if (!sup) { env.vars[name] = val; return; }
    for (var e = env.parent; e; e = e.parent) {
      if (e === baseEnv) break;
      if (name in e.vars) { e.vars[name] = val; return; }
    }
    globalEnv.vars[name] = val;
  }
  function findDots(env) {
    for (var e = env; e; e = e.parent) if (e.dots) return e.dots;
    throw rerr("'...' used in an incorrect context");
  }

  // ---------------------------------------------------------------- evaluator
  function evalNode(n, env) {
    tick();
    switch (n.type) {
      case "const": visible = true; return n.value;
      case "id": visible = true; return getVar(n.name, env);
      case "paren": { var pv = evalNode(n.e, env); visible = true; return pv; }
      case "block": {
        var r = NULLV; visible = true;
        for (var i = 0; i < n.exprs.length; i++) r = evalNode(n.exprs[i], env);
        return r;
      }
      case "assign": {
        var val = evalNode(n.value, env);
        assignTo(n.target, val, env, n.op === "<<-");
        visible = false;
        return val;
      }
      case "call": return evalCall(n, env);
      case "index": {
        var obj = evalNode(n.obj, env);
        var ia = evalArgs(n.args, env, true);
        visible = true;
        return indexGet(obj, ia, n);
      }
      case "index2": {
        var o2 = evalNode(n.obj, env);
        var ia2 = evalArgs(n.args, env, true);
        visible = true;
        return index2Get(o2, ia2);
      }
      case "dollar": {
        var o3 = evalNode(n.obj, env);
        visible = true;
        return dollarGet(o3, n.name);
      }
      case "if": {
        var c = evalNode(n.cond, env);
        if (truthy(c, "if")) return evalNode(n.then, env);
        if (n.els) return evalNode(n.els, env);
        visible = false;
        return NULLV;
      }
      case "for": {
        var sq = evalNode(n.seq, env);
        if (isFactor(sq)) sq = asType(sq, "character");
        var cnt = sq.t === "NULL" ? 0 : sq.v.length;
        for (var k = 0; k < cnt; k++) {
          env.vars[n.var] = sq.t === "list" ? sq.v[k] : vec(sq.t, [sq.v[k]]);
          try { evalNode(n.body, env); }
          catch (e) { if (e === BREAK) break; if (e === NEXT) continue; throw e; }
        }
        visible = false;
        return NULLV;
      }
      case "while": {
        while (truthy(evalNode(n.cond, env), "while")) {
          try { evalNode(n.body, env); }
          catch (e) { if (e === BREAK) break; if (e === NEXT) continue; throw e; }
        }
        visible = false;
        return NULLV;
      }
      case "repeat": {
        for (;;) {
          try { evalNode(n.body, env); }
          catch (e) { if (e === BREAK) break; if (e === NEXT) continue; throw e; }
        }
        visible = false;
        return NULLV;
      }
      case "break": throw BREAK;
      case "next": throw NEXT;
      case "func": visible = true; return { t: "closure", params: n.params, body: n.body, env: env, src: n.src, a: null };
      case "formula": visible = true; return { t: "formula", node: n, env: env, a: { class: ["formula"] } };
    }
    throw rerr("cannot evaluate node " + n.type);
  }
  function truthy(c, what) {
    if (c.t === "NULL" || !c.v.length) throw rerr("argument is of length zero", null);
    if (c.v.length > 1) throw rerr("the condition has length > 1", null);
    if (!isAtomic(c)) throw rerr("argument is not interpretable as logical", null);
    var b = coerceArr(isFactor(c) ? asType(c, "character") : c, "logical")[0];
    if (b === null) throw rerr(c.t === "character" ? "argument is not interpretable as logical" : "missing value where TRUE/FALSE needed", null);
    return b;
  }
  function evalArgs(argNodes, env, keepMissing) {
    var out = [];
    for (var i = 0; i < argNodes.length; i++) {
      var a = argNodes[i];
      if (a.value && a.value.type === "id" && a.value.name === "...") {
        var dots = findDots(env);
        for (var j = 0; j < dots.length; j++) {
          var dv = dots[j].value;
          if (dv && dv.t === "promise") { dv = evalNode(dv.expr, dv.env); dots[j].value = dv; }
          out.push({ name: dots[j].name, value: dv, node: dots[j].node });
        }
        continue;
      }
      if (a.value === null) { out.push({ name: a.name, value: MISSING }); continue; }
      out.push({ name: a.name, value: evalNode(a.value, env), node: a.value });
    }
    return out;
  }
  var maxDepth = 900;
  function evalCall(n, env) {
    var fn;
    if (n.fn.type === "id") fn = findFn(n.fn.name, env);
    else if (n.fn.type === "const" && n.fn.value.t === "character") fn = findFn(n.fn.value.v[0], env);
    else fn = evalNode(n.fn, env);
    if (!isFn(fn)) throw rerr("attempt to apply non-function");
    if (fn.t === "builtin" && fn.special) {
      callStack.push({ node: n, closure: false });
      try { return fn.impl(n.args, env, n); } finally { callStack.pop(); }
    }
    var args = evalArgs(n.args, env, false);
    return applyFn(fn, args, env, n);
  }
  function matchArgs(args, formals, fnLabel) {
    var res = {}, dots = [], used = [];
    var dotIdx = formals.indexOf("...");
    var i, j;
    for (i = 0; i < args.length; i++) {
      var nm = args[i].name;
      if (nm !== null && nm !== undefined && nm !== "" && nm !== "..." && formals.indexOf(nm) >= 0 && !(nm in res)) {
        res[nm] = args[i].value; used[i] = true;
      }
    }
    // partial matching on formals before ...
    for (i = 0; i < args.length; i++) {
      var pn = args[i].name;
      if (used[i] || pn === null || pn === undefined || pn === "") continue;
      var hits = [];
      for (j = 0; j < formals.length; j++) {
        if (dotIdx >= 0 && j > dotIdx) break;
        if (formals[j] !== "..." && !(formals[j] in res) && formals[j].indexOf(pn) === 0) hits.push(formals[j]);
      }
      if (hits.length === 1) { res[hits[0]] = args[i].value; used[i] = true; }
    }
    var fi = 0;
    for (i = 0; i < args.length; i++) {
      if (used[i]) continue;
      var a = args[i];
      if (a.name !== null && a.name !== undefined && a.name !== "") {
        if (dotIdx >= 0) { dots.push(a); continue; }
        throw rerr("unused argument (" + a.name + " = " + (a.node ? deparse(a.node) : deparseValue(a.value)) + ")");
      }
      while (fi < formals.length && formals[fi] !== "..." && (formals[fi] in res)) fi++;
      if (fi < formals.length && formals[fi] !== "...") { res[formals[fi]] = a.value; fi++; }
      else if (dotIdx >= 0) dots.push(a);
      else throw rerr("unused argument (" + (a.node ? deparse(a.node) : deparseValue(a.value)) + ")");
    }
    for (var k in res) if (res[k] === MISSING) delete res[k];
    res["..."] = dots;
    return res;
  }
  function applyFn(fn, args, env, callNode) {
    if (fn.t === "builtin") {
      if (fn.special) throw rerr("cannot call special '" + fn.name + "' indirectly");
      callStack.push({ node: callNode, closure: false });
      try {
        var m = fn.formals ? matchArgs(args, fn.formals) : args;
        var r = fn.impl(m, env, callNode, args);
        if (fn.vis !== "keep") visible = !fn.inv;
        return r;
      } finally { callStack.pop(); }
    }
    return callClosure(fn, args, callNode);
  }
  function callClosure(fn, args, callNode) {
    var fenv = newEnv(fn.env);
    var formals = fn.params.map(function (p) { return p.name; });
    var m = matchArgs(args, formals);
    for (var i = 0; i < fn.params.length; i++) {
      var p = fn.params[i];
      if (p.name === "...") { fenv.dots = m["..."]; continue; }
      if (p.name in m) fenv.vars[p.name] = m[p.name];
      else if (p.def) fenv.vars[p.name] = { t: "promise", expr: p.def, env: fenv };
      else fenv.vars[p.name] = MISSING;
    }
    if (callStack.length > maxDepth) throw rerr("evaluation nested too deeply: infinite recursion / options(expressions=)?");
    callStack.push({ node: callNode, closure: true, env: fenv, fn: fn });
    try {
      return evalNode(fn.body, fenv);
    } catch (e) {
      if (e && e.__rReturn && e.env === fenv) { visible = e.vis; return e.value; }
      throw e;
    } finally { callStack.pop(); }
  }
  function callFn(fn, args, env) {
    var saved = visible;
    var r = applyFn(fn, args.map(function (a) { return a && a.value ? a : { name: null, value: a }; }), env || globalEnv, { type: "call", fn: { type: "id", name: fn.name || "FUN" }, args: [] });
    visible = saved;
    return r;
  }
  function matchFun(f, env) {
    if (isFn(f)) return f;
    if (f.t === "character") return findFn(f.v[0], env || globalEnv);
    throw rerr("'" + deparseValue(f) + "' is not a function, character or symbol");
  }

  // ---------------------------------------------------------------- assignment
  function assignTo(target, val, env, sup) {
    if (target.type === "id") { setVar(target.name, val, env, sup); return; }
    if (target.type === "const" && target.value.t === "character") { setVar(target.value.v[0], val, env, sup); return; }
    if (target.type === "paren") return assignTo(target.e, val, env, sup);
    var objNode, cur, nv;
    if (target.type === "index" || target.type === "index2" || target.type === "dollar") objNode = target.obj;
    else if (target.type === "call" && target.fn.type === "id" && target.args.length) objNode = target.args[0].value;
    else throw rerr("invalid assignment target", null);
    cur = getForAssign(objNode, env, sup);
    if (target.type === "index") nv = indexSet(cur, evalArgs(target.args, env, true), val);
    else if (target.type === "index2") nv = index2Set(cur, evalArgs(target.args, env, true), val);
    else if (target.type === "dollar") nv = dollarSet(cur, target.name, val);
    else {
      var rf = findFn(target.fn.name + "<-", env);
      var extra = evalArgs(target.args.slice(1), env, false);
      nv = applyFn(rf, [{ name: null, value: cur }].concat(extra, [{ name: "value", value: val }]), env, target);
    }
    assignTo(objNode, nv, env, sup);
  }
  function getForAssign(node, env, sup) {
    if (node.type === "id") {
      var start = sup ? env.parent : env;
      for (var e = start; e; e = e.parent) if (node.name in e.vars) return force(e, node.name);
      throw rerr("object '" + node.name + "' not found", null);
    }
    return evalNode(node, env);
  }

  // ---------------------------------------------------------------- indexing
  function seqArr(n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; }
  function resolveIndex(idx, n, names, forAssign) {
    var pos = [], newNames = {};
    if (idx === MISSING || idx === undefined) return { pos: seqArr(n), newNames: newNames };
    if (isFactor(idx)) idx = asType(idx, "character");
    var i;
    switch (idx.t) {
      case "NULL": break;
      case "logical": {
        var m = idx.v.length;
        if (!m) break;
        var L2 = Math.max(n, m);
        for (i = 0; i < L2; i++) {
          var b = idx.v[i % m];
          if (b === true) pos.push(i); else if (b === null) pos.push(-1);
        }
        break;
      }
      case "integer": case "double": {
        var vals = idx.v.map(function (v) { return v === null || isNaN(v) ? null : Math.trunc(v); });
        var hasNeg = false, hasPos = false;
        vals.forEach(function (v) { if (v !== null && v < 0) hasNeg = true; if (v !== null && v > 0) hasPos = true; });
        if (hasNeg) {
          if (hasPos) throw rerr("can't mix positive and negative subscripts", null);
          var ex = {};
          vals.forEach(function (v) { ex[-v - 1] = true; });
          for (i = 0; i < n; i++) if (!ex[i]) pos.push(i);
        } else {
          vals.forEach(function (v) { if (v === null) pos.push(-1); else if (v > 0) pos.push(v - 1); });
        }
        break;
      }
      case "character": {
        var extra = 0, seen = {};
        idx.v.forEach(function (s) {
          var j = names && s !== null ? names.indexOf(s) : -1;
          if (j >= 0) pos.push(j);
          else if (forAssign && s !== null) {
            if (seen[s] === undefined) { seen[s] = n + extra; newNames[n + extra] = s; extra++; }
            pos.push(seen[s]);
          } else pos.push(-1);
        });
        break;
      }
      default: throw rerr("invalid subscript type '" + idx.t + "'", null);
    }
    return { pos: pos, newNames: newNames };
  }
  function naOf(t) { return t === "list" ? NULLV : null; }
  function subsetByPos(x, pos) {
    var n = x.v.length;
    var nv = pos.map(function (p) { return p >= 0 && p < n ? x.v[p] : naOf(x.t); });
    var a = copyA(x.a);
    var nm = namesOf(x);
    if (nm) a.names = pos.map(function (p) { return p >= 0 && p < n ? nm[p] : (x.t === "list" ? "<NA>" : null); });
    delete a.rownames;
    if (!isFactor(x) && !isTable(x)) { delete a.class; delete a.dimnamesName; delete a.levels; }
    return vec(x.t, nv, cleanA(a));
  }
  function splitIndexArgs(args) {
    var pos = [], named = {};
    args.forEach(function (a) {
      if (a.name === "drop" || a.name === "exact") named[a.name] = a.value;
      else pos.push(a.value);
    });
    return { pos: pos, named: named };
  }
  function indexGet(x, args) {
    var sp = splitIndexArgs(args);
    var drop = sp.named.drop ? asBool(sp.named.drop, true) : undefined;
    if (isDF(x)) {
      if (sp.pos.length === 2) return dfIndex(x, sp.pos[0], sp.pos[1], drop);
      if (sp.pos.length === 1) return dfCols(x, sp.pos[0]);
      return x;
    }
    if (x.t === "NULL") return NULLV;
    if (isFn(x)) throw rerr("object of type 'closure' is not subsettable", null);
    if (sp.pos.length === 0) return x;
    if (sp.pos.length > 1) throw rerr("incorrect number of dimensions", null);
    var r = resolveIndex(sp.pos[0], x.v.length, namesOf(x), false);
    return subsetByPos(x, r.pos);
  }
  function dfColIndex(df, j) {
    var names = df.a.names;
    var r = resolveIndex(j, df.v.length, names, false).pos;
    r.forEach(function (c) { if (c < 0 || c >= df.v.length) throw rerr("undefined columns selected", null); });
    return r;
  }
  function dfCols(df, j) {
    var cols = dfColIndex(df, j);
    return makeDF(cols.map(function (c) { return df.v[c]; }), cols.map(function (c) { return df.a.names[c]; }), df.a.rownames);
  }
  function stripNames(c) { var a = copyA(c.a); delete a.names; return vec(c.t, c.v, cleanA(a)); }
  function dfIndex(df, i, j, drop) {
    var nr = dfNrow(df);
    var cols = j === MISSING ? seqArr(df.v.length) : dfColIndex(df, j);
    var rn = dfRowNames(df);
    var rows = i === MISSING ? null : resolveIndex(i, nr, rn, false).pos;
    var newCols = cols.map(function (c) { return rows ? stripNames(subsetByPos(df.v[c], rows)) : df.v[c]; });
    if (drop === undefined) drop = cols.length === 1;
    if (drop && cols.length === 1) return newCols[0];
    var newRn = rows ? rows.map(function (p) { return p >= 0 && p < nr ? rn[p] : "NA"; }) : df.a.rownames;
    if (newRn && rows) {
      var seen = {};
      newRn = newRn.map(function (r) { if (seen[r] === undefined) { seen[r] = 0; return r; } seen[r]++; return r + "." + seen[r]; });
    }
    return makeDF(newCols, cols.map(function (c) { return df.a.names[c]; }), newRn);
  }
  function index2Get(x, args) {
    var sp = splitIndexArgs(args);
    if (sp.pos.length !== 1) {
      if (isDF(x) && sp.pos.length === 2) {
        var col = index2Get(x, [{ value: sp.pos[1] }]);
        return index2Get(col, [{ value: sp.pos[0] }]);
      }
      throw rerr("incorrect number of subscripts", null);
    }
    var idx = sp.pos[0];
    if (x.t === "NULL") return NULLV;
    if (isFn(x)) throw rerr("object of type 'closure' is not subsettable", null);
    if (idx.t === "NULL" || !idx.v.length) throw rerr("subscript of length 0", null);
    if (idx.v.length > 1) {
      if (x.t !== "list") throw rerr("attempt to select more than one element in vectorIndex", null);
      var cur = x;
      for (var q = 0; q < idx.v.length; q++) cur = index2Get(cur, [{ value: vec(idx.t, [idx.v[q]]) }]);
      return cur;
    }
    var p;
    if (idx.t === "character") {
      var nm = namesOf(x);
      p = nm ? nm.indexOf(idx.v[0]) : -1;
      if (p < 0) {
        if (x.t === "list") return NULLV;
        throw rerr("subscript out of bounds", null);
      }
    } else {
      p = asIntS(idx) - 1;
      if (p < 0 || p >= x.v.length) throw rerr("subscript out of bounds", null);
    }
    if (x.t === "list") return x.v[p];
    if (isFactor(x)) return subsetByPos(stripNames(x), [p]);
    return vec(x.t, [x.v[p]]);
  }
  function dollarGet(x, name) {
    if (x.t === "list") {
      var nm = namesOf(x) || [];
      var p = nm.indexOf(name);
      if (p < 0) {
        var hits = [];
        nm.forEach(function (k, i) { if (k && k.indexOf(name) === 0) hits.push(i); });
        if (hits.length === 1 && !isDF(x)) p = hits[0];
      }
      return p >= 0 ? x.v[p] : NULLV;
    }
    if (x.t === "env") { return name in x.vars ? force(x, name) : NULLV; }
    if (x.t === "NULL") return NULLV;
    throw rerr("$ operator is invalid for atomic vectors", null);
  }
  function recycleTo(v, n) {
    if (v.v.length === n) return v;
    if (v.v.length === 0) throw rerr("replacement has length zero", null);
    var out = [];
    for (var i = 0; i < n; i++) out.push(v.v[i % v.v.length]);
    return vec(v.t, out, isFactor(v) ? { levels: v.a.levels, class: v.a.class } : null);
  }
  function dfSetCol(df, name, value) {
    var names = df.a.names.slice(), cols = df.v.slice();
    var p = typeof name === "number" ? name : names.indexOf(name);
    if (value.t === "NULL") {
      if (p >= 0) { names.splice(p, 1); cols.splice(p, 1); }
      return makeDF(cols, names, df.a.rownames);
    }
    var nr = dfNrow(df);
    if (cols.length === 0 && !df.a.rownames) nr = value.v.length;
    if (value.v.length !== nr) {
      if (value.v.length === 0 || nr % value.v.length !== 0) throw rerr("replacement has " + value.v.length + " rows, data has " + nr, null);
      value = recycleTo(value, nr);
    }
    value = stripNames(value);
    if (p >= 0) cols[p] = value; else { names.push(name); cols.push(value); }
    return makeDF(cols, names, df.a.rownames);
  }
  function dollarSet(x, name, value) {
    if (isDF(x)) return dfSetCol(x, name, value);
    if (x.t === "NULL") x = rlist([], []);
    if (isAtomic(x)) {
      if (x.v.length === 0) x = rlist([], []);
      else throw rerr("$ operator is invalid for atomic vectors", null);
    }
    if (x.t === "env") { x.vars[name] = value; return x; }
    var nm = (namesOf(x) || x.v.map(function () { return ""; })).slice();
    var v = x.v.slice();
    var p = nm.indexOf(name);
    if (value.t === "NULL") { if (p >= 0) { v.splice(p, 1); nm.splice(p, 1); } }
    else if (p >= 0) v[p] = value; else { v.push(value); nm.push(name); }
    var a = copyA(x.a); a.names = nm;
    return vec("list", v, cleanA(a));
  }
  function setFactorValues(f, value) {
    var lv = f.a.levels;
    var labs = isFactor(value) ? factorLabels(value) : coerceArr(value, "character");
    var warned = false;
    var codes = labs.map(function (s) {
      if (s === null) return null;
      var k = lv.indexOf(s);
      if (k < 0) { warned = true; return null; }
      return k + 1;
    });
    if (warned) rwarn("invalid factor level, NA generated");
    return int(codes);
  }
  function indexSet(x, args, value) {
    var sp = splitIndexArgs(args);
    if (isDF(x)) {
      if (sp.pos.length === 2) return dfAssign(x, sp.pos[0], sp.pos[1], value);
      if (sp.pos.length === 1) {
        var ci = sp.pos[0];
        if (ci.t === "character") { var out = x; ci.v.forEach(function (nm) { out = dfSetCol(out, nm, value); }); return out; }
        var cols = dfColIndex(x, ci), o2 = x;
        cols.forEach(function (c) { o2 = dfSetCol(o2, x.a.names[c], value); });
        return o2;
      }
    }
    if (sp.pos.length > 1) throw rerr("incorrect number of subscripts on matrix", null);
    var idx = sp.pos.length ? sp.pos[0] : MISSING;
    return vecAssign(x, idx, value);
  }
  function vecAssign(x, idx, value) {
    if (x.t === "NULL") x = vec(value.t === "NULL" ? "logical" : (isFactor(value) ? "character" : value.t), []);
    var n = x.v.length;
    var nm = namesOf(x);
    var r = resolveIndex(idx, n, nm, true);
    var pos = r.pos;
    if (value.t === "NULL") {
      if (x.t !== "list") { if (!pos.length) return x; throw rerr("replacement has length zero", null); }
      var del = {};
      pos.forEach(function (p) { del[p] = true; });
      var keep = [];
      for (var i = 0; i < n; i++) if (!del[i]) keep.push(i);
      return subsetByPos(x, keep);
    }
    if (!pos.length) return x;
    if (value.v.length === 0) throw rerr("replacement has length zero", null);
    var t, vals, nv, a = copyA(x.a);
    if (isFactor(x)) {
      t = "integer"; vals = setFactorValues(x, value).v; nv = x.v.slice();
    } else {
      var vt = isFactor(value) ? "character" : value.t;
      t = x.t === "list" ? "list" : higherType(x.t, vt);
      nv = coerceArr(x, t).slice();
      vals = coerceArr(isFactor(value) ? asType(value, "character") : value, t);
      if (x.t === "list" && value.t !== "list") vals = value.v.map(function (e) { return vec(value.t, [e]); });
    }
    var names = nm ? nm.slice() : null;
    var hasNew = Object.keys(r.newNames).length > 0;
    if (hasNew && !names) names = x.v.map(function () { return ""; });
    for (var k = 0; k < pos.length; k++) {
      var p = pos[k];
      if (p < 0) continue;
      while (nv.length <= p) { nv.push(naOf(t)); if (names) names.push(""); }
      nv[p] = vals[k % vals.length];
      if (names && r.newNames[p] !== undefined) names[p] = r.newNames[p];
    }
    if (names) while (names.length < nv.length) names.push("");
    a.names = names || undefined;
    return vec(t, nv, cleanA(a));
  }
  function dfAssign(df, i, j, value) {
    var names = df.a.names, out = df;
    var nr = dfNrow(df);
    var colNames;
    if (j === MISSING) colNames = names.slice();
    else if (j.t === "character") colNames = j.v.slice();
    else colNames = dfColIndex(df, j).map(function (c) { return names[c]; });
    var rowIdx = i;
    if (i !== MISSING && i.t === "character") rowIdx = int(i.v.map(function (s) { return dfRowNames(df).indexOf(s) + 1; }));
    colNames.forEach(function (cn, k) {
      var p = out.a.names.indexOf(cn);
      var col = p >= 0 ? out.v[p] : vec(value.t === "list" ? "logical" : (isFactor(value) ? "character" : value.t), seqArr(nr).map(function () { return null; }));
      var part = value;
      if (isDF(value) || value.t === "list") part = value.v[k % value.v.length];
      var newCol = vecAssign(col, rowIdx, part);
      out = dfSetCol(out, cn, newCol);
    });
    return out;
  }
  function index2Set(x, args, value) {
    var sp = splitIndexArgs(args);
    if (isDF(x)) {
      if (sp.pos.length === 2) return dfAssign(x, sp.pos[0], sp.pos[1], value);
      var j = sp.pos[0];
      if (j.t === "character") return dfSetCol(x, j.v[0], value);
      var c = asIntS(j) - 1;
      return c < x.v.length ? dfSetCol(x, x.a.names[c], value) : dfSetCol(x, "V" + (c + 1), value);
    }
    var idx = sp.pos[0];
    if (x.t === "list" || (x.t === "NULL" && (value.t === "list" || value.v.length !== 1))) {
      if (x.t === "NULL") x = rlist([], null);
      if (idx.t === "character") return dollarSet(x, idx.v[0], value);
      var p = asIntS(idx) - 1;
      var v = x.v.slice();
      var nm = namesOf(x) ? namesOf(x).slice() : null;
      if (value.t === "NULL") { if (p < v.length) { v.splice(p, 1); if (nm) nm.splice(p, 1); } }
      else { while (v.length <= p) { v.push(NULLV); if (nm) nm.push(""); } v[p] = value; }
      var a = copyA(x.a); a.names = nm || undefined;
      return vec("list", v, cleanA(a));
    }
    if (value.v.length !== 1) throw rerr("more elements supplied than there are to replace", null);
    return vecAssign(x, idx, value);
  }
`;

export const R_ENGINE_SOURCE = R_CORE_SOURCE + R_LIB_SOURCE;

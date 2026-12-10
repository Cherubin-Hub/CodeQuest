/**
 * Builtin library for the zero-network R interpreter (see rEngine.ts).
 * This text is appended inside __cq_r_engine, after the core, and closes that function.
 * Do not use backticks or dollar-brace inside R_LIB_SOURCE.
 */
export const R_LIB_SOURCE = String.raw`
  // ---------------------------------------------------------------- builtin helpers
  function def(name, formals, impl, flags) {
    var b = { t: "builtin", name: name, formals: formals, impl: impl, a: null };
    if (flags) for (var k in flags) b[k] = flags[k];
    baseEnv.vars[name] = b;
    return b;
  }
  function defSpecial(name, impl) { return def(name, null, impl, { special: true }); }
  function argList(m) { return m["..."] || []; }
  function given(v) { return v !== undefined && v !== MISSING; }
  function nas(n) { var r = []; for (var i = 0; i < n; i++) r.push(null); return r; }
  function collate(a, b) {
    if (a === b) return 0;
    var la = a.toLowerCase(), lb = b.toLowerCase();
    if (la < lb) return -1;
    if (la > lb) return 1;
    return a > b ? -1 : 1;
  }
  function cmpVals(a, b, t) {
    if (t === "character") return collate(a, b);
    return a < b ? -1 : (a > b ? 1 : 0);
  }
  function attrsFrom(x, y, n) {
    var src = x.v.length === n && x.a ? x : (y && y.v.length === n && y.a ? y : null);
    if (!src) return null;
    var a = copyA(src.a);
    if (isFactor(src)) { delete a.levels; delete a.class; }
    if (isDF(src)) return null;
    if (!a.names && y && y !== src && namesOf(y) && y.v.length === n) a.names = namesOf(y);
    return cleanA(a);
  }

  // ---------------------------------------------------------------- operators
  function arith(op, x, y) {
    if (isFactor(x) || isFactor(y)) {
      rwarn("‘" + op + "’ not meaningful for factors");
      return lgl(nas(Math.max(x.v.length, y.v.length)));
    }
    if (!isNumLike(x) || !isNumLike(y)) throw rerr("non-numeric argument to binary operator");
    var nx = x.v.length, ny = y.v.length;
    var isInt = x.t !== "double" && y.t !== "double" && (op === "+" || op === "-" || op === "*" || op === "%%" || op === "%/%");
    if (!nx || !ny) return vec(isInt ? "integer" : "double", []);
    var n = Math.max(nx, ny);
    if (n % nx || n % ny) rwarn("longer object length is not a multiple of shorter object length");
    var xa = x.t === "double" ? x.v : coerceArr(x, "double");
    var ya = y.t === "double" ? y.v : coerceArr(y, "double");
    var out = new Array(n);
    for (var i = 0; i < n; i++) {
      var a = xa[i % nx], b = ya[i % ny], r;
      if (a === null || b === null) {
        out[i] = (op === "^" && (b === 0 || a === 1)) ? 1 : null;
        continue;
      }
      switch (op) {
        case "+": r = a + b; break;
        case "-": r = a - b; break;
        case "*": r = a * b; break;
        case "/": r = a / b; break;
        case "^": r = Math.pow(a, b); break;
        case "%%":
          if (b === 0) r = isInt ? null : NaN;
          else { r = a % b; if (r !== 0 && ((r < 0) !== (b < 0))) r += b; }
          break;
        case "%/%":
          if (b === 0) r = isInt ? null : a / b;
          else r = Math.floor(a / b);
          break;
      }
      out[i] = r;
    }
    return vec(isInt ? "integer" : "double", out, attrsFrom(x, y, n));
  }
  ["+", "-", "*", "/", "^", "%%", "%/%"].forEach(function (op) {
    def(op, ["e1", "e2"], function (m) {
      var x = m.e1, y = m.e2;
      if (y === undefined) {
        if (!isNumLike(x)) throw rerr("invalid argument to unary operator");
        if (op === "-") {
          var t = x.t === "double" ? "double" : "integer";
          return vec(t, coerceArr(x, t).map(function (v) { return v === null ? null : -v; }), x.a);
        }
        if (op === "+") return x.t === "logical" ? vec("integer", coerceArr(x, "integer"), x.a) : x;
        throw rerr("invalid unary operator");
      }
      return arith(op, x, y);
    });
  });
  function compareOp(op, x, y) {
    var ordF = hasClass(x, "ordered") ? x : (hasClass(y, "ordered") ? y : null);
    var xa, ya, t;
    if (ordF && (op === "<" || op === ">" || op === "<=" || op === ">=")) {
      var lv = ordF.a.levels;
      var codes = function (z) { return isFactor(z) ? z.v : coerceArr(z, "character").map(function (s) { var k = lv.indexOf(s); return k < 0 ? null : k + 1; }); };
      xa = codes(x); ya = codes(y); t = "integer";
    } else {
      if (isFactor(x)) x = keepNames(x, asType(x, "character"));
      if (isFactor(y)) y = keepNames(y, asType(y, "character"));
      if (x.t === "NULL" || y.t === "NULL") return lgl([]);
      if (!isAtomic(x) || !isAtomic(y)) throw rerr("comparison (" + op + ") is possible only for atomic and list types");
      t = x.t === "character" || y.t === "character" ? "character" : "double";
      xa = coerceArr(x, t); ya = coerceArr(y, t);
    }
    var nx = xa.length, ny = ya.length;
    if (!nx || !ny) return lgl([]);
    var n = Math.max(nx, ny), out = new Array(n);
    for (var i = 0; i < n; i++) {
      var a = xa[i % nx], b = ya[i % ny];
      if (a === null || b === null || (t !== "character" && (isNaN(a) || isNaN(b)))) { out[i] = null; continue; }
      var c = cmpVals(a, b, t);
      switch (op) {
        case "==": out[i] = t === "character" ? a === b : c === 0; break;
        case "!=": out[i] = t === "character" ? a !== b : c !== 0; break;
        case "<": out[i] = c < 0; break;
        case ">": out[i] = c > 0; break;
        case "<=": out[i] = c <= 0; break;
        case ">=": out[i] = c >= 0; break;
      }
    }
    var a2 = attrsFrom(x, y, n);
    if (a2) { delete a2.class; delete a2.dimnamesName; a2 = cleanA(a2); }
    return lgl(out, a2);
  }
  ["==", "!=", "<", ">", "<=", ">="].forEach(function (op) {
    def(op, ["e1", "e2"], function (m) { return compareOp(op, m.e1, m.e2); });
  });
  function logicOp(op, x, y) {
    if (x.t === "character" || y.t === "character") throw rerr("operations are possible only for numeric, logical or complex types");
    var xa = coerceArr(x, "logical"), ya = coerceArr(y, "logical");
    var nx = xa.length, ny = ya.length;
    if (!nx || !ny) return lgl([]);
    var n = Math.max(nx, ny), out = new Array(n);
    for (var i = 0; i < n; i++) {
      var a = xa[i % nx], b = ya[i % ny];
      if (op === "&") out[i] = (a === false || b === false) ? false : (a === null || b === null ? null : true);
      else out[i] = (a === true || b === true) ? true : (a === null || b === null ? null : false);
    }
    return lgl(out, attrsFrom(x, y, n));
  }
  def("&", ["e1", "e2"], function (m) { return logicOp("&", m.e1, m.e2); });
  def("|", ["e1", "e2"], function (m) { return logicOp("|", m.e1, m.e2); });
  def("!", ["x"], function (m) {
    var x = m.x;
    if (x.t === "character") throw rerr("invalid argument type");
    return lgl(coerceArr(x, "logical").map(function (b) { return b === null ? null : !b; }), x.a && namesOf(x) ? { names: namesOf(x) } : null);
  });
  function scalarLgl(v, op) {
    if (v.t === "character" || !isAtomic(v)) throw rerr("invalid 'x' type in 'x " + op + " y'");
    if (v.v.length !== 1) throw rerr(v.v.length === 0 ? "invalid 'x' type in 'x " + op + " y'" : "'length = " + v.v.length + "' in coercion to 'logical(1)'");
    return coerceArr(v, "logical")[0];
  }
  defSpecial("&&", function (args, env) {
    var a = scalarLgl(evalNode(args[0].value, env), "&&");
    if (a === false) { visible = true; return L(false); }
    var b = scalarLgl(evalNode(args[1].value, env), "&&");
    visible = true;
    if (b === false) return L(false);
    return L(a === null || b === null ? null : true);
  });
  defSpecial("||", function (args, env) {
    var a = scalarLgl(evalNode(args[0].value, env), "||");
    if (a === true) { visible = true; return L(true); }
    var b = scalarLgl(evalNode(args[1].value, env), "||");
    visible = true;
    if (b === true) return L(true);
    return L(a === null || b === null ? null : false);
  });
  def("xor", ["x", "y"], function (m) {
    var a = coerceArr(m.x, "logical"), b = coerceArr(m.y, "logical");
    var n = Math.max(a.length, b.length), out = [];
    for (var i = 0; i < n; i++) { var p = a[i % a.length], q = b[i % b.length]; out.push(p === null || q === null ? null : p !== q); }
    return lgl(out);
  });
  def("isTRUE", ["x"], function (m) { var x = m.x; return L(x.t === "logical" && x.v.length === 1 && x.v[0] === true); });
  def("isFALSE", ["x"], function (m) { var x = m.x; return L(x.t === "logical" && x.v.length === 1 && x.v[0] === false); });
  function colon(a, b) {
    var from = asNum(a), to = asNum(b);
    if (from === null || to === null || from === undefined || to === undefined || isNaN(from) || isNaN(to)) throw rerr("NA/NaN argument");
    var useInt = from === Math.floor(from) && Math.abs(from) < 2e9 && Math.abs(to) < 2e9;
    var n = Math.floor(Math.abs(to - from) + 1e-10) + 1, out = [];
    for (var i = 0; i < n; i++) out.push(from + (from <= to ? i : -i));
    return useInt ? int(out) : dbl(out);
  }
  def(":", ["from", "to"], function (m) {
    if (isFactor(m.from)) throw rerr("factor : not supported");
    return colon(m.from, m.to);
  });
  def("%in%", ["x", "table"], function (m) {
    var t = isFactor(m.table) ? factorLabels(m.table) : strArr(m.table);
    var xs = isFactor(m.x) ? factorLabels(m.x) : strArr(m.x);
    var set = new Set(t.map(function (s) { return s === null ? "\u0000NA" : s; }));
    return lgl(xs.map(function (s) { return set.has(s === null ? "\u0000NA" : s); }));
  });
  def("match", ["x", "table", "nomatch"], function (m) {
    var t = isFactor(m.table) ? factorLabels(m.table) : strArr(m.table);
    var xs = isFactor(m.x) ? factorLabels(m.x) : strArr(m.x);
    var nomatch = given(m.nomatch) ? asNum(m.nomatch) : null;
    return int(xs.map(function (s) { var k = t.indexOf(s); return k < 0 ? nomatch : k + 1; }));
  });
  def("[", null, function (args) { return indexGet(args[0].value, args.slice(1)); });
  def("[[", null, function (args) { return index2Get(args[0].value, args.slice(1)); });
  def("$", null, function (args) { return dollarGet(args[0].value, asStr(args[1].value)); });

  // ---------------------------------------------------------------- language / control
  defSpecial("quote", function (args) { visible = true; return { t: "lang", node: args[0].value, a: null }; });
  defSpecial("return", function (args, env) {
    var v = args.length && args[0].value ? evalNode(args[0].value, env) : NULLV;
    var vis = args.length && args[0].value ? visible : true;
    var target = null;
    for (var i = callStack.length - 1; i >= 0; i--) if (callStack[i].closure) { target = callStack[i].env; break; }
    if (!target) throw rerr("no function to return from, jumping to top level", null);
    var envOk = false;
    for (var e = env; e; e = e.parent) if (e === target) envOk = true;
    throw { __rReturn: true, value: v, vis: vis, env: envOk ? target : env };
  });
  def("invisible", ["x"], function (m) { return given(m.x) ? m.x : NULLV; }, { inv: true });
  defSpecial("missing", function (args, env) {
    var name = args[0].value.name;
    visible = true;
    return L(name in env.vars && env.vars[name] === MISSING);
  });
  defSpecial("switch", function (args, env) {
    var sel = evalNode(args[0].value, env);
    var rest = args.slice(1);
    if (!isAtomic(sel) || sel.v.length !== 1) throw rerr("EXPR must be a length 1 vector");
    if (sel.t === "character") {
      var s = sel.v[0];
      for (var i = 0; i < rest.length; i++) {
        if (rest[i].name === s) {
          for (var j = i; j < rest.length; j++) if (rest[j].value) return evalNode(rest[j].value, env);
          visible = false; return NULLV;
        }
      }
      for (i = 0; i < rest.length; i++) if (!rest[i].name && rest[i].value) return evalNode(rest[i].value, env);
      visible = false;
      return NULLV;
    }
    var k = asIntS(sel);
    if (k >= 1 && k <= rest.length && rest[k - 1].value) return evalNode(rest[k - 1].value, env);
    visible = false;
    return NULLV;
  });
  defSpecial("local", function (args, env) { return evalNode(args[0].value, newEnv(env)); });
  def("eval", ["expr", "envir"], function (m, env) {
    var e = given(m.envir) ? m.envir : env;
    if (e.t === "list") { var ne = newEnv(env); (namesOf(e) || []).forEach(function (k, i) { if (k) ne.vars[k] = e.v[i]; }); e = ne; }
    if (m.expr.t === "lang") return evalNode(m.expr.node, e);
    return m.expr;
  }, { vis: "keep" });
  def("deparse", ["expr"], function (m) { return S(m.expr.t === "lang" ? deparse(m.expr.node) : deparseValue(m.expr)); });
  def("environment", ["fun"], function (m, env) { return given(m.fun) && m.fun.t === "closure" ? m.fun.env : env; });
  def("new.env", [], function () { return newEnv(globalEnv); });
  def("globalenv", [], function () { return globalEnv; });
  def("exists", ["x", "envir"], function (m, env) {
    var name = asStr(m.x);
    for (var e = given(m.envir) ? m.envir : env; e; e = e.parent) if (name in e.vars) return L(true);
    return L(false);
  });
  def("get", ["x", "envir"], function (m, env) { return getVar(asStr(m.x), given(m.envir) ? m.envir : env); });
  def("assign", ["x", "value", "envir"], function (m, env) {
    (given(m.envir) ? m.envir : env).vars[asStr(m.x)] = m.value;
    return m.value;
  }, { inv: true });
  def("do.call", ["what", "args", "quote", "envir"], function (m, env) {
    var f = matchFun(m.what, env);
    var a = given(m.args) ? m.args : rlist([]);
    var nm = namesOf(a);
    var lst = a.t === "list" ? a.v : coerceArr(a, "list");
    return applyFn(f, lst.map(function (v, i) { return { name: nm && nm[i] ? nm[i] : null, value: v }; }), env, { type: "call", fn: { type: "id", name: m.what.t === "character" ? m.what.v[0] : "FUN" }, args: [] });
  }, { vis: "keep" });
  def("match.fun", ["FUN"], function (m, env) { return matchFun(m.FUN, env); });
  def("Recall", ["..."], function (m) {
    for (var i = callStack.length - 1; i >= 0; i--) if (callStack[i].closure) return callFn(callStack[i].fn, argList(m));
    throw rerr("Recall called from outside a closure");
  });
  def("identity", ["x"], function (m) { return m.x; });
  def("Negate", ["f"], function (m, env) {
    var f = matchFun(m.f, env);
    return def("negated", ["..."], function (mm) { var r = callFn(f, argList(mm)); return lgl(coerceArr(r, "logical").map(function (b) { return b === null ? null : !b; })); });
  });
  defSpecial("library", function (args) {
    var a = args[0] && args[0].value;
    var name = a ? (a.type === "id" ? a.name : (a.type === "const" ? asStr(a.value) : "")) : "";
    if (["stats", "utils", "methods", "base", "graphics", "grDevices", "datasets", "tools"].indexOf(name) < 0) {
      throw rerr("there is no package called ‘" + name + "’", null);
    }
    visible = false;
    return NULLV;
  });
  baseEnv.vars.require = baseEnv.vars.library;
  def("options", ["..."], function () { return rlist([]); }, { inv: true });
  def("set.seed", ["seed"], function () { return NULLV; }, { inv: true });
  def("Sys.time", [], function () { return dbl([Date.now() / 1000], { class: ["POSIXct", "POSIXt"] }); });

  // ---------------------------------------------------------------- conditions
  function pasteArgs(items) {
    return items.map(function (it) { var v = it.value; return isFactor(v) ? factorLabels(v).join("") : strArr(v).map(function (s) { return s === null ? "NA" : s; }).join(""); }).join("");
  }
  def("stop", ["...", "call."], function (m) {
    var items = argList(m);
    var useCall = asBool(m["call."], true);
    if (items.length === 1 && inherits(items[0].value, "condition")) throw condThrow(items[0].value);
    throw condThrow(makeCond(pasteArgs(items), useCall ? closureCall() : null, ["simpleError", "error", "condition"]));
  });
  def("warning", ["...", "call."], function (m) {
    var items = argList(m);
    var useCall = asBool(m["call."], true);
    if (items.length === 1 && inherits(items[0].value, "condition")) {
      if (!signalSoft(items[0].value)) pendingWarnings.push(condMsg(items[0].value));
      return S(condMsg(items[0].value));
    }
    var msg = pasteArgs(items);
    rwarn(msg, useCall ? closureCall() : null);
    return S(msg);
  }, { inv: true });
  def("message", ["...", "appendLF"], function (m) {
    var msg = pasteArgs(argList(m)) + (asBool(m.appendLF, true) ? "\n" : "");
    var cond = makeCond(msg, closureCall(), ["simpleMessage", "message", "condition"]);
    if (!signalSoft(cond)) write(msg);
    return NULLV;
  }, { inv: true });
  def("signalCondition", ["cond"], function (m) { signalSoft(m.cond); return NULLV; });
  def("simpleError", ["message", "call"], function (m) { return makeCond(asStr(m.message), null, ["simpleError", "error", "condition"]); });
  def("simpleWarning", ["message", "call"], function (m) { return makeCond(asStr(m.message), null, ["simpleWarning", "warning", "condition"]); });
  def("simpleCondition", ["message", "call"], function (m) { return makeCond(asStr(m.message), null, ["simpleCondition", "condition"]); });
  def("errorCondition", ["message", "...", "class", "call"], function (m) {
    var cls = given(m["class"]) ? strArr(m["class"]) : [];
    return makeCond(asStr(m.message), null, cls.concat(["error", "condition"]));
  });
  def("warningCondition", ["message", "...", "class", "call"], function (m) {
    var cls = given(m["class"]) ? strArr(m["class"]) : [];
    return makeCond(asStr(m.message), null, cls.concat(["warning", "condition"]));
  });
  def("conditionMessage", ["c"], function (m) { return S(condMsg(m.c)); });
  def("conditionCall", ["c"], function (m) { var c = condCall(m.c); return c ? { t: "lang", node: c, a: null } : NULLV; });
  function jsErrToCond(e) {
    if (e && e.__rCond) return e.__rCond;
    return makeCond(e && e.message ? e.message : String(e), null, ["simpleError", "error", "condition"]);
  }
  function isControl(e) { return e === BREAK || e === NEXT || (e && (e.__rReturn || e.__rFatal)); }
  defSpecial("tryCatch", function (args, env) {
    var expr = null, handlers = [], fin = null;
    args.forEach(function (a) {
      if (a.name === "finally") fin = a.value;
      else if (a.name === "expr" || (!a.name && !expr)) expr = a.value;
      else if (a.name) handlers.push({ cls: a.name, node: a.value });
    });
    var entry = { classes: handlers.map(function (h) { return h.cls; }) };
    handlerStack.push(entry);
    var removed = false;
    function remove() { if (removed) return; removed = true; var k = handlerStack.indexOf(entry); if (k >= 0) handlerStack.splice(k, 1); }
    try {
      return expr ? evalNode(expr, env) : NULLV;
    } catch (e) {
      remove();
      if (isControl(e)) throw e;
      var cond = jsErrToCond(e);
      var cls = rclass(cond);
      for (var i = 0; i < handlers.length; i++) {
        if (cls.indexOf(handlers[i].cls) >= 0) {
          var hf = evalNode(handlers[i].node, env);
          return applyFn(matchFun(hf, env), [{ name: null, value: cond }], env, { type: "call", fn: { type: "id", name: "value[[3L]]" }, args: [{ name: null, value: { type: "id", name: "cond" } }] });
        }
      }
      throw e;
    } finally {
      remove();
      if (fin) { var sv = visible; evalNode(fin, env); visible = sv; }
    }
  });
  defSpecial("withCallingHandlers", function (args, env) {
    var expr = null;
    args.forEach(function (a) { if (!a.name && !expr) expr = a.value; else if (a.name === "expr") expr = a.value; });
    return expr ? evalNode(expr, env) : NULLV;
  });
  defSpecial("try", function (args, env) {
    var expr = null, silent = false;
    args.forEach(function (a) {
      if (a.name === "silent") silent = asBool(evalNode(a.value, env), false);
      else if (!expr) expr = a.value;
    });
    try {
      return evalNode(expr, env);
    } catch (e) {
      if (isControl(e)) throw e;
      var cond = jsErrToCond(e);
      var call = condCall(cond);
      var txt = (call ? "Error in " + deparse(call) + " : " : "Error : ") + condMsg(cond) + "\n";
      if (!silent) write(txt);
      visible = false;
      return chr([txt], { class: ["try-error"], condition: cond });
    }
  });
  function suppress(cls) {
    return function (args, env) {
      var entry = { muffle: cls };
      handlerStack.push(entry);
      try { return evalNode(args[0].value, env); }
      finally { var k = handlerStack.indexOf(entry); if (k >= 0) handlerStack.splice(k, 1); }
    };
  }
  defSpecial("suppressWarnings", suppress("warning"));
  defSpecial("suppressMessages", suppress("message"));
  defSpecial("suppressPackageStartupMessages", suppress("message"));
  def("stopifnot", ["..."], function (m) {
    argList(m).forEach(function (it) {
      var v = it.value;
      var ok = isAtomic(v) && v.t === "logical" && v.v.every(function (b) { return b === true; });
      if (!ok) {
        var msg = it.name ? it.name : (it.node ? deparse(it.node) : "argument") + (v.v.length > 1 ? " are not all TRUE" : " is not TRUE");
        throw condThrow(makeCond(msg, closureCall(), ["simpleError", "error", "condition"]));
      }
    });
    return NULLV;
  }, { inv: true });

  // ---------------------------------------------------------------- output
  function catItems(items) {
    var out = [];
    items.forEach(function (it) {
      var v = it.value;
      if (v.t === "NULL") return;
      if (v.t === "list") {
        v.v.forEach(function (e) {
          if (!isAtomic(e) || e.v.length !== 1) throw rerr("argument 1 (type 'list') cannot be handled by 'cat'");
          out = out.concat(catItems([{ value: e }]));
        });
        return;
      }
      if (isFn(v)) throw rerr("argument 1 (type 'closure') cannot be handled by 'cat'");
      if (v.t === "double") v.v.forEach(function (x) { out.push(formatReal([x], 7)[0]); });
      else if (v.t === "character") v.v.forEach(function (s) { out.push(s === null ? "NA" : s); });
      else out = out.concat(formatElems(v, {}));
    });
    return out;
  }
  def("cat", ["...", "sep", "fill", "file", "append"], function (m) {
    var sep = given(m.sep) ? strArr(m.sep) : [" "];
    var parts = catItems(argList(m));
    var s = "";
    for (var i = 0; i < parts.length; i++) {
      s += parts[i];
      if (i < parts.length - 1) s += sep[i % sep.length];
    }
    if (given(m.fill) && asBool(m.fill, false) && !/\n$/.test(s)) s += "\n";
    write(s);
    return NULLV;
  }, { inv: true });
  def("print", ["x", "digits", "quote", "..."], function (m) {
    var x = m.x;
    if (hasClass(x, "noquote")) { var a = copyA(x.a); a.class = (a.class || []).filter(function (c) { return c !== "noquote"; }); printOut(vec(x.t, x.v, cleanA(a)), { quote: false }); return x; }
    printOut(x, { digits: given(m.digits) ? asNum(m.digits) : undefined, quote: given(m.quote) ? asBool(m.quote, true) : undefined });
    return x;
  }, { inv: true });
  def("noquote", ["obj"], function (m) { var a = copyA(m.obj.a); a.class = ["noquote"]; return vec(m.obj.t, m.obj.v, cleanA(a)); });
  def("writeLines", ["text", "con", "sep"], function (m) {
    var sep = given(m.sep) ? asStr(m.sep) : "\n";
    write(strArr(m.text).map(function (s) { return s === null ? "NA" : s; }).join(sep) + sep);
    return NULLV;
  }, { inv: true });
  def("toString", ["x", "sep"], function (m) {
    var x = m.x;
    var parts = isFactor(x) ? factorLabels(x) : (x.t === "list" ? x.v.map(function (e) { return strArr(e).join(", "); }) : strArr(x));
    return S(parts.map(function (s) { return s === null ? "NA" : s; }).join(given(m.sep) ? asStr(m.sep) : ", "));
  });

  // ---------------------------------------------------------------- construction
  function combine(items) {
    var vals = items.filter(function (it) { return it.value.t !== "NULL"; });
    if (!vals.length) return NULLV;
    if (vals.every(function (it) { return isFactor(it.value); })) {
      var lv = [];
      vals.forEach(function (it) { it.value.a.levels.forEach(function (l) { if (lv.indexOf(l) < 0) lv.push(l); }); });
      var codes = [];
      vals.forEach(function (it) { factorLabels(it.value).forEach(function (s) { codes.push(s === null ? null : lv.indexOf(s) + 1); }); });
      return int(codes, { levels: lv, class: ["factor"] });
    }
    var t = "logical";
    vals.forEach(function (it) {
      var v = it.value;
      var vt = isFactor(v) ? "character" : (isVec(v) ? v.t : "list");
      t = higherType(t, vt);
    });
    var out = [], names = [], anyNames = false;
    vals.forEach(function (it) {
      var v = it.value;
      var arr = t === "list" ? (v.t === "list" ? v.v : (isVec(v) ? coerceArr(v, "list") : [v])) : coerceArr(isFactor(v) ? asType(v, "character") : v, t);
      var inner = isVec(v) ? namesOf(v) : null;
      var outer = it.name;
      for (var k = 0; k < arr.length; k++) {
        out.push(arr[k]);
        var nm;
        if (outer) nm = inner && inner[k] ? outer + "." + inner[k] : (arr.length === 1 ? outer : outer + (k + 1));
        else nm = inner && inner[k] ? inner[k] : "";
        if (nm) anyNames = true;
        names.push(nm);
      }
    });
    return vec(t, out, anyNames ? { names: names } : null);
  }
  def("c", ["..."], function (m) { return combine(argList(m)); });
  def("list", ["..."], function (m) {
    var items = argList(m);
    var anyN = items.some(function (it) { return it.name; });
    return rlist(items.map(function (it) { return it.value; }), anyN ? items.map(function (it) { return it.name || ""; }) : null);
  });
  function unlistLeaves(x, prefix, out) {
    var nm = namesOf(x);
    x.v.forEach(function (e, i) {
      var own = nm && nm[i] ? nm[i] : "";
      var full = prefix && own ? prefix + "." + own : (prefix || own);
      if (e.t === "list") {
        if (prefix && !own && e.v.length) { unlistLeaves(e, prefix + (i + 1), out); return; }
        unlistLeaves(e, full, out);
      } else if (e.t !== "NULL") {
        var name = full;
        if (prefix && !own && !namesOf(e)) name = x.v.length > 1 ? prefix + (i + 1) : prefix;
        out.push({ name: name || null, value: e });
      }
    });
  }
  def("unlist", ["x", "recursive", "use.names"], function (m) {
    var x = m.x;
    if (x.t !== "list") return x;
    var leaves = [];
    unlistLeaves(x, "", leaves);
    var r = combine(leaves);
    if (given(m["use.names"]) && !asBool(m["use.names"], true) && r.a) r = setA(r, "names", undefined);
    return r;
  });
  function makeTyped(t) { return function (m) { var n = given(m.length) ? asIntS(m.length) : 0; var z = { logical: false, integer: 0, double: 0, character: "" }[t]; var r = []; for (var i = 0; i < n; i++) r.push(z); return vec(t, r); }; }
  def("numeric", ["length"], makeTyped("double"));
  def("double", ["length"], makeTyped("double"));
  def("integer", ["length"], makeTyped("integer"));
  def("character", ["length"], makeTyped("character"));
  def("logical", ["length"], makeTyped("logical"));
  def("vector", ["mode", "length"], function (m) {
    var mode = given(m.mode) ? asStr(m.mode) : "logical";
    var n = given(m.length) ? asIntS(m.length) : 0;
    if (mode === "list") { var r = []; for (var i = 0; i < n; i++) r.push(NULLV); return rlist(r); }
    return makeTyped(mode === "numeric" ? "double" : mode)({ length: I(n) });
  });
  def("seq_len", ["length.out"], function (m) { var n = asIntS(m["length.out"]); var r = []; for (var i = 1; i <= n; i++) r.push(i); return int(r); });
  def("seq_along", ["along.with"], function (m) { var n = len(m["along.with"]); var r = []; for (var i = 1; i <= n; i++) r.push(i); return int(r); });
  def("seq", ["from", "to", "by", "length.out", "along.with"], function (m) {
    var hasFrom = given(m.from), hasTo = given(m.to), hasBy = given(m.by), hasLen = given(m["length.out"]);
    if (given(m["along.with"])) return baseEnv.vars.seq_along.impl({ "along.with": m["along.with"] });
    if (hasFrom && !hasTo && !hasBy && !hasLen) {
      if (m.from.v.length > 1) return baseEnv.vars.seq_along.impl({ "along.with": m.from });
      return colon(I(1), m.from);
    }
    var from = hasFrom ? asNum(m.from) : 1;
    var allInt = (!hasFrom || m.from.t === "integer") && (!hasBy || m.by.t === "integer");
    if (!hasBy && !hasLen) return colon(D(from), m.to);
    var out = [], i, n;
    if (hasLen) {
      n = Math.ceil(asNum(m["length.out"]));
      if (hasBy && !hasTo) { var by0 = asNum(m.by); for (i = 0; i < n; i++) out.push(from + i * by0); return allInt ? int(out) : dbl(out); }
      var to0 = hasTo ? asNum(m.to) : from + n - 1;
      if (!hasFrom && hasTo && hasBy) from = to0 - (n - 1) * asNum(m.by);
      var step = n > 1 ? (to0 - from) / (n - 1) : 0;
      for (i = 0; i < n; i++) out.push(i === n - 1 && n > 1 ? to0 : from + i * step);
      var isWhole = out.every(function (v) { return v === Math.floor(v); });
      return isWhole && (!hasFrom || m.from.t !== "double" || true) && step === Math.floor(step) && hasFrom && m.from.t === "integer" ? int(out) : dbl(out);
    }
    var to = asNum(m.to), by = asNum(m.by);
    if (by === 0) throw rerr("invalid '(to - from)/by' in seq(.)");
    if ((to - from) / by < 0) throw rerr("wrong sign in 'by' argument");
    n = Math.floor((to - from) / by + 1e-10);
    for (i = 0; i <= n; i++) out.push(from + i * by);
    return allInt && m.to.t !== "double" ? int(out) : dbl(out);
  });
  def("rep", ["x", "times", "each", "length.out"], function (m) {
    var x = m.x;
    var each = given(m.each) ? asIntS(m.each) : 1;
    var idx = [], i, j;
    for (i = 0; i < x.v.length; i++) for (j = 0; j < each; j++) idx.push(i);
    if (given(m.times)) {
      var times = numArr(m.times);
      if (times.length === idx.length && times.length > 1) {
        var r2 = [];
        idx.forEach(function (p, k) { for (var q = 0; q < times[k]; q++) r2.push(p); });
        idx = r2;
      } else {
        var t0 = times[0], r3 = [];
        for (i = 0; i < t0; i++) r3 = r3.concat(idx);
        idx = r3;
      }
    }
    if (given(m["length.out"]) && asNum(m["length.out"]) !== null) {
      var lo = asIntS(m["length.out"]), r4 = [];
      for (i = 0; i < lo; i++) r4.push(idx[i % idx.length]);
      idx = r4;
    }
    return subsetByPos(x, idx);
  });
  def("rep_len", ["x", "length.out"], function (m) { return baseEnv.vars.rep.impl({ x: m.x, "length.out": m["length.out"] }); });
  def("rev", ["x"], function (m) { var x = m.x; var p = []; for (var i = x.v.length - 1; i >= 0; i--) p.push(i); return subsetByPos(x, p); });
  def("append", ["x", "values", "after"], function (m) {
    var x = m.x, n = len(x);
    var after = given(m.after) ? asIntS(m.after) : n;
    if (after >= n) return combine([{ value: x }, { value: m.values }]);
    return combine([{ value: subsetByPos(x, seqArr(after)) }, { value: m.values }, { value: subsetByPos(x, seqArr(n - after).map(function (k) { return k + after; })) }]);
  });

  // ---------------------------------------------------------------- attributes & types
  def("length", ["x"], function (m) { var x = m.x; return I(x.t === "env" ? Object.keys(x.vars).length : len(x)); });
  def("names", ["x"], function (m) {
    var x = m.x;
    if (x.t === "env") return chr(Object.keys(x.vars).sort());
    var nm = namesOf(x);
    return nm ? chr(nm.slice()) : NULLV;
  });
  def("names<-", ["x", "value"], function (m) {
    var x = m.x, v = m.value;
    if (v.t === "NULL") return setA(x, "names", undefined);
    var s = strArr(v);
    var n = isDF(x) ? x.v.length : x.v.length;
    var out = [];
    for (var i = 0; i < n; i++) out.push(i < s.length ? s[i] : null);
    return setA(x, "names", out);
  });
  def("setNames", ["object", "nm"], function (m) {
    var nm = given(m.nm) ? m.nm : NULLV;
    return baseEnv.vars["names<-"].impl({ x: m.object, value: nm });
  });
  def("unname", ["obj"], function (m) { return setA(m.obj, "names", undefined); });
  def("class", ["x"], function (m) { return chr(rclass(m.x).slice()); });
  def("oldClass", ["x"], function (m) { var c = classAttr(m.x); return c ? chr(c.slice()) : NULLV; });
  def("class<-", ["x", "value"], function (m) { return setA(m.x, "class", m.value.t === "NULL" ? undefined : strArr(m.value)); });
  def("unclass", ["x"], function (m) { return setA(m.x, "class", undefined); });
  def("inherits", ["x", "what", "which"], function (m) {
    var cl = rclass(m.x), w = strArr(m.what);
    return L(w.some(function (c) { return cl.indexOf(c) >= 0; }));
  });
  def("typeof", ["x"], function (m) {
    var x = m.x;
    var map = { closure: "closure", builtin: "builtin", lang: "language", formula: "language", env: "environment" };
    return S(map[x.t] || x.t);
  });
  def("mode", ["x"], function (m) {
    var t = m.x.t;
    return S(t === "integer" || t === "double" ? "numeric" : (t === "closure" || t === "builtin" ? "function" : (t === "lang" ? "call" : t)));
  });
  def("attr", ["x", "which"], function (m) {
    var w = asStr(m.which), x = m.x;
    if (w === "names") { var nm = namesOf(x); return nm ? chr(nm) : NULLV; }
    if (w === "class") { var c = classAttr(x); return c ? chr(c) : NULLV; }
    if (w === "levels") { var l = x.a && x.a.levels; return l ? chr(l) : NULLV; }
    var v = x.a && x.a["attr:" + w];
    return v || NULLV;
  });
  function setAttrNamed(x, w, value) {
    if (w === "names") return baseEnv.vars["names<-"].impl({ x: x, value: value });
    if (w === "class") return setA(x, "class", value.t === "NULL" ? undefined : strArr(value));
    if (w === "levels") return setA(x, "levels", value.t === "NULL" ? undefined : strArr(value));
    return setA(x, "attr:" + w, value.t === "NULL" ? undefined : value);
  }
  def("attr<-", ["x", "which", "value"], function (m) { return setAttrNamed(m.x, asStr(m.which), m.value); });
  def("structure", [".Data", "..."], function (m) {
    var x = m[".Data"];
    argList(m).forEach(function (it) { x = setAttrNamed(x, it.name, it.value); });
    return x;
  });
  def("attributes", ["x"], function (m) {
    var a = m.x.a || {}, keys = [], vals = [];
    if (a.names) { keys.push("names"); vals.push(chr(a.names)); }
    if (a.levels) { keys.push("levels"); vals.push(chr(a.levels)); }
    if (a.class) { keys.push("class"); vals.push(chr(a.class)); }
    if (isDF(m.x)) { keys.push("row.names"); vals.push(a.rownames ? chr(a.rownames) : int(seqArr(dfNrow(m.x)).map(function (i) { return i + 1; }))); }
    Object.keys(a).forEach(function (k) { if (k.indexOf("attr:") === 0) { keys.push(k.slice(5)); vals.push(a[k]); } });
    return keys.length ? rlist(vals, keys) : NULLV;
  });
  function isT(fn) { return function (m) { return L(fn(m.x)); }; }
  def("is.numeric", ["x"], isT(function (x) { return (x.t === "double" || x.t === "integer") && !isFactor(x); }));
  def("is.double", ["x"], isT(function (x) { return x.t === "double"; }));
  def("is.integer", ["x"], isT(function (x) { return x.t === "integer" && !isFactor(x); }));
  def("is.character", ["x"], isT(function (x) { return x.t === "character"; }));
  def("is.logical", ["x"], isT(function (x) { return x.t === "logical"; }));
  def("is.function", ["x"], isT(function (x) { return isFn(x); }));
  def("is.null", ["x"], isT(function (x) { return x.t === "NULL"; }));
  def("is.list", ["x"], isT(function (x) { return x.t === "list"; }));
  def("is.atomic", ["x"], isT(function (x) { return isAtomic(x); }));
  def("is.vector", ["x", "mode"], function (m) {
    var x = m.x;
    if (!isVec(x)) return L(false);
    var a = x.a ? Object.keys(x.a).filter(function (k) { return k !== "names"; }) : [];
    return L(a.length === 0);
  });
  def("is.data.frame", ["x"], isT(isDF));
  def("is.factor", ["x"], isT(isFactor));
  def("is.environment", ["x"], isT(function (x) { return x.t === "env"; }));
  def("is.element", ["el", "table"], function (m) { return baseEnv.vars["%in%"].impl({ x: m.el, table: m.table }); });
  def("is.na", ["x"], function (m) {
    var x = m.x;
    if (isDF(x)) throw rerr("is.na() on a data frame is not supported in this runner; use is.na(df$column)");
    if (x.t === "list") return lgl(x.v.map(function (e) { return isAtomic(e) && e.v.length === 1 && (e.v[0] === null || (e.t === "double" && isNaN(e.v[0]))); }), namesOf(x) ? { names: namesOf(x) } : null);
    if (!isAtomic(x)) return lgl([]);
    return lgl(x.v.map(function (v) { return v === null || (x.t === "double" && isNaN(v)); }), namesOf(x) ? { names: namesOf(x) } : null);
  });
  def("anyNA", ["x"], function (m) { return L(m.x.v.some(function (v) { return v === null || (m.x.t === "double" && isNaN(v)); })); });
  def("is.nan", ["x"], function (m) { return lgl(m.x.v.map(function (v) { return m.x.t === "double" && v !== null && isNaN(v); })); });
  def("is.finite", ["x"], function (m) { return lgl(m.x.v.map(function (v) { return isNumLike(m.x) && v !== null && isFinite(v); })); });
  def("is.infinite", ["x"], function (m) { return lgl(m.x.v.map(function (v) { return m.x.t === "double" && v !== null && !isNaN(v) && !isFinite(v); })); });
  function asConv(t) {
    return function (m) {
      var x = m.x;
      if (x.t === "NULL") return vec(t, []);
      if (isFactor(x) && t !== "character") return vec(t, coerceArr(int(x.v), t));
      return vec(t, coerceArr(x, t));
    };
  }
  def("as.numeric", ["x"], asConv("double"));
  def("as.double", ["x"], asConv("double"));
  def("as.integer", ["x"], asConv("integer"));
  def("as.character", ["x"], function (m) {
    var x = m.x;
    if (x.t === "lang") return S(deparse(x.node));
    if (x.t === "list") return chr(x.v.map(function (e) { return isAtomic(e) && e.v.length === 1 ? coerceArr(e, "character")[0] : deparseValue(e); }));
    return asConv("character")(m);
  });
  def("as.logical", ["x"], asConv("logical"));
  def("as.vector", ["x", "mode"], function (m) {
    var mode = given(m.mode) ? asStr(m.mode) : "any";
    var x = m.x;
    if (mode === "list") return baseEnv.vars["as.list"].impl({ x: x });
    if (mode === "any") {
      if (isFactor(x)) return asType(x, "character");
      if (x.t === "list") { var keep = namesOf(x); return vec("list", x.v, keep ? { names: keep } : null); }
      return isTable(x) ? vec(x.t, x.v) : vec(x.t, x.v, namesOf(x) ? { names: namesOf(x) } : null);
    }
    return vec(mode === "numeric" ? "double" : mode, coerceArr(x, mode === "numeric" ? "double" : mode));
  });
  def("as.list", ["x"], function (m) {
    var x = m.x;
    if (x.t === "list") return vec("list", x.v, namesOf(x) ? { names: namesOf(x) } : null);
    if (x.t === "env") { var ks = Object.keys(x.vars); return rlist(ks.map(function (k) { return force(x, k); }), ks); }
    var nm = namesOf(x);
    var items = x.v.map(function (v, i) { return isFactor(x) ? subsetByPos(stripNames(x), [i]) : vec(x.t, [v]); });
    return rlist(items, nm ? nm.slice() : null);
  });

  // ---------------------------------------------------------------- math
  function mathFn(name, f, keepInt) {
    def(name, ["x"], function (m) {
      var x = m.x;
      if (!isNumLike(x) || isFactor(x)) throw rerr("non-numeric argument to mathematical function");
      var warned = false;
      var t = keepInt && x.t !== "double" ? "integer" : "double";
      var out = coerceArr(x, "double").map(function (v) {
        if (v === null) return null;
        var r = f(v);
        if (isNaN(r) && !isNaN(v)) warned = true;
        return r;
      });
      if (warned) rwarn("NaNs produced");
      return vec(t, out, attrsFrom(x, null, x.v.length));
    });
  }
  mathFn("abs", Math.abs, true);
  mathFn("sqrt", Math.sqrt);
  mathFn("exp", Math.exp);
  mathFn("log10", Math.log10);
  mathFn("log2", Math.log2);
  mathFn("log1p", Math.log1p);
  mathFn("expm1", Math.expm1);
  mathFn("sin", Math.sin); mathFn("cos", Math.cos); mathFn("tan", Math.tan);
  mathFn("asin", Math.asin); mathFn("acos", Math.acos); mathFn("atan", Math.atan);
  mathFn("floor", Math.floor);
  mathFn("ceiling", Math.ceil);
  mathFn("trunc", Math.trunc);
  function gammaFn(x) {
    if (x === Math.floor(x) && x > 0 && x < 171) { var r = 1; for (var i = 2; i < x; i++) r *= i; return r; }
    var g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61503916999185, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gammaFn(1 - x));
    x -= 1;
    var a = c[0], t = x + g + 0.5;
    for (var k = 1; k < g + 2; k++) a += c[k] / (x + k);
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  }
  mathFn("gamma", gammaFn);
  mathFn("factorial", function (v) { return v < 0 ? NaN : gammaFn(v + 1); });
  def("choose", ["n", "k"], function (m) {
    var n = asNum(m.n);
    return dbl(numArr(m.k).map(function (k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }));
  });
  def("log", ["x", "base"], function (m) {
    var x = m.x;
    if (!isNumLike(x)) throw rerr("non-numeric argument to mathematical function");
    var b = given(m.base) ? asNum(m.base) : Math.E;
    var warned = false;
    var out = coerceArr(x, "double").map(function (v) {
      if (v === null) return null;
      var r = Math.log(v) / (b === Math.E ? 1 : Math.log(b));
      if (isNaN(r) && !isNaN(v)) warned = true;
      return r;
    });
    if (warned) rwarn("NaNs produced");
    return dbl(out, attrsFrom(x, null, x.v.length));
  });
  function roundOne(x, d) {
    if (x === null || !isFinite(x)) return x;
    if (d < 0) {
      var p0 = Math.pow(10, -d), y0 = x / p0, r0 = Math.round(y0);
      if (Math.abs(y0 % 1) === 0.5) r0 = 2 * Math.round(y0 / 2);
      return r0 * p0;
    }
    var p = Math.pow(10, d), y = x * p;
    if (Math.abs(y % 1) === 0.5 && Math.abs(y) < 1e15) return (2 * Math.round(y / 2)) / p;
    if (d === 0) return Math.round(x);
    if (Math.abs(x) >= 1e21) return x;
    return Number(x.toFixed(Math.min(d, 100)));
  }
  def("round", ["x", "digits"], function (m) {
    var x = m.x, d = given(m.digits) ? asIntS(m.digits) : 0;
    if (isDF(x)) return makeDF(x.v.map(function (c) { return isNumLike(c) && !isFactor(c) ? baseEnv.vars.round.impl({ x: c, digits: I(d) }) : c; }), x.a.names, x.a.rownames);
    if (!isNumLike(x) || isFactor(x)) throw rerr("non-numeric argument to mathematical function");
    if (x.t !== "double") return x;
    return dbl(x.v.map(function (v) { return roundOne(v, d); }), x.a);
  });
  def("signif", ["x", "digits"], function (m) {
    var d = given(m.digits) ? asIntS(m.digits) : 6;
    if (m.x.t !== "double") return m.x;
    return dbl(m.x.v.map(function (v) { return v === null || !isFinite(v) ? v : Number(v.toPrecision(Math.max(1, d))); }), m.x.a);
  });

  // ---------------------------------------------------------------- summaries
  function collectNums(items, naRm, fname) {
    var vals = [], t = "logical";
    items.forEach(function (it) {
      var v = it.value;
      if (v.t === "NULL") return;
      if (v.t === "character" || isFactor(v) || v.t === "list") throw rerr("invalid 'type' (" + (isFactor(v) ? "factor" : v.t) + ") of argument");
      t = higherType(t, v.t);
      coerceArr(v, "double").forEach(function (x) { vals.push(x); });
    });
    var hasNA = false;
    if (naRm) vals = vals.filter(function (x) { return x !== null && !isNaN(x); });
    else hasNA = vals.some(function (x) { return x === null; });
    return { vals: vals, t: t, hasNA: hasNA };
  }
  def("sum", ["...", "na.rm"], function (m) {
    var c = collectNums(argList(m), asBool(m["na.rm"], false));
    var it = c.t !== "double";
    if (c.hasNA) return vec(it ? "integer" : "double", [null]);
    var s = 0; c.vals.forEach(function (x) { s += x; });
    return it ? I(s) : D(s);
  });
  def("prod", ["...", "na.rm"], function (m) {
    var c = collectNums(argList(m), asBool(m["na.rm"], false));
    if (c.hasNA) return D(null);
    var s = 1; c.vals.forEach(function (x) { s *= x; });
    return D(s);
  });
  function minmax(isMax) {
    return function (m) {
      var items = argList(m), naRm = asBool(m["na.rm"], false);
      var anyChar = items.some(function (it) { return it.value.t === "character" || isFactor(it.value); });
      if (anyChar) {
        var ss = [];
        items.forEach(function (it) { (isFactor(it.value) ? factorLabels(it.value) : strArr(it.value)).forEach(function (s) { ss.push(s); }); });
        if (naRm) ss = ss.filter(function (s) { return s !== null; });
        else if (ss.some(function (s) { return s === null; })) return S(null);
        if (!ss.length) throw rerr("no non-missing arguments to " + (isMax ? "max" : "min") + "; returning " + (isMax ? "-Inf" : "Inf"));
        var best = ss[0];
        ss.forEach(function (s) { var c = collate(s, best); if (isMax ? c > 0 : c < 0) best = s; });
        return S(best);
      }
      var c = collectNums(items, naRm);
      var it = c.t !== "double";
      if (c.hasNA) return vec(it ? "integer" : "double", [null]);
      if (!c.vals.length) { rwarn("no non-missing arguments to " + (isMax ? "max" : "min") + "; returning " + (isMax ? "-Inf" : "Inf")); return D(isMax ? -Infinity : Infinity); }
      var r = c.vals[0];
      c.vals.forEach(function (x) { if (isNaN(x)) r = NaN; else if (isMax ? x > r : x < r) r = x; });
      return it ? I(r) : D(r);
    };
  }
  def("max", ["...", "na.rm"], minmax(true));
  def("min", ["...", "na.rm"], minmax(false));
  def("range", ["...", "na.rm"], function (m) {
    var a = minmax(false)(m), b = minmax(true)(m);
    return vec(a.t, [a.v[0], b.v[0]]);
  });
  function pm(isMax) {
    return function (m) {
      var items = argList(m), naRm = asBool(m["na.rm"], false);
      var n = Math.max.apply(null, items.map(function (it) { return it.value.v.length; }));
      var t = items.every(function (it) { return it.value.t !== "double"; }) ? "integer" : "double";
      var out = [];
      for (var i = 0; i < n; i++) {
        var r;
        items.forEach(function (it) {
          var v = coerceArr(it.value, "double")[i % it.value.v.length];
          if (v === null) { if (!naRm) r = null; return; }
          if (r === undefined || (r !== null && (isMax ? v > r : v < r))) r = v;
        });
        out.push(r === undefined ? null : r);
      }
      return vec(t, out, namesOf(items[0].value) ? { names: namesOf(items[0].value) } : null);
    };
  }
  def("pmax", ["...", "na.rm"], pm(true));
  def("pmin", ["...", "na.rm"], pm(false));
  function numVals(x, naRm, fname) {
    if (isFactor(x) || !(isNumLike(x))) return null;
    var v = coerceArr(x, "double");
    if (naRm) v = v.filter(function (z) { return z !== null && !isNaN(z); });
    return v;
  }
  def("mean", ["x", "...", "na.rm"], function (m) {
    var x = m.x;
    var v = numVals(x, asBool(m["na.rm"], false));
    if (v === null) { rwarn("argument is not numeric or logical: returning NA"); return D(null); }
    if (v.some(function (z) { return z === null; })) return D(null);
    if (!v.length) return D(NaN);
    var s = 0; v.forEach(function (z) { s += z; });
    var mu = s / v.length;
    var t = 0; v.forEach(function (z) { t += z - mu; });
    return D(mu + t / v.length);
  });
  def("median", ["x", "na.rm"], function (m) {
    var x = m.x;
    var v = numVals(x, asBool(m["na.rm"], false));
    if (v === null) throw rerr("need numeric data");
    if (v.some(function (z) { return z === null; })) return vec(x.t === "integer" ? "integer" : "double", [null]);
    if (!v.length) return vec(x.t === "integer" ? "integer" : "double", [null]);
    v = v.slice().sort(function (a, b) { return a - b; });
    var n = v.length, h = Math.floor(n / 2);
    if (n % 2) return x.t === "integer" ? I(v[h]) : D(v[h]);
    return D((v[h - 1] + v[h]) / 2);
  });
  function variance(v) {
    var n = v.length;
    if (n < 2) return null;
    var s = 0; v.forEach(function (z) { s += z; });
    var mu = s / n, ss = 0;
    v.forEach(function (z) { ss += (z - mu) * (z - mu); });
    return ss / (n - 1);
  }
  def("var", ["x", "y", "na.rm"], function (m) {
    var v = numVals(m.x, asBool(m["na.rm"], false));
    if (v === null) throw rerr("is.atomic(x) is not TRUE");
    if (v.some(function (z) { return z === null; })) return D(null);
    return D(variance(v));
  });
  def("sd", ["x", "na.rm"], function (m) {
    var v = numVals(m.x, asBool(m["na.rm"], false));
    if (v === null) throw rerr("is.atomic(x) is not TRUE");
    if (v.some(function (z) { return z === null; })) return D(null);
    var r = variance(v);
    return D(r === null ? null : Math.sqrt(r));
  });
  def("cor", ["x", "y"], function (m) {
    var a = numArr(m.x), b = numArr(m.y);
    if (a.length !== b.length) throw rerr("incompatible dimensions");
    var n = a.length, ma = 0, mb = 0, i;
    for (i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
    ma /= n; mb /= n;
    var sab = 0, saa = 0, sbb = 0;
    for (i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) * (a[i] - ma); sbb += (b[i] - mb) * (b[i] - mb); }
    return D(sab / Math.sqrt(saa * sbb));
  });
  def("quantile", ["x", "probs", "na.rm", "names"], function (m) {
    var v = numVals(m.x, asBool(m["na.rm"], false)).slice().sort(function (a, b) { return a - b; });
    var probs = given(m.probs) ? numArr(m.probs) : [0, 0.25, 0.5, 0.75, 1];
    var n = v.length;
    var out = probs.map(function (p) {
      var h = (n - 1) * p, lo = Math.floor(h + 4 * 2.220446e-16), hi = Math.min(lo + 1, n - 1);
      var r = v[lo] + (h - lo) * (v[hi] - v[lo]);
      return r;
    });
    var useN = given(m.names) ? asBool(m.names, true) : true;
    return dbl(out, useN ? { names: probs.map(function (p) { return formatReal([100 * p], 7)[0] + "%"; }) } : null);
  });
  function cumFn(name, f, init) {
    def(name, ["x"], function (m) {
      var x = m.x, acc = init, na = false;
      var it = x.t !== "double" && name !== "cumprod";
      var out = coerceArr(x, "double").map(function (v) {
        if (na || v === null) { na = true; return null; }
        acc = acc === undefined ? v : f(acc, v);
        return acc;
      });
      return vec(it ? "integer" : "double", out, namesOf(x) ? { names: namesOf(x) } : null);
    });
  }
  cumFn("cumsum", function (a, b) { return a + b; });
  cumFn("cumprod", function (a, b) { return a * b; });
  cumFn("cummax", function (a, b) { return Math.max(a, b); });
  cumFn("cummin", function (a, b) { return Math.min(a, b); });
  def("diff", ["x", "lag"], function (m) {
    var x = m.x, lag = given(m.lag) ? asIntS(m.lag) : 1;
    var v = coerceArr(x, "double"), out = [];
    for (var i = lag; i < v.length; i++) out.push(v[i] === null || v[i - lag] === null ? null : v[i] - v[i - lag]);
    return vec(x.t === "double" ? "double" : "integer", out);
  });
  def("scale", ["x"], function (m) {
    var v = numArr(m.x), mu = 0;
    v.forEach(function (z) { mu += z; }); mu /= v.length;
    var sd = Math.sqrt(variance(v));
    return dbl(v.map(function (z) { return (z - mu) / sd; }));
  });
  def("which", ["x"], function (m) {
    var x = m.x;
    if (x.t !== "logical") throw rerr("argument to 'which' is not logical");
    var out = [], nm = namesOf(x), names = [];
    x.v.forEach(function (b, i) { if (b === true) { out.push(i + 1); if (nm) names.push(nm[i]); } });
    return int(out, nm ? { names: names } : null);
  });
  function whichExt(isMax) {
    return function (m) {
      var x = m.x, v = coerceArr(x, "double"), best = -1;
      v.forEach(function (z, i) { if (z === null || isNaN(z)) return; if (best < 0 || (isMax ? z > v[best] : z < v[best])) best = i; });
      if (best < 0) return int([]);
      var nm = namesOf(x);
      return int([best + 1], nm ? { names: [nm[best]] } : null);
    };
  }
  def("which.max", ["x"], whichExt(true));
  def("which.min", ["x"], whichExt(false));
  def("any", ["...", "na.rm"], function (m) {
    var na = false, naRm = asBool(m["na.rm"], false);
    var hit = argList(m).some(function (it) { return coerceArr(it.value, "logical").some(function (b) { if (b === null) na = true; return b === true; }); });
    return L(hit ? true : (na && !naRm ? null : false));
  });
  def("all", ["...", "na.rm"], function (m) {
    var na = false, naRm = asBool(m["na.rm"], false);
    var fail = argList(m).some(function (it) { return coerceArr(it.value, "logical").some(function (b) { if (b === null) na = true; return b === false; }); });
    return L(fail ? false : (na && !naRm ? null : true));
  });
  def("ifelse", ["test", "yes", "no"], function (m) {
    var test = m.test, tv = coerceArr(test, "logical");
    var yes = isFactor(m.yes) ? asType(m.yes, "character") : m.yes;
    var no = isFactor(m.no) ? asType(m.no, "character") : m.no;
    var t = "logical";
    if (tv.some(function (b) { return b === true; })) t = higherType(t, yes.t);
    if (tv.some(function (b) { return b === false; })) t = higherType(t, no.t);
    var ya = coerceArr(yes, t), na = coerceArr(no, t);
    var out = tv.map(function (b, i) { return b === null ? null : (b ? ya[i % ya.length] : na[i % na.length]); });
    return vec(t, out, namesOf(test) ? { names: namesOf(test) } : null);
  });

  // ---------------------------------------------------------------- sorting & sets
  function sortKeyArr(x) {
    if (isFactor(x)) return { t: "integer", v: x.v };
    return { t: x.t === "character" ? "character" : "double", v: x.t === "character" ? x.v : coerceArr(x, "double") };
  }
  function orderIdx(keys, decreasing, naLast) {
    var n = keys.length ? keys[0].v.length : 0;
    var idx = seqArr(n);
    var dec = decreasing;
    idx.sort(function (i, j) {
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k], a = key.v[i], b = key.v[j];
        var d = Array.isArray(dec) ? dec[k % dec.length] : dec;
        var an = a === null || (key.t !== "character" && isNaN(a)), bn = b === null || (key.t !== "character" && isNaN(b));
        if (an || bn) { if (an && bn) continue; return an ? 1 : -1; }
        var c = cmpVals(a, b, key.t);
        if (c !== 0) return d ? -c : c;
      }
      return i - j;
    });
    if (naLast === false) {
      idx = idx.filter(function (i) { return !keys.some(function (key) { return key.v[i] === null; }); });
    }
    return idx;
  }
  def("sort", ["x", "decreasing", "na.last"], function (m) {
    var x = m.x;
    if (isDF(x)) throw rerr("cannot sort a data frame; use df[order(df$col), ]");
    var keys = [sortKeyArr(x)];
    var idx = orderIdx(keys, asBool(m.decreasing, false), false);
    if (!given(m["na.last"])) idx = idx.filter(function (i) { var v = keys[0].v[i]; return v !== null && !(keys[0].t !== "character" && isNaN(v)); });
    return subsetByPos(x, idx);
  });
  def("order", ["...", "decreasing", "na.last"], function (m) {
    var keys = argList(m).map(function (it) { return sortKeyArr(it.value); });
    var dec = given(m.decreasing) ? coerceArr(m.decreasing, "logical") : [false];
    var idx = orderIdx(keys, dec.length > 1 ? dec : dec[0], given(m["na.last"]) ? asBool(m["na.last"], true) : true);
    return int(idx.map(function (i) { return i + 1; }));
  });
  def("rank", ["x"], function (m) {
    var key = sortKeyArr(m.x), idx = orderIdx([key], false, true), r = new Array(idx.length);
    var i = 0;
    while (i < idx.length) {
      var j = i;
      while (j + 1 < idx.length && key.v[idx[j + 1]] === key.v[idx[i]]) j++;
      for (var k = i; k <= j; k++) r[idx[k]] = (i + j) / 2 + 1;
      i = j + 1;
    }
    return dbl(r, namesOf(m.x) ? { names: namesOf(m.x) } : null);
  });
  function keyOf(x, i) {
    if (x.t === "list") return deparseValue(x.v[i]);
    var v = x.v[i];
    return v === null ? "\u0000NA" : (typeof v) + ":" + String(v);
  }
  def("unique", ["x"], function (m) {
    var x = m.x;
    if (isDF(x)) throw rerr("unique() on a data frame is not supported in this runner");
    var seen = new Set(), idx = [];
    for (var i = 0; i < x.v.length; i++) { var k = keyOf(x, i); if (!seen.has(k)) { seen.add(k); idx.push(i); } }
    return stripNames(subsetByPos(x, idx));
  });
  def("duplicated", ["x"], function (m) {
    var x = m.x, seen = new Set();
    return lgl(x.v.map(function (v, i) { var k = keyOf(x, i); if (seen.has(k)) return true; seen.add(k); return false; }));
  });
  function setOp(kind) {
    return function (m) {
      var x = m.x, y = m.y;
      var t = higherType(isFactor(x) ? "character" : x.t, isFactor(y) ? "character" : y.t);
      if (t === "NULL") return NULLV;
      var xa = coerceArr(isFactor(x) ? asType(x, "character") : x, t), ya = coerceArr(isFactor(y) ? asType(y, "character") : y, t);
      var out = [], seen = new Set();
      var push = function (v) { var k = String(v); if (!seen.has(k)) { seen.add(k); out.push(v); } };
      var ys = new Set(ya.map(String));
      if (kind === "union") { xa.forEach(push); ya.forEach(push); }
      else if (kind === "intersect") xa.forEach(function (v) { if (ys.has(String(v))) push(v); });
      else xa.forEach(function (v) { if (!ys.has(String(v))) push(v); });
      return vec(t, out);
    };
  }
  def("union", ["x", "y"], setOp("union"));
  def("intersect", ["x", "y"], setOp("intersect"));
  def("setdiff", ["x", "y"], setOp("setdiff"));
  def("head", ["x", "n"], function (m) {
    var x = m.x, n = given(m.n) ? asIntS(m.n) : 6;
    var total = isDF(x) ? dfNrow(x) : len(x);
    var k = n >= 0 ? Math.min(n, total) : Math.max(0, total + n);
    if (isDF(x)) return dfIndex(x, int(seqArr(k).map(function (i) { return i + 1; })), MISSING, false);
    return subsetByPos(x, seqArr(k));
  });
  def("tail", ["x", "n"], function (m) {
    var x = m.x, n = given(m.n) ? asIntS(m.n) : 6;
    var total = isDF(x) ? dfNrow(x) : len(x);
    var k = n >= 0 ? Math.min(n, total) : Math.max(0, total + n);
    var pos = seqArr(k).map(function (i) { return total - k + i; });
    if (isDF(x)) return dfIndex(x, int(pos.map(function (i) { return i + 1; })), MISSING, false);
    return subsetByPos(x, pos);
  });

  // ---------------------------------------------------------------- strings
  function strMap(x, f) {
    if (isFactor(x)) x = asType(x, "character");
    var s = strArr(x);
    return chr(s.map(function (v) { return v === null ? null : f(v); }), namesOf(x) ? { names: namesOf(x) } : null);
  }
  def("nchar", ["x", "type"], function (m) {
    var x = m.x;
    if (isFactor(x)) throw rerr("'nchar()' requires a character vector");
    var s = x.t === "logical" ? x.v.map(function (b) { return b === null ? "NA" : (b ? "TRUE" : "FALSE"); }) : strArr(x);
    return int(s.map(function (v) { return v === null ? 2 : Array.from(v).length; }), namesOf(x) ? { names: namesOf(x) } : null);
  });
  def("toupper", ["x"], function (m) { return strMap(m.x, function (s) { return s.toUpperCase(); }); });
  def("tolower", ["x"], function (m) { return strMap(m.x, function (s) { return s.toLowerCase(); }); });
  def("casefold", ["x", "upper"], function (m) { var up = asBool(m.upper, false); return strMap(m.x, function (s) { return up ? s.toUpperCase() : s.toLowerCase(); }); });
  def("substr", ["x", "start", "stop"], function (m) {
    var st = numArr(m.start), sp = numArr(m.stop), i = 0;
    return strMap(m.x, function (s) {
      var a = st[i % st.length], b = sp[i % sp.length]; i++;
      return s.substring(Math.max(1, a) - 1, Math.max(0, b));
    });
  });
  def("substring", ["text", "first", "last"], function (m) {
    var s = strArr(isFactor(m.text) ? asType(m.text, "character") : m.text), f = numArr(m.first), l = given(m.last) ? numArr(m.last) : [1000000];
    var n = Math.max(s.length, f.length, l.length), out = [];
    for (var i = 0; i < n; i++) {
      var str = s[i % s.length];
      out.push(str === null ? null : str.substring(Math.max(1, f[i % f.length]) - 1, Math.max(0, l[i % l.length])));
    }
    return chr(out);
  });
  def("substr<-", ["x", "start", "stop", "value"], function (m) {
    var st = asIntS(m.start), sp = asIntS(m.stop), val = asStr(m.value);
    return strMap(m.x, function (s) {
      var end = Math.min(sp, s.length, st - 1 + val.length);
      return s.slice(0, st - 1) + val.slice(0, end - st + 1) + s.slice(end);
    });
  });
  def("trimws", ["x", "which", "whitespace"], function (m) {
    var w = given(m.which) ? asStr(m.which) : "both";
    return strMap(m.x, function (s) { return w === "left" ? s.replace(/^[\s]+/, "") : (w === "right" ? s.replace(/[\s]+$/, "") : s.trim()); });
  });
  def("startsWith", ["x", "prefix"], function (m) { var p = asStr(m.prefix); return lgl(strArr(m.x).map(function (s) { return s === null ? null : s.indexOf(p) === 0; })); });
  def("endsWith", ["x", "suffix"], function (m) { var p = asStr(m.suffix); return lgl(strArr(m.x).map(function (s) { return s === null ? null : s.length >= p.length && s.slice(s.length - p.length) === p; })); });
  def("strtoi", ["x", "base"], function (m) { var b = given(m.base) ? asIntS(m.base) : 10; return int(strArr(m.x).map(function (s) { var r = parseInt(s, b); return isNaN(r) ? null : r; })); });
  def("chartr", ["old", "new", "x"], function (m) {
    var o = asStr(m.old), nw = asStr(m["new"]);
    return strMap(m.x, function (s) { return s.split("").map(function (c) { var k = o.indexOf(c); return k >= 0 ? nw[k] : c; }).join(""); });
  });
  def("strrep", ["x", "times"], function (m) { var t = numArr(m.times), i = 0; return strMap(m.x, function (s) { return s.repeat(t[(i++) % t.length]); }); });
  def("sprintf", ["fmt", "..."], function (m) { return doSprintf(m.fmt, argList(m).map(function (it) { return it.value; })); });
  def("paste", ["...", "sep", "collapse"], function (m) { return doPaste(argList(m), given(m.sep) ? asStr(m.sep) : " ", m.collapse); });
  def("paste0", ["...", "collapse"], function (m) { return doPaste(argList(m), "", m.collapse); });
  function doPaste(items, sep, collapse) {
    var vecs = items.map(function (it) {
      var v = it.value;
      if (isFactor(v)) return factorLabels(v).map(function (s) { return s === null ? "NA" : s; });
      if (v.t === "list") return v.v.map(function (e) { return isAtomic(e) && e.v.length === 1 ? strArr(e)[0] : deparseValue(e); });
      if (v.t === "lang") return [deparse(v.node)];
      return strArr(v).map(function (s) { return s === null ? "NA" : s; });
    }).filter(function (a) { return a.length > 0; });
    var n = 0;
    vecs.forEach(function (a) { if (a.length > n) n = a.length; });
    var out = [];
    for (var i = 0; i < n; i++) out.push(vecs.map(function (a) { return a[i % a.length]; }).join(sep));
    if (given(collapse) && collapse.t !== "NULL") return S(out.join(asStr(collapse)));
    return chr(out);
  }
  function fmtSci(x, prec, upper) {
    var s = toSci(x, prec);
    return upper ? s.toUpperCase() : s;
  }
  function fmtG(x, prec, alt, upper) {
    if (prec === 0) prec = 1;
    if (x === 0) return alt ? (0).toFixed(prec - 1) : "0";
    var e = parseInt(Math.abs(x).toExponential(prec - 1).split("e")[1], 10);
    var s;
    if (e < -4 || e >= prec) {
      s = toSci(x, prec - 1);
      if (!alt) s = s.replace(/\.?0+e/, "e");
    } else {
      s = x.toFixed(Math.max(0, prec - 1 - e));
      if (!alt && s.indexOf(".") >= 0) s = s.replace(/\.?0+$/, "");
    }
    return upper ? s.toUpperCase() : s;
  }
  function padSpec(s, width, flags) {
    if (!width || s.length >= width) return s;
    if (flags.indexOf("-") >= 0) return padR(s, width);
    if (flags.indexOf("0") >= 0 && /^[+-]?[0-9.]/.test(s) && !/[a-zA-Z]{2}/.test(s)) {
      var sign = /^[+-]/.test(s) ? s[0] : "";
      var body = sign ? s.slice(1) : s;
      while (body.length + sign.length < width) body = "0" + body;
      return sign + body;
    }
    return padL(s, width);
  }
  function doSprintf(fmtV, vals) {
    var fmts = strArr(fmtV);
    var lens = [fmts.length].concat(vals.map(function (v) { return len(v); }));
    if (lens.some(function (l) { return l === 0; })) return chr([]);
    var n = Math.max.apply(null, lens);
    var out = [];
    var re = /%(\d+\$)?([-+ 0#]*)(\*|\d+)?(?:\.(\d+))?([sdifeEgGxXo%])/g;
    for (var i = 0; i < n; i++) {
      var fmt = fmts[i % fmts.length];
      var argi = 0;
      out.push(fmt.replace(re, function (all, posn, flags, width, prec, conv) {
        if (conv === "%") return "%";
        var vi = posn ? parseInt(posn, 10) - 1 : argi++;
        if (vi >= vals.length) throw rerr("too few arguments");
        var v = vals[vi];
        if (isFactor(v)) v = asType(v, "character");
        var w = width ? parseInt(width, 10) : 0;
        var p = prec !== undefined ? parseInt(prec, 10) : undefined;
        var raw = v.v[i % v.v.length];
        var s;
        if (conv === "s") {
          s = v.t === "character" ? (raw === null ? "NA" : raw) : (v.t === "double" ? (raw === null ? "NA" : formatReal([raw], 15)[0]) : coerceArr(vec(v.t, [raw]), "character")[0]);
          if (s === null) s = "NA";
          if (p !== undefined) s = s.slice(0, p);
          return padSpec(s, w, flags.replace("0", ""));
        }
        if (raw === null) return padSpec("NA", w, flags.replace("0", ""));
        if (v.t === "character") throw rerr("invalid format '" + all + "'; use format %s for character objects");
        var x = Number(raw === true ? 1 : raw === false ? 0 : raw);
        if (conv === "d" || conv === "i") {
          if (v.t === "double" && x !== Math.floor(x)) throw rerr("invalid format '" + all + "'; use format %f, %e, %g or %a for numeric objects");
          s = String(Math.abs(x));
          if (p !== undefined) while (s.length < p) s = "0" + s;
          s = (x < 0 ? "-" : (flags.indexOf("+") >= 0 ? "+" : (flags.indexOf(" ") >= 0 ? " " : ""))) + s;
          return padSpec(s, w, flags);
        }
        if (conv === "x" || conv === "X" || conv === "o") {
          s = Math.trunc(x).toString(conv === "o" ? 8 : 16);
          if (conv === "X") s = s.toUpperCase();
          return padSpec(s, w, flags);
        }
        if (!isFinite(x)) s = isNaN(x) ? "NaN" : (x > 0 ? "Inf" : "-Inf");
        else if (conv === "f") s = x.toFixed(p === undefined ? 6 : p);
        else if (conv === "e" || conv === "E") s = fmtSci(x, p === undefined ? 6 : p, conv === "E");
        else s = fmtG(x, p === undefined ? 6 : p, flags.indexOf("#") >= 0, conv === "G");
        if (x >= 0 && flags.indexOf("+") >= 0) s = "+" + s;
        else if (x >= 0 && flags.indexOf(" ") >= 0) s = " " + s;
        return padSpec(s, w, flags);
      }));
    }
    return chr(out);
  }
  def("format", ["x", "trim", "digits", "nsmall", "justify", "width", "big.mark", "scientific", "..."], function (m) {
    var x = m.x;
    var trim = asBool(m.trim, false);
    var width = given(m.width) ? asIntS(m.width) : 0;
    var bm = given(m["big.mark"]) ? asStr(m["big.mark"]) : "";
    var strs, right = true;
    if (x.t === "NULL") return chr([]);
    if (isDF(x)) return makeDF(x.v.map(function (c) { return baseEnv.vars.format.impl({ x: c, "...": [] }); }), x.a.names, x.a.rownames);
    if (x.t === "list") return chr(x.v.map(function (e) { return baseEnv.vars.format.impl({ x: e, "...": [] }).v.join(", "); }));
    if (isFactor(x)) { x = asType(x, "character"); }
    if (x.t === "double") {
      var sci = given(m.scientific) ? asBool(m.scientific, false) : null;
      var dg = given(m.digits) ? asIntS(m.digits) : 7, ns = given(m.nsmall) ? asIntS(m.nsmall) : 0;
      if (sci === false) {
        var fr = formatReal(x.v.map(function (v) { return v === null || !isFinite(v) ? v : Math.min(Math.abs(v), 1e15) * Math.sign(v); }), dg, ns);
        strs = x.v.map(function (v, i) {
          if (v === null || !isFinite(v)) return fr[i];
          var p = sciInfo(v, dg);
          var dec = Math.max(ns, Math.max(0, p.nsig - p.kp - 1));
          return v.toFixed(Math.min(dec, 20));
        });
      } else if (sci === true) {
        var mx = 1;
        x.v.forEach(function (v) { if (v !== null && isFinite(v)) mx = Math.max(mx, sciInfo(v, dg).nsig); });
        strs = x.v.map(function (v) { return v === null ? "NA" : toSci(v, mx - 1); });
      } else strs = formatReal(x.v, dg, ns);
      strs = strs.map(function (s) { return bigMark(s, bm); });
    } else if (x.t === "integer") strs = x.v.map(function (v) { return v === null ? "NA" : bigMark(String(v), bm); });
    else if (x.t === "logical") strs = formatElems(x, {});
    else { strs = x.v.map(function (s) { return s === null ? "NA" : s; }); right = false; }
    var just = given(m.justify) ? asStr(m.justify) : (right ? "right" : "left");
    var w = trim ? 0 : Math.max(width, maxLen(strs));
    if (x.t === "character" && width) w = Math.max(width, maxLen(strs));
    strs = strs.map(function (s) {
      if (just === "left") return padR(s, w);
      if (just === "centre") { var tot = w - s.length, l = Math.floor(tot / 2); return padR(padL(s, s.length + l), w); }
      return padL(s, w);
    });
    return chr(strs, namesOf(x) ? { names: namesOf(x) } : null);
  });
  def("formatC", ["x", "width", "digits", "format", "flag", "mode", "big.mark"], function (m) {
    var x = m.x;
    var width = given(m.width) ? asIntS(m.width) : 0;
    var digits = given(m.digits) ? asIntS(m.digits) : null;
    var flag = given(m.flag) ? asStr(m.flag) : "";
    var bm = given(m["big.mark"]) ? asStr(m["big.mark"]) : "";
    var fmt = given(m.format) ? asStr(m.format) : (x.t === "character" ? "s" : (x.t === "double" ? "g" : "d"));
    var vals = x.t === "character" ? x.v : coerceArr(x, "double");
    var out = vals.map(function (v) {
      var s;
      if (v === null) s = "NA";
      else if (fmt === "s") s = String(v);
      else if (fmt === "d") s = String(Math.round(v));
      else if (fmt === "f") s = v.toFixed(digits === null ? 6 : digits);
      else if (fmt === "e") s = toSci(v, digits === null ? 6 : digits);
      else if (fmt === "g" || fmt === "fg") s = fmtG(v, digits === null ? 6 : digits, flag.indexOf("#") >= 0, false);
      else s = String(v);
      if (bm && fmt !== "s") s = bigMark(s, bm);
      if (flag.indexOf("+") >= 0 && v !== null && v >= 0 && fmt !== "s") s = "+" + s;
      var w = Math.abs(width);
      if (width < 0 || flag.indexOf("-") >= 0) return padR(s, w);
      if (flag.indexOf("0") >= 0 && fmt !== "s") return padSpec(s, w, "0");
      return padL(s, w);
    });
    return chr(out, namesOf(x) ? { names: namesOf(x) } : null);
  });
  def("prettyNum", ["x", "big.mark"], function (m) {
    var bm = given(m["big.mark"]) ? asStr(m["big.mark"]) : "";
    return chr(strArr(m.x).map(function (s) { return s === null ? "NA" : bigMark(s, bm); }));
  });
  function rxSource(p, fixed) {
    if (fixed) return p.replace(/[.*+?^$(){}|[\]\\\/]/g, "\\$&");
    return p.replace(/\[:alpha:\]/g, "a-zA-Z").replace(/\[:digit:\]/g, "0-9").replace(/\[:alnum:\]/g, "a-zA-Z0-9")
      .replace(/\[:upper:\]/g, "A-Z").replace(/\[:lower:\]/g, "a-z").replace(/\[:space:\]/g, "\\s").replace(/\[:blank:\]/g, " \\t")
      .replace(/\[:punct:\]/g, "!-\\/:-@\\[-\\x60{-~").replace(/\[:xdigit:\]/g, "0-9A-Fa-f");
  }
  function makeRx(m, global) {
    var pat = asStr(m.pattern);
    var fixed = asBool(m.fixed, false);
    var flags = (global ? "g" : "") + (asBool(m["ignore.case"], false) ? "i" : "");
    try { return new RegExp(rxSource(pat, fixed), flags); }
    catch (e) { throw rerr("invalid regular expression '" + pat + "'"); }
  }
  function replParts(rep, fixed) {
    if (fixed) return [{ lit: rep }];
    var parts = [], lit = "";
    for (var i = 0; i < rep.length; i++) {
      var c = rep[i];
      if (c === "\\" && i + 1 < rep.length) {
        var d = rep[i + 1];
        if (/[0-9]/.test(d)) { if (lit) parts.push({ lit: lit }); lit = ""; parts.push({ g: parseInt(d, 10) }); }
        else if (d === "U" || d === "L" || d === "E") { if (lit) parts.push({ lit: lit }); lit = ""; parts.push({ cs: d }); }
        else lit += d;
        i++;
      } else lit += c;
    }
    if (lit) parts.push({ lit: lit });
    return parts;
  }
  function doSub(m, global) {
    var rx = makeRx(m, global);
    var parts = replParts(asStr(m.replacement), asBool(m.fixed, false));
    var perl = asBool(m.perl, false);
    return strMap(m.x, function (s) {
      return s.replace(rx, function () {
        var g = arguments, out = "", mode = "";
        parts.forEach(function (p) {
          var piece = "";
          if (p.cs) { mode = p.cs === "E" ? "" : (perl ? p.cs : ""); return; }
          if (p.lit !== undefined) piece = p.lit;
          else piece = g[p.g] === undefined ? "" : g[p.g];
          if (mode === "U") piece = piece.toUpperCase(); else if (mode === "L") piece = piece.toLowerCase();
          out += piece;
        });
        return out;
      });
    });
  }
  var RX_FORMALS = ["pattern", "replacement", "x", "ignore.case", "perl", "fixed"];
  def("sub", RX_FORMALS, function (m) { return doSub(m, false); });
  def("gsub", RX_FORMALS, function (m) { return doSub(m, true); });
  def("grepl", ["pattern", "x", "ignore.case", "perl", "fixed"], function (m) {
    var rx = makeRx(m, false);
    var x = isFactor(m.x) ? asType(m.x, "character") : m.x;
    return lgl(strArr(x).map(function (s) { return s === null ? false : rx.test(s); }));
  });
  def("grep", ["pattern", "x", "ignore.case", "perl", "value", "fixed"], function (m) {
    var rx = makeRx(m, false);
    var x = isFactor(m.x) ? asType(m.x, "character") : m.x;
    var s = strArr(x), idx = [];
    s.forEach(function (v, i) { if (v !== null && rx.test(v)) idx.push(i); });
    if (asBool(m.value, false)) return chr(idx.map(function (i) { return s[i]; }));
    return int(idx.map(function (i) { return i + 1; }));
  });
  def("regexpr", ["pattern", "text", "ignore.case", "perl", "fixed"], function (m) {
    var rx = makeRx(m, false), starts = [], lens = [];
    strArr(m.text).forEach(function (s) {
      var r = s === null ? null : rx.exec(s);
      if (r) { starts.push(r.index + 1); lens.push(r[0].length); } else { starts.push(-1); lens.push(-1); }
    });
    return int(starts, { "attr:match.length": int(lens) });
  });
  def("gregexpr", ["pattern", "text", "ignore.case", "perl", "fixed"], function (m) {
    var rx = makeRx(m, true);
    return rlist(strArr(m.text).map(function (s) {
      var starts = [], lens = [], r;
      rx.lastIndex = 0;
      while (s !== null && (r = rx.exec(s))) {
        starts.push(r.index + 1); lens.push(r[0].length);
        if (r[0].length === 0) rx.lastIndex++;
      }
      if (!starts.length) { starts.push(-1); lens.push(-1); }
      return int(starts, { "attr:match.length": int(lens) });
    }));
  });
  def("regmatches", ["x", "m"], function (m) {
    var s = strArr(m.x);
    var pick = function (str, mm) {
      var ml = mm.a["attr:match.length"].v, out = [];
      mm.v.forEach(function (st, k) { if (st > 0) out.push(str.substr(st - 1, ml[k])); });
      return out;
    };
    if (m.m.t === "list") return rlist(m.m.v.map(function (mm, i) { return chr(pick(s[i], mm)); }));
    var out = [];
    m.m.v.forEach(function (st, i) { if (st > 0) out.push(s[i].substr(st - 1, m.m.a["attr:match.length"].v[i])); });
    return chr(out);
  });
  def("strsplit", ["x", "split", "fixed", "perl"], function (m) {
    var x = m.x;
    if (x.t !== "character") throw rerr("non-character argument");
    var splitPat = asStr(m.split);
    var fixed = asBool(m.fixed, false);
    var rx = splitPat === "" ? null : new RegExp(rxSource(splitPat, fixed));
    return rlist(x.v.map(function (s) {
      if (s === null) return S(null);
      if (!rx) return chr(Array.from(s));
      var parts = [], rest = s;
      while (rest.length) {
        var r = rx.exec(rest);
        if (!r) { parts.push(rest); break; }
        if (r[0].length === 0) { parts.push(rest[0]); rest = rest.slice(1); continue; }
        parts.push(rest.slice(0, r.index));
        rest = rest.slice(r.index + r[0].length);
      }
      return chr(parts);
    }), namesOf(x));
  });
  def("rev.default", ["x"], function (m) { return baseEnv.vars.rev.impl(m); });
  def("utf8ToInt", ["x"], function (m) { return int(Array.from(asStr(m.x)).map(function (c) { return c.codePointAt(0); })); });
  def("intToUtf8", ["x", "multiple"], function (m) {
    var cs = numArr(m.x).map(function (c) { return String.fromCodePoint(c); });
    return asBool(m.multiple, false) ? chr(cs) : S(cs.join(""));
  });
  def("sprintf_vec", ["..."], function () { return NULLV; });

  // ---------------------------------------------------------------- factors
  function sortedUnique(x) {
    var keys = [sortKeyArr(x)];
    var idx = orderIdx(keys, false, false);
    var seen = new Set(), out = [];
    idx.forEach(function (i) { var v = keys[0].v[i]; if (v === null) return; var k = String(v); if (!seen.has(k)) { seen.add(k); out.push(i); } });
    return out;
  }
  function makeFactor(x, levels, labels, ordered, exclude) {
    if (isFactor(x)) x = asType(x, "character");
    var lv;
    if (levels) lv = levels;
    else {
      var idx = sortedUnique(x);
      lv = idx.map(function (i) { return coerceArr(vec(x.t, [x.v[i]]), "character")[0]; });
    }
    var xs = coerceArr(x, "character");
    var codes = xs.map(function (s) { if (s === null) return null; var k = lv.indexOf(s); return k < 0 ? null : k + 1; });
    var labs = lv;
    if (labels) {
      if (labels.length === lv.length) labs = labels;
      else if (labels.length === 1) labs = lv.map(function (z, i) { return labels[0] + (i + 1); });
      else throw rerr("invalid 'labels'; length " + labels.length + " should be 1 or " + lv.length);
    }
    var a = { levels: labs.slice(), class: ordered ? ["ordered", "factor"] : ["factor"] };
    if (namesOf(x)) a.names = namesOf(x);
    return int(codes, a);
  }
  def("factor", ["x", "levels", "labels", "exclude", "ordered"], function (m) {
    var x = given(m.x) ? m.x : chr([]);
    return makeFactor(x, given(m.levels) ? strArr(m.levels) : null, given(m.labels) ? strArr(m.labels) : null, asBool(m.ordered, false));
  });
  def("ordered", ["x", "levels", "labels"], function (m) {
    return makeFactor(m.x, given(m.levels) ? strArr(m.levels) : null, given(m.labels) ? strArr(m.labels) : null, true);
  });
  def("as.factor", ["x"], function (m) { return isFactor(m.x) ? m.x : makeFactor(m.x, null, null, false); });
  def("levels", ["x"], function (m) { var l = m.x.a && m.x.a.levels; return l ? chr(l.slice()) : NULLV; });
  def("levels<-", ["x", "value"], function (m) { return setA(m.x, "levels", strArr(m.value)); });
  def("nlevels", ["x"], function (m) { var l = m.x.a && m.x.a.levels; return I(l ? l.length : 0); });
  def("droplevels", ["x"], function (m) {
    var x = m.x;
    if (isDF(x)) return makeDF(x.v.map(function (c) { return isFactor(c) ? baseEnv.vars.droplevels.impl({ x: c }) : c; }), x.a.names, x.a.rownames);
    var used = x.a.levels.filter(function (l, i) { return x.v.indexOf(i + 1) >= 0; });
    return makeFactor(asType(x, "character"), used, null, hasClass(x, "ordered"));
  });
  def("is.ordered", ["x"], function (m) { return L(hasClass(m.x, "ordered")); });
  def("cut", ["x", "breaks", "labels", "include.lowest", "right", "ordered_result"], function (m) {
    var x = numArr(m.x), br = numArr(m.breaks).slice().sort(function (a, b) { return a - b; });
    var right = asBool(m.right, true), incl = asBool(m["include.lowest"], false);
    var nb = br.length - 1;
    var labs;
    if (given(m.labels) && m.labels.t !== "logical") labs = strArr(m.labels);
    else {
      var fb = br.map(function (b) { return formatReal([b], 3)[0]; });
      labs = [];
      for (var i = 0; i < nb; i++) {
        var lo = right ? "(" : "[", hi = right ? "]" : ")";
        if (incl && right && i === 0) lo = "[";
        if (incl && !right && i === nb - 1) hi = "]";
        labs.push(lo + fb[i] + "," + fb[i + 1] + hi);
      }
    }
    var codes = x.map(function (v) {
      if (v === null) return null;
      for (var k = 0; k < nb; k++) {
        var a = br[k], b = br[k + 1];
        var inside = right ? (v > a && v <= b) || (incl && k === 0 && v === a) : (v >= a && v < b) || (incl && k === nb - 1 && v === b);
        if (inside) return k + 1;
      }
      return null;
    });
    return int(codes, { levels: labs, class: asBool(m.ordered_result, false) ? ["ordered", "factor"] : ["factor"] });
  });
  def("table", ["...", "useNA", "dnn"], function (m, env, cn, raw) {
    var items = argList(m);
    if (items.length !== 1) throw rerr("only one-way tables are supported in this runner");
    var it = items[0], x = it.value;
    if (isDF(x)) { if (x.v.length !== 1) throw rerr("only one-way tables are supported in this runner"); it = { name: x.a.names[0], value: x.v[0] }; x = it.value; }
    var title = it.name ? it.name : (it.node && it.node.type === "id" ? it.node.name : "");
    var lv, codes;
    if (isFactor(x)) { lv = x.a.levels; codes = x.v; }
    else {
      var f = makeFactor(x, null, null, false);
      lv = f.a.levels; codes = f.v;
    }
    var counts = lv.map(function () { return 0; });
    codes.forEach(function (c) { if (c !== null) counts[c - 1]++; });
    return int(counts, { names: lv.slice(), class: ["table"], dimnamesName: title });
  });
  def("tabulate", ["bin", "nbins"], function (m) {
    var b = numArr(m.bin), n = given(m.nbins) ? asIntS(m.nbins) : Math.max.apply(null, b.concat([0]));
    var out = []; for (var i = 0; i < n; i++) out.push(0);
    b.forEach(function (v) { if (v >= 1 && v <= n) out[v - 1]++; });
    return int(out);
  });
  def("prop.table", ["x"], function (m) {
    var s = 0; m.x.v.forEach(function (v) { s += v; });
    return dbl(m.x.v.map(function (v) { return v / s; }), m.x.a);
  });
  baseEnv.vars.proportions = baseEnv.vars["prop.table"];

  // ---------------------------------------------------------------- apply family
  function iterItems(X) {
    if (isFactor(X)) X = keepNames(X, asType(X, "character"));
    if (X.t === "NULL") return { items: [], names: null };
    var items = X.t === "list" ? X.v : X.v.map(function (v) { return vec(X.t, [v]); });
    return { items: items, names: namesOf(X), isChar: X.t === "character", raw: X };
  }
  function simplifyList(res, names) {
    if (!res.length) return rlist([]);
    var allOne = res.every(function (r) { return isAtomic(r) && r.v.length === 1; });
    if (allOne) {
      var items = res.map(function (r, i) { return { name: null, value: isFactor(r) ? asType(r, "character") : stripNames(r) }; });
      var c = combine(items);
      if (names) c = setA(c, "names", names);
      else {
        var inner = res.map(function (r) { var n = namesOf(r); return n ? n[0] : ""; });
        if (inner.some(function (z) { return z; })) c = setA(c, "names", inner);
      }
      return c;
    }
    var l0 = res[0].v ? res[0].v.length : -1;
    if (l0 > 1 && res.every(function (r) { return isAtomic(r) && r.v.length === l0; })) {
      throw rerr("these results would form a matrix, which this runner does not support; use lapply() or return one value per element");
    }
    return rlist(res, names);
  }
  function applyNames(it, useNames) {
    if (!useNames) return null;
    if (it.names) return it.names.slice();
    if (it.isChar) return it.raw.v.slice();
    return null;
  }
  def("lapply", ["X", "FUN", "..."], function (m, env) {
    var f = matchFun(m.FUN, env), it = iterItems(m.X), extra = argList(m);
    var res = it.items.map(function (x) { return callFn(f, [{ name: null, value: x }].concat(extra), env); });
    return rlist(res, it.names ? it.names.slice() : null);
  });
  def("sapply", ["X", "FUN", "...", "simplify", "USE.NAMES"], function (m, env) {
    var f = matchFun(m.FUN, env), it = iterItems(m.X), extra = argList(m);
    var res = it.items.map(function (x) { return callFn(f, [{ name: null, value: x }].concat(extra), env); });
    var names = applyNames(it, asBool(m["USE.NAMES"], true));
    if (given(m.simplify) && !asBool(m.simplify, true)) return rlist(res, names);
    return simplifyList(res, names);
  });
  def("vapply", ["X", "FUN", "FUN.VALUE", "...", "USE.NAMES"], function (m, env) {
    var f = matchFun(m.FUN, env), it = iterItems(m.X), extra = argList(m), fv = m["FUN.VALUE"];
    var res = it.items.map(function (x) {
      var r = callFn(f, [{ name: null, value: x }].concat(extra), env);
      if (len(r) !== fv.v.length) throw rerr("values must be length " + fv.v.length + ",\n but FUN(X[[1]]) result is length " + len(r));
      var ok = r.t === fv.t || (fv.t === "double" && (r.t === "integer" || r.t === "logical")) || (fv.t === "integer" && r.t === "logical");
      if (!ok) throw rerr("values must be type '" + fv.t + "',\n but FUN(X[[1]]) result is type '" + r.t + "'");
      return vec(fv.t, coerceArr(r, fv.t), r.a);
    });
    var names = applyNames(it, asBool(m["USE.NAMES"], true));
    if (!res.length) return vec(fv.t, []);
    return simplifyList(res, names);
  });
  function mapCore(f, lists, more, env) {
    var its = lists.map(function (l) { return iterItems(l.value); });
    var n = its.length ? Math.max.apply(null, its.map(function (i) { return i.items.length; })) : 0;
    if (its.some(function (i) { return i.items.length === 0; })) n = 0;
    var res = [];
    for (var k = 0; k < n; k++) {
      var args = its.map(function (i, j) { return { name: lists[j].name || null, value: i.items[k % i.items.length] }; });
      res.push(callFn(f, args.concat(more), env));
    }
    var first = its[0];
    var names = first ? (first.names ? first.names.slice() : (first.isChar ? first.raw.v.slice() : null)) : null;
    return { res: res, names: names };
  }
  def("Map", ["f", "..."], function (m, env) {
    var r = mapCore(matchFun(m.f, env), argList(m), [], env);
    return rlist(r.res, r.names);
  });
  def("mapply", ["FUN", "...", "MoreArgs", "SIMPLIFY", "USE.NAMES"], function (m, env) {
    var more = [];
    if (given(m.MoreArgs)) { var mn = namesOf(m.MoreArgs) || []; m.MoreArgs.v.forEach(function (v, i) { more.push({ name: mn[i], value: v }); }); }
    var r = mapCore(matchFun(m.FUN, env), argList(m), more, env);
    if (given(m.SIMPLIFY) && !asBool(m.SIMPLIFY, true)) return rlist(r.res, r.names);
    return simplifyList(r.res, r.names);
  });
  def("Filter", ["f", "x"], function (m, env) {
    var f = matchFun(m.f, env), it = iterItems(m.x), keep = [];
    it.items.forEach(function (x, i) { var r = callFn(f, [{ name: null, value: x }], env); if (asBool(r, false) === true) keep.push(i); });
    return subsetByPos(m.x, keep);
  });
  def("Reduce", ["f", "x", "init", "right", "accumulate"], function (m, env) {
    var f = matchFun(m.f, env), it = iterItems(m.x).items.slice();
    var right = asBool(m.right, false), accum = asBool(m.accumulate, false);
    if (right) it.reverse();
    var acc, steps = [];
    if (given(m.init)) acc = m.init; else { if (!it.length) return NULLV; acc = it.shift(); }
    steps.push(acc);
    it.forEach(function (x) {
      acc = right ? callFn(f, [{ name: null, value: x }, { name: null, value: acc }], env) : callFn(f, [{ name: null, value: acc }, { name: null, value: x }], env);
      steps.push(acc);
    });
    if (!accum) return acc;
    if (right) steps.reverse();
    if (steps.every(function (s) { return isAtomic(s) && s.v.length === 1; })) return combine(steps.map(function (s) { return { name: null, value: s }; }));
    return rlist(steps);
  });
  def("Find", ["f", "x"], function (m, env) {
    var f = matchFun(m.f, env), it = iterItems(m.x);
    for (var i = 0; i < it.items.length; i++) if (asBool(callFn(f, [{ name: null, value: it.items[i] }], env), false) === true) return it.items[i];
    return NULLV;
  });
  def("Position", ["f", "x"], function (m, env) {
    var f = matchFun(m.f, env), it = iterItems(m.x);
    for (var i = 0; i < it.items.length; i++) if (asBool(callFn(f, [{ name: null, value: it.items[i] }], env), false) === true) return I(i + 1);
    return I(null);
  });
  function groupBy(g) {
    var f = isFactor(g) ? g : makeFactor(g, null, null, false);
    return { levels: f.a.levels, codes: f.v };
  }
  def("split", ["x", "f"], function (m) {
    var x = m.x, g = groupBy(isDF(m.f) ? m.f.v[0] : m.f);
    var groups = g.levels.map(function () { return []; });
    var n = isDF(x) ? dfNrow(x) : x.v.length;
    for (var i = 0; i < n; i++) { var c = g.codes[i % g.codes.length]; if (c !== null) groups[c - 1].push(i); }
    return rlist(groups.map(function (pos) {
      return isDF(x) ? dfIndex(x, int(pos.map(function (p) { return p + 1; })), MISSING, false) : subsetByPos(x, pos);
    }), g.levels.slice());
  });
  def("tapply", ["X", "INDEX", "FUN", "..."], function (m, env) {
    var f = matchFun(m.FUN, env), g = groupBy(m.INDEX), extra = argList(m);
    var res = g.levels.map(function (l, k) {
      var pos = [];
      g.codes.forEach(function (c, i) { if (c === k + 1) pos.push(i); });
      return callFn(f, [{ name: null, value: subsetByPos(stripNames(m.X), pos) }].concat(extra), env);
    });
    return simplifyList(res, g.levels.slice());
  });
  def("aggregate", ["x", "data", "FUN", "...", "by"], function (m, env) {
    var f, df, ycols, gcols, extra = argList(m);
    if (m.x.t === "formula") {
      f = matchFun(m.FUN, env); df = m.data;
      var node = m.x.node;
      var terms = function (n) { if (n.type === "call" && n.fn.name === "+") return terms(n.args[0].value).concat(terms(n.args[1].value)); return [n]; };
      var colOf = function (n) {
        var nm = n.type === "id" ? n.name : deparse(n);
        var k = df.a.names.indexOf(nm);
        if (k < 0) throw rerr("object '" + nm + "' not found");
        return { name: nm, value: df.v[k] };
      };
      ycols = node.lhs.type === "call" && node.lhs.fn.name === "cbind" ? node.lhs.args.map(function (a) { return colOf(a.value); }) : [colOf(node.lhs)];
      if (node.rhs.type === "id" && node.rhs.name === ".") {
        var ynames = ycols.map(function (c) { return c.name; });
        gcols = df.a.names.filter(function (nm) { return ynames.indexOf(nm) < 0; }).map(function (nm) { return colOf({ type: "id", name: nm }); });
      } else gcols = terms(node.rhs).map(colOf);
    } else {
      f = matchFun(m.FUN, env);
      var by = m.by;
      var bn = namesOf(by) || [];
      gcols = by.v.map(function (v, i) { return { name: bn[i] || "Group." + (i + 1), value: v }; });
      if (isDF(m.x)) ycols = m.x.v.map(function (c, i) { return { name: m.x.a.names[i], value: c }; });
      else ycols = [{ name: "x", value: m.x }];
    }
    var n = ycols[0].value.v.length;
    var gfs = gcols.map(function (g) { return groupBy(g.value); });
    var keys = {}, order = [];
    for (var i = 0; i < n; i++) {
      var codes = gfs.map(function (g) { return g.codes[i]; });
      if (codes.some(function (c) { return c === null; })) continue;
      var k = codes.join(",");
      if (!keys[k]) { keys[k] = { codes: codes, rows: [] }; order.push(k); }
      keys[k].rows.push(i);
    }
    order.sort(function (a, b) {
      var ca = keys[a].codes, cb = keys[b].codes;
      for (var j = ca.length - 1; j >= 0; j--) if (ca[j] !== cb[j]) return ca[j] - cb[j];
      return 0;
    });
    var outCols = [], outNames = [];
    gcols.forEach(function (g, j) {
      var gf = gfs[j];
      var labs = order.map(function (k) { return gf.levels[keys[k].codes[j] - 1]; });
      var src = g.value;
      var col;
      if (isFactor(src)) col = int(order.map(function (k) { return keys[k].codes[j]; }), { levels: src.a.levels, class: src.a.class });
      else if (isNumLike(src)) col = vec(src.t, coerceArr(chr(labs), src.t));
      else col = chr(labs);
      outCols.push(col); outNames.push(g.name);
    });
    ycols.forEach(function (y) {
      var res = order.map(function (k) { return callFn(f, [{ name: null, value: subsetByPos(stripNames(y.value), keys[k].rows) }].concat(extra), env); });
      outCols.push(stripNames(simplifyList(res, null))); outNames.push(y.name);
    });
    return makeDF(outCols, outNames, null);
  });

  // ---------------------------------------------------------------- data frames
  function makeNames(s) {
    var r = s.replace(/[^A-Za-z0-9._]/g, ".");
    if (!/^([A-Za-z]|[.][^0-9])/.test(r) && r !== ".") r = "X" + r;
    return r;
  }
  def("data.frame", ["...", "stringsAsFactors", "check.names", "row.names"], function (m) {
    var items = argList(m), cols = [], names = [], rown = null;
    var saf = asBool(m.stringsAsFactors, false), chk = asBool(m["check.names"], true);
    items.forEach(function (it) {
      var v = it.value;
      if (isDF(v)) { v.v.forEach(function (c, i) { cols.push(c); names.push(v.a.names[i]); }); if (v.a.rownames) rown = v.a.rownames; return; }
      if (v.t === "list") { var ln = namesOf(v) || []; v.v.forEach(function (c, i) { cols.push(c); names.push(ln[i] || "V" + (cols.length)); }); return; }
      if (v.t === "NULL") return;
      var nm = it.name || (it.node ? deparse(it.node) : "V" + (cols.length + 1));
      if (namesOf(v) && !rown && !it.name) rown = namesOf(v).slice();
      cols.push(stripNames(v)); names.push(chk ? makeNames(nm) : nm);
    });
    var n = 0;
    cols.forEach(function (c) { if (c.v.length > n) n = c.v.length; });
    cols = cols.map(function (c) {
      if (c.v.length === n) return c;
      if (c.v.length === 0 || n % c.v.length !== 0) throw rerr("arguments imply differing number of rows: " + cols.map(function (z) { return z.v.length; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(", "));
      return recycleTo(c, n);
    });
    if (saf) cols = cols.map(function (c) { return c.t === "character" ? makeFactor(c, null, null, false) : c; });
    if (given(m["row.names"])) rown = strArr(m["row.names"]);
    if (rown && rown.length !== n) rown = null;
    return makeDF(cols, names, rown);
  });
  def("as.data.frame", ["x", "stringsAsFactors"], function (m) {
    var x = m.x;
    if (isDF(x)) return x;
    if (isTable(x)) {
      var title = x.a.dimnamesName ? x.a.dimnamesName : "Var1";
      var nm = namesOf(x) || [];
      return makeDF([int(nm.map(function (z, i) { return i + 1; }), { levels: nm.slice(), class: ["factor"] }), int(x.v.slice())], [title, "Freq"], null);
    }
    if (x.t === "list") return baseEnv.vars["data.frame"].impl({ "...": [{ name: null, value: x }], stringsAsFactors: m.stringsAsFactors });
    return makeDF([stripNames(x)], ["x"], null);
  });
  def("nrow", ["x"], function (m) { return isDF(m.x) ? I(dfNrow(m.x)) : NULLV; });
  def("ncol", ["x"], function (m) { return isDF(m.x) ? I(m.x.v.length) : NULLV; });
  def("NROW", ["x"], function (m) { return I(isDF(m.x) ? dfNrow(m.x) : len(m.x)); });
  def("NCOL", ["x"], function (m) { return I(isDF(m.x) ? m.x.v.length : 1); });
  def("dim", ["x"], function (m) { return isDF(m.x) ? int([dfNrow(m.x), m.x.v.length]) : NULLV; });
  def("colnames", ["x"], function (m) { return isDF(m.x) ? chr(m.x.a.names.slice()) : NULLV; });
  def("colnames<-", ["x", "value"], function (m) { return baseEnv.vars["names<-"].impl({ x: m.x, value: m.value }); });
  def("rownames", ["x"], function (m) { return isDF(m.x) ? chr(dfRowNames(m.x).slice()) : NULLV; });
  baseEnv.vars["row.names"] = baseEnv.vars.rownames;
  def("rownames<-", ["x", "value"], function (m) {
    var x = m.x;
    var rn = m.value.t === "NULL" ? null : strArr(m.value);
    var a = copyA(x.a); a.rownames = rn;
    return vec("list", x.v, a);
  });
  baseEnv.vars["row.names<-"] = baseEnv.vars["rownames<-"];
  function dfEnv(df, env) {
    var e = newEnv(env);
    df.a.names.forEach(function (nm, i) { e.vars[nm] = df.v[i]; });
    return e;
  }
  defSpecial("subset", function (args, env) {
    var x = evalNode(args[0].value, env), cond = null, sel = null;
    args.slice(1).forEach(function (a) {
      if (a.name === "select") sel = a.value;
      else if (a.name === "subset" || (!a.name && !cond)) cond = a.value;
      else if (!a.name && !sel) sel = a.value;
    });
    if (!isDF(x)) {
      var c0 = coerceArr(evalNode(cond, env), "logical");
      visible = true;
      return subsetByPos(x, seqArr(x.v.length).filter(function (i) { return c0[i % c0.length] === true; }));
    }
    var rows = MISSING, cols = MISSING;
    if (cond) {
      var cv = coerceArr(evalNode(cond, dfEnv(x, env)), "logical");
      rows = lgl(seqArr(dfNrow(x)).map(function (i) { return cv[i % cv.length] === true; }));
    }
    if (sel) {
      var se = newEnv(env);
      x.a.names.forEach(function (nm, i) { se.vars[nm] = I(i + 1); });
      cols = evalNode(sel, se);
    }
    visible = true;
    return dfIndex(x, rows, cols, false);
  });
  defSpecial("with", function (args, env) {
    var x = evalNode(args[0].value, env);
    var e = isDF(x) || x.t === "list" ? newEnv(env) : env;
    (namesOf(x) || []).forEach(function (nm, i) { if (nm) e.vars[nm] = x.v[i]; });
    return evalNode(args[1].value, e);
  });
  defSpecial("transform", function (args, env) {
    var x = evalNode(args[0].value, env);
    var e = dfEnv(x, env);
    args.slice(1).forEach(function (a) { x = dfSetCol(x, a.name, evalNode(a.value, e)); });
    visible = true;
    return x;
  });
  def("rbind", ["...", "stringsAsFactors"], function (m) {
    var items = argList(m).map(function (it) { return it.value; }).filter(function (v) { return v.t !== "NULL"; });
    if (!items.length) return NULLV;
    if (!items.every(function (v) { return isDF(v) || v.t === "list"; })) throw rerr("rbind() of plain vectors (a matrix) is not supported in this runner; use data frames");
    var base = items.find(isDF) || items[0];
    var names = base.a.names;
    var cols = names.map(function (nm, j) {
      var parts = items.map(function (v) {
        var vn = namesOf(v) || [];
        var k = vn.indexOf(nm);
        if (k < 0) k = j;
        if (k >= v.v.length) throw rerr("numbers of columns of arguments do not match");
        return { name: null, value: v.v[k] };
      });
      return combine(parts);
    });
    var allAuto = items.every(function (v) { return !isDF(v) || !v.a.rownames; });
    var rn = null;
    if (!allAuto) {
      rn = [];
      var counter = 0;
      items.forEach(function (v) { var n = isDF(v) ? dfNrow(v) : 1; var r = isDF(v) ? dfRowNames(v) : null; for (var i = 0; i < n; i++) { counter++; rn.push(r && v.a.rownames ? r[i] : String(counter)); } });
    }
    return makeDF(cols, names.slice(), rn);
  });
  def("cbind", ["..."], function (m) {
    var items = argList(m);
    if (!items.some(function (it) { return isDF(it.value); })) throw rerr("cbind() of plain vectors (a matrix) is not supported in this runner; use data.frame()");
    return baseEnv.vars["data.frame"].impl({ "...": items });
  });
  function colApply(name, f) {
    def(name, ["x", "na.rm"], function (m) {
      var x = m.x, naRm = asBool(m["na.rm"], false);
      if (!isDF(x)) throw rerr("'x' must be an array of at least two dimensions");
      if (name.indexOf("col") === 0) return dbl(x.v.map(function (c) { return f(numVals(c, naRm)); }), { names: x.a.names.slice() });
      var nr = dfNrow(x), out = [];
      for (var i = 0; i < nr; i++) out.push(f(x.v.map(function (c) { return coerceArr(c, "double")[i]; }).filter(function (v) { return !naRm || v !== null; })));
      return dbl(out, { names: dfRowNames(x).slice() });
    });
  }
  function sumArr(v) { if (v.some(function (z) { return z === null; })) return null; var s = 0; v.forEach(function (z) { s += z; }); return s; }
  colApply("colSums", sumArr);
  colApply("colMeans", function (v) { var s = sumArr(v); return s === null ? null : s / v.length; });
  colApply("rowSums", sumArr);
  colApply("rowMeans", function (v) { var s = sumArr(v); return s === null ? null : s / v.length; });
  def("complete.cases", ["..."], function (m) {
    var df = argList(m)[0].value, nr = dfNrow(df), out = [];
    for (var i = 0; i < nr; i++) out.push(df.v.every(function (c) { var v = c.v[i]; return v !== null && !(c.t === "double" && isNaN(v)); }));
    return lgl(out);
  });
  def("merge", ["x", "y", "by"], function (m) {
    var x = m.x, y = m.y, by = given(m.by) ? asStr(m.by) : x.a.names.filter(function (n) { return y.a.names.indexOf(n) >= 0; })[0];
    var kx = strArr(x.v[x.a.names.indexOf(by)]), ky = strArr(y.v[y.a.names.indexOf(by)]);
    var rx = [], ry = [];
    kx.forEach(function (k, i) { ky.forEach(function (k2, j) { if (k === k2) { rx.push(i); ry.push(j); } }); });
    var ord = seqArr(rx.length).sort(function (a, b) { return collate(kx[rx[a]], kx[rx[b]]) || a - b; });
    rx = ord.map(function (i) { return rx[i]; }); ry = ord.map(function (i) { return ry[i]; });
    var cols = [stripNames(subsetByPos(x.v[x.a.names.indexOf(by)], rx))], names = [by];
    x.a.names.forEach(function (n, j) { if (n !== by) { cols.push(stripNames(subsetByPos(x.v[j], rx))); names.push(n); } });
    y.a.names.forEach(function (n, j) { if (n !== by) { cols.push(stripNames(subsetByPos(y.v[j], ry))); names.push(n); } });
    return makeDF(cols, names, null);
  });
  function typeConvert(vals) {
    var nonNA = vals.filter(function (s) { return s !== null && s !== "NA" && s !== ""; });
    if (nonNA.length && nonNA.every(function (s) { return s === "TRUE" || s === "FALSE" || s === "T" || s === "F"; })) return lgl(vals.map(function (s) { return s === null || s === "NA" || s === "" ? null : (s[0] === "T"); }));
    if (nonNA.every(function (s) { return /^[+-]?[0-9]+$/.test(s.trim()) && Math.abs(Number(s)) < 2e9; })) return int(vals.map(function (s) { return s === null || s === "NA" || s === "" ? null : Number(s); }));
    if (nonNA.every(function (s) { var p = parseNum(s); return p !== undefined && p !== null; })) return dbl(vals.map(function (s) { return s === null || s === "NA" || s === "" ? null : parseNum(s); }));
    return chr(vals.map(function (s) { return s === null || s === "NA" ? null : s; }));
  }
  function splitCsvLine(line, sep) {
    var out = [], cur = "", q = false;
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === sep) { out.push(cur); cur = ""; }
      else cur += c;
    }
    out.push(cur);
    return out;
  }
  def("read.csv", ["file", "header", "sep", "stringsAsFactors", "text", "strip.white"], function (m) {
    if (!given(m.text)) throw rerr("cannot open file: this runner has no file system; use read.csv(text = ...)");
    var text = strArr(m.text).join("\n");
    var sep = given(m.sep) ? asStr(m.sep) : ",";
    var lines = text.split("\n").map(function (l) { return l.replace(/\r$/, ""); }).filter(function (l) { return l.trim() !== ""; });
    var header = asBool(m.header, true);
    var rows = lines.map(function (l) { return splitCsvLine(l, sep); });
    var names = header ? rows.shift().map(function (s) { return makeNames(s.trim()); }) : rows[0].map(function (s, i) { return "V" + (i + 1); });
    var cols = names.map(function (nm, j) {
      var c = typeConvert(rows.map(function (r) { return r[j] === undefined ? null : r[j]; }));
      if (c.t === "character" && asBool(m.stringsAsFactors, false)) c = makeFactor(c, null, null, false);
      return c;
    });
    return makeDF(cols, names, null);
  });
  def("str", ["object"], function (m) {
    var x = m.object;
    var short = function (c) {
      var t = isFactor(c) ? "Factor" : { double: "num", integer: "int", character: "chr", logical: "logi" }[c.t] || c.t;
      var vals = c.v.slice(0, 10);
      var s;
      if (isFactor(c)) {
        var lv = c.a.levels;
        return "Factor w/ " + lv.length + " level" + (lv.length === 1 ? "" : "s") + " " + lv.slice(0, 5).map(function (l) { return '"' + l + '"'; }).join(",") + (lv.length > 5 ? ",.." : "") + ": " + c.v.slice(0, 10).map(function (v) { return v === null ? "NA" : String(v); }).join(" ") + (c.v.length > 10 ? " ..." : "");
      }
      if (c.t === "character") s = vals.map(function (v) { return v === null ? "NA" : encodeStr(v); });
      else if (c.t === "double") s = vals.map(function (v) { return formatReal([v], 3)[0]; });
      else s = formatElems(vec(c.t, vals), {});
      return t + " " + s.join(" ") + (c.v.length > 10 ? " ..." : "");
    };
    if (isDF(x)) {
      var w = maxLen(x.a.names);
      var lines = ["'data.frame':\t" + dfNrow(x) + " obs. of  " + x.v.length + " variable" + (x.v.length === 1 ? "" : "s") + ":"];
      x.v.forEach(function (c, i) { var sh = short(c); lines.push(" $ " + padR(x.a.names[i], w) + ":" + (isFactor(c) ? " " : " ") + sh.replace(/^(num|int|chr|logi) /, "$1  ")); });
      write(lines.join("\n") + "\n");
    } else if (isAtomic(x)) {
      var t = isFactor(x) ? "" : { double: "num", integer: "int", character: "chr", logical: "logi" }[x.t];
      if (isFactor(x)) write(" " + short(x) + "\n");
      else write(" " + t + (x.v.length > 1 ? " [1:" + x.v.length + "] " : " ") + short(x).replace(/^\S+ /, "") + "\n");
    } else if (x.t === "list") {
      var nm = namesOf(x) || [];
      var w2 = maxLen(nm.map(function (z) { return z || ""; }));
      var out = ["List of " + x.v.length];
      x.v.forEach(function (e, i) { out.push(" $ " + padR(nm[i] || "", w2) + ": " + (isAtomic(e) ? (e.v.length > 1 && !isFactor(e) ? short(e).replace(/^(\S+) /, "$1 [1:" + e.v.length + "] ") : short(e)) : e.t)); });
      write(out.join("\n") + "\n");
    } else write(" " + x.t + "\n");
    return NULLV;
  }, { inv: true });

  // ---------------------------------------------------------------- comparison helpers
  function identicalV(a, b) {
    if (a.t !== b.t) return false;
    if (a.t === "NULL") return true;
    if (isFn(a)) return a === b;
    if (a.v.length !== b.v.length) return false;
    for (var i = 0; i < a.v.length; i++) {
      if (a.t === "list") { if (!identicalV(a.v[i], b.v[i])) return false; }
      else if (a.v[i] !== b.v[i] && !(typeof a.v[i] === "number" && isNaN(a.v[i]) && isNaN(b.v[i]))) return false;
    }
    var ka = JSON.stringify(a.a ? { n: a.a.names, c: a.a.class, l: a.a.levels } : {}), kb = JSON.stringify(b.a ? { n: b.a.names, c: b.a.class, l: b.a.levels } : {});
    return ka === kb;
  }
  def("identical", ["x", "y"], function (m) { return L(identicalV(m.x, m.y)); });
  def("all.equal", ["target", "current", "tolerance", "..."], function (m) {
    var a = m.target, b = m.current;
    if (isNumLike(a) && isNumLike(b)) {
      var x = numArr(a), y = numArr(b);
      if (x.length !== y.length) return S("Lengths (" + x.length + ", " + y.length + ") differ");
      var tol = given(m.tolerance) ? asNum(m.tolerance) : 1.5e-8, sd = 0, sx = 0;
      for (var i = 0; i < x.length; i++) { sd += Math.abs(x[i] - y[i]); sx += Math.abs(x[i]); }
      var rel = sx > 0 ? sd / sx : sd;
      return rel < tol ? L(true) : S("Mean relative difference: " + formatReal([rel], 7)[0]);
    }
    return identicalV(a, b) ? L(true) : S("objects differ");
  });
  def("nargs", [], function () { return I(0); });
  def("max.col", ["x"], function () { throw rerr("matrices are not supported in this runner"); });
  ["matrix", "array", "apply", "outer", "t", "sample", "runif", "rnorm", "summary"].forEach(function (nm) {
    if (!baseEnv.vars[nm]) def(nm, ["..."], function () { throw rerr(nm + "() is not supported in this in-browser R runner"); });
  });

  // ---------------------------------------------------------------- constants
  baseEnv.vars.T = L(true);
  baseEnv.vars.F = L(false);
  baseEnv.vars.pi = D(Math.PI);
  baseEnv.vars.LETTERS = chr("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
  baseEnv.vars.letters = chr("abcdefghijklmnopqrstuvwxyz".split(""));
  baseEnv.vars["month.name"] = chr(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]);
  baseEnv.vars["month.abb"] = chr(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);

  // ---------------------------------------------------------------- top level
  function errorText(e) {
    if (e && e.__rCond) {
      var call = condCall(e.__rCond);
      return (call ? "Error in " + deparse(call) + " : " : "Error: ") + condMsg(e.__rCond);
    }
    if (e && e.__rSyntax) return "Error: " + e.message;
    if (e === BREAK || e === NEXT) return "Error: no loop for break/next, jumping to top level";
    if (e && e.__rReturn) return "Error: no function to return from, jumping to top level";
    return "Error: " + (e && e.message ? e.message : String(e));
  }
  function runSource(src, silent) {
    var exprs = parse(src);
    var mark = outBuf.length;
    for (var i = 0; i < exprs.length; i++) {
      visible = true;
      callStack.length = 0;
      handlerStack.length = 0;
      var v = evalNode(exprs[i], globalEnv);
      if (visible && !silent) printOut(v);
    }
    if (silent) outBuf.length = mark;
  }
  function toJS(x) {
    if (x === undefined || x === null) return undefined;
    if (x.t === "NULL") return null;
    if (isFn(x)) return "[function]";
    if (isDF(x)) {
      var o = {};
      x.a.names.forEach(function (nm, i) { o[nm] = toJSArray(x.v[i]); });
      return o;
    }
    if (x.t === "list") {
      var nm = namesOf(x);
      if (nm && nm.some(function (z) { return z; })) {
        var obj = {};
        x.v.forEach(function (e, i) { obj[nm[i] || String(i + 1)] = toJS(e); });
        return obj;
      }
      return x.v.map(toJS);
    }
    if (isAtomic(x)) {
      var arr = toJSArray(x);
      return arr.length === 1 ? arr[0] : arr;
    }
    return "[" + x.t + "]";
  }
  function toJSArray(x) {
    if (x.t === "list") return x.v.map(toJS);
    if (isFactor(x)) return factorLabels(x);
    return x.v.slice();
  }
  function fromJS(v) {
    if (v === null || v === undefined) return NULLV;
    if (typeof v === "number") return D(v);
    if (typeof v === "string") return S(v);
    if (typeof v === "boolean") return L(v);
    if (Array.isArray(v)) {
      if (v.every(function (e) { return typeof e === "number"; })) return dbl(v.slice());
      if (v.every(function (e) { return typeof e === "string"; })) return chr(v.slice());
      if (v.every(function (e) { return typeof e === "boolean"; })) return lgl(v.slice());
      return rlist(v.map(fromJS));
    }
    if (v && v.t) return v;
    var ks = Object.keys(v);
    return rlist(ks.map(function (k) { return fromJS(v[k]); }), ks);
  }

  return {
    run: function (files) {
      var main = files[0] || { content: "" };
      var setup = files.find(function (f) { return f.name === "setup"; });
      try {
        if (setup && setup.content.trim()) runSource(setup.content, true);
        runSource(main.content, false);
        return { error: null };
      } catch (e) {
        return { error: errorText(e) };
      }
    },
    output: function () { return outBuf.join(""); },
    getVar: function (name) {
      if (!(name in globalEnv.vars)) return undefined;
      try { return force(globalEnv, name); } catch (e) { return undefined; }
    },
    evalString: function (code) {
      var exprs = parse(code), v = NULLV;
      exprs.forEach(function (e) { callStack.length = 0; v = evalNode(e, globalEnv); });
      return v;
    },
    printString: function (code) {
      var mark = outBuf.length;
      var exprs = parse(code), v = NULLV;
      exprs.forEach(function (e) { visible = true; callStack.length = 0; v = evalNode(e, globalEnv); if (visible) printOut(v); });
      var s = outBuf.slice(mark).join("");
      outBuf.length = mark;
      return s.replace(/\n$/, "");
    },
    callFunction: function (name, jsArgs) {
      var f = getVar(name, globalEnv);
      if (!isFn(f)) throw new Error("Function not found: " + name);
      return callFn(f, jsArgs.map(function (a) { return { name: null, value: fromJS(a) }; }), globalEnv);
    },
    toJS: toJS,
    fromJS: fromJS,
    rclass: function (x) { return rclass(x); },
    names: function (x) { return namesOf(x); }
  };
}
`;

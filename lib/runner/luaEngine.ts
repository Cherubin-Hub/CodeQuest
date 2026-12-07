/**
 * Shared Lua 5.4 lexer, recursive-descent AST parser, and interpreter.
 * Used by Lua console lessons (luaHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside LUA_ENGINE_SOURCE.
 */
export const LUA_ENGINE_SOURCE = String.raw`
function __cq_lua_engine(inputFiles, source, hostEnv) {
  hostEnv = hostEnv || {};
  var onPrint = hostEnv.onPrint || function () {};
  var maxTicks = hostEnv.maxTicks || 250000;
  var ticks = 0;

  function luaErr(msg) {
    var e = new Error(typeof msg === "string" ? msg : luaToString(msg));
    e.__luaErr = true;
    e.__luaVal = msg;
    return e;
  }

  function fatalErr(msg) {
    var e = new Error(msg);
    e.__luaFatal = true;
    return e;
  }

  function tick() {
    ticks++;
    if (ticks > maxTicks) throw fatalErr("Execution timed out (infinite loop detected)");
  }

  function multi(arr) {
    return { __luaMulti: true, values: arr };
  }

  function toSingle(v) {
    if (v && v.__luaMulti) return v.values.length ? v.values[0] : null;
    return v === undefined ? null : v;
  }

  function toValues(v) {
    if (v && v.__luaMulti) return v.values.slice();
    return [v === undefined ? null : v];
  }

  function isTruthy(v) {
    v = toSingle(v);
    return v !== false && v !== null && v !== undefined;
  }

  function luaType(v) {
    v = toSingle(v);
    if (v === null || v === undefined) return "nil";
    if (typeof v === "boolean") return "boolean";
    if (typeof v === "number") return "number";
    if (typeof v === "string") return "string";
    if (v && v.__luaFn) return "function";
    if (v && v.__luaTable) return "table";
    return typeof v;
  }

  var tableSeq = 0;
  function makeTable() {
    tableSeq++;
    return {
      __luaTable: true,
      __id: tableSeq,
      entries: new Map(),
      mt: null
    };
  }

  function makeFn(name, callFn) {
    var fn = function () {
      return callFn(Array.prototype.slice.call(arguments));
    };
    fn.__luaFn = true;
    fn.__fnName = name || "function";
    fn.__luaCall = callFn;
    return fn;
  }

  function rawGet(t, k) {
    k = toSingle(k);
    if (k === null || k === undefined) return null;
    if (typeof k === "number" && Number.isNaN(k)) return null;
    if (typeof k === "number" && k === 0) k = 0;
    return t.entries.has(k) ? t.entries.get(k) : null;
  }

  function rawSet(t, k, v) {
    k = toSingle(k);
    v = toSingle(v);
    if (k === null || k === undefined) throw luaErr("table index is nil");
    if (typeof k === "number" && Number.isNaN(k)) throw luaErr("table index is NaN");
    if (typeof k === "number" && k === 0) k = 0;
    if (v === null || v === undefined) {
      t.entries.delete(k);
    } else {
      t.entries.set(k, v);
    }
  }

  function rawLen(t) {
    var n = 0;
    while (t.entries.has(n + 1)) n++;
    return n;
  }

  function getMetamethod(v, name) {
    if (v && v.__luaTable && v.mt) {
      return rawGet(v.mt, name);
    }
    if (typeof v === "string" && stringMetatable) {
      return rawGet(stringMetatable, name);
    }
    return null;
  }

  function callLua(fn, args) {
    fn = toSingle(fn);
    if (fn && fn.__luaFn) {
      var res = fn.__luaCall(args || []);
      return Array.isArray(res) ? res : (res && res.__luaMulti ? res.values : (res === undefined ? [] : [res]));
    }
    if (fn && fn.__luaTable) {
      var mm = getMetamethod(fn, "__call");
      if (mm) return callLua(mm, [fn].concat(args || []));
    }
    throw luaErr("attempt to call a " + luaType(fn) + " value");
  }

  function callSingle(fn, args) {
    var r = callLua(fn, args);
    return r.length ? r[0] : null;
  }

  function indexGet(obj, key) {
    obj = toSingle(obj);
    key = toSingle(key);
    if (obj && obj.__luaTable) {
      var direct = rawGet(obj, key);
      if (direct !== null) return direct;
      var mm = getMetamethod(obj, "__index");
      if (mm !== null) {
        if (mm && mm.__luaTable) return indexGet(mm, key);
        if (mm && mm.__luaFn) return callSingle(mm, [obj, key]);
        return indexGet(mm, key);
      }
      return null;
    }
    if (typeof obj === "string") {
      var smm = getMetamethod(obj, "__index");
      if (smm && smm.__luaTable) return rawGet(smm, key);
      if (smm && smm.__luaFn) return callSingle(smm, [obj, key]);
      return null;
    }
    throw luaErr("attempt to index a " + luaType(obj) + " value");
  }

  function indexSet(obj, key, val) {
    obj = toSingle(obj);
    key = toSingle(key);
    val = toSingle(val);
    if (obj && obj.__luaTable) {
      if (key === null || key === undefined) throw luaErr("table index is nil");
      var existing = rawGet(obj, key);
      if (existing === null) {
        var mm = getMetamethod(obj, "__newindex");
        if (mm !== null) {
          if (mm && mm.__luaTable) { indexSet(mm, key, val); return; }
          if (mm && mm.__luaFn) { callLua(mm, [obj, key, val]); return; }
          indexSet(mm, key, val);
          return;
        }
      }
      rawSet(obj, key, val);
      return;
    }
    throw luaErr("attempt to index a " + luaType(obj) + " value");
  }

  function luaToString(v) {
    v = toSingle(v);
    if (v === null || v === undefined) return "nil";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "number") {
      if (Object.is(v, -0)) return "0";
      if (v === Infinity) return "inf";
      if (v === -Infinity) return "-inf";
      if (Number.isNaN(v)) return "-nan";
      return String(v);
    }
    if (typeof v === "string") return v;
    if (v && v.__luaTable) {
      var mm = getMetamethod(v, "__tostring");
      if (mm) {
        var s = callSingle(mm, [v]);
        return typeof s === "string" ? s : String(s);
      }
      return "table: 0x" + v.__id.toString(16);
    }
    if (v && v.__luaFn) return "function: " + (v.__fnName || "builtin");
    return String(v);
  }

  function toNum(v) {
    v = toSingle(v);
    if (typeof v === "number") return v;
    if (typeof v === "string") {
      var s = v.trim();
      if (!s) return null;
      if (/^[+-]?0[xX][0-9a-fA-F]+$/.test(s)) {
        return parseInt(s, 16);
      }
      if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)) {
        var n = Number(s);
        return Number.isNaN(n) ? null : n;
      }
    }
    return null;
  }

  function luaEq(a, b) {
    a = toSingle(a);
    b = toSingle(b);
    if (a === b) return true;
    if (a === null || b === null) return false;
    if (typeof a === "number" && typeof b === "number") return a === b;
    if (a && a.__luaTable && b && b.__luaTable) {
      var mm = getMetamethod(a, "__eq") || getMetamethod(b, "__eq");
      if (mm) return isTruthy(callSingle(mm, [a, b]));
    }
    return false;
  }

  function luaLt(a, b) {
    a = toSingle(a);
    b = toSingle(b);
    if (typeof a === "number" && typeof b === "number") return a < b;
    if (typeof a === "string" && typeof b === "string") return a < b;
    var mm = getMetamethod(a, "__lt") || getMetamethod(b, "__lt");
    if (mm) return isTruthy(callSingle(mm, [a, b]));
    throw luaErr("attempt to compare " + luaType(a) + " with " + luaType(b));
  }

  function luaLe(a, b) {
    a = toSingle(a);
    b = toSingle(b);
    if (typeof a === "number" && typeof b === "number") return a <= b;
    if (typeof a === "string" && typeof b === "string") return a <= b;
    var mm = getMetamethod(a, "__le") || getMetamethod(b, "__le");
    if (mm) return isTruthy(callSingle(mm, [a, b]));
    var mmLt = getMetamethod(a, "__lt") || getMetamethod(b, "__lt");
    if (mmLt) return !isTruthy(callSingle(mmLt, [b, a]));
    throw luaErr("attempt to compare " + luaType(a) + " with " + luaType(b));
  }

  function luaArith(op, a, b) {
    a = toSingle(a);
    b = toSingle(b);
    var na = toNum(a);
    var nb = toNum(b);
    if (na !== null && nb !== null) {
      if (op === "+") return na + nb;
      if (op === "-") return na - nb;
      if (op === "*") return na * nb;
      if (op === "/") return na / nb;
      if (op === "//") {
        if (nb === 0 && Number.isInteger(na) && Number.isInteger(nb)) throw luaErr("attempt to divide by zero");
        return Math.floor(na / nb);
      }
      if (op === "%") {
        if (nb === 0 && Number.isInteger(na) && Number.isInteger(nb)) throw luaErr("attempt to perform 'n%0'");
        return na - Math.floor(na / nb) * nb;
      }
      if (op === "^") return Math.pow(na, nb);
    }
    var mmMap = { "+": "__add", "-": "__sub", "*": "__mul", "/": "__div", "//": "__idiv", "%": "__mod", "^": "__pow" };
    var mmName = mmMap[op];
    var mm = getMetamethod(a, mmName) || getMetamethod(b, mmName);
    if (mm) return callSingle(mm, [a, b]);
    throw luaErr("attempt to perform arithmetic on a " + luaType(na === null ? a : b) + " value");
  }

  function luaBitwise(op, a, b) {
    a = toSingle(a);
    b = toSingle(b);
    var na = toNum(a);
    var nb = toNum(b);
    if (na !== null && nb !== null && Number.isInteger(na) && Number.isInteger(nb)) {
      if (op === "&") return na & nb;
      if (op === "|") return na | nb;
      if (op === "~") return na ^ nb;
      if (op === "<<") return nb >= 0 ? (na << nb) : (na >>> (-nb));
      if (op === ">>") return nb >= 0 ? (na >>> nb) : (na << (-nb));
    }
    var mmMap = { "&": "__band", "|": "__bor", "~": "__bxor", "<<": "__shl", ">>": "__shr" };
    var mm = getMetamethod(a, mmMap[op]) || getMetamethod(b, mmMap[op]);
    if (mm) return callSingle(mm, [a, b]);
    throw luaErr("attempt to perform bitwise operation on a " + luaType(a) + " value");
  }

  function luaConcat(a, b) {
    a = toSingle(a);
    b = toSingle(b);
    if ((typeof a === "string" || typeof a === "number") && (typeof b === "string" || typeof b === "number")) {
      return String(a) + String(b);
    }
    var mm = getMetamethod(a, "__concat") || getMetamethod(b, "__concat");
    if (mm) return callSingle(mm, [a, b]);
    throw luaErr("attempt to concatenate a " + luaType(typeof a === "string" || typeof a === "number" ? b : a) + " value");
  }

  function luaLen(v) {
    v = toSingle(v);
    if (typeof v === "string") return v.length;
    if (v && v.__luaTable) {
      var mm = getMetamethod(v, "__len");
      if (mm) return callSingle(mm, [v]);
      return rawLen(v);
    }
    throw luaErr("attempt to get length of a " + luaType(v) + " value");
  }

  // ---- Lexer ----
  var KEYWORDS = {
    "and":1,"break":1,"do":1,"else":1,"elseif":1,"end":1,"false":1,"for":1,
    "function":1,"goto":1,"if":1,"in":1,"local":1,"nil":1,"not":1,"or":1,
    "repeat":1,"return":1,"then":1,"true":1,"until":1,"while":1
  };

  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length, line = 1;

    function countEquals(pos) {
      if (src.charAt(pos) !== "[") return -1;
      var k = pos + 1;
      while (k < len && src.charAt(k) === "=") k++;
      if (k < len && src.charAt(k) === "[") return k - (pos + 1);
      return -1;
    }

    function readLongString(eqCount, startLine) {
      i += 2 + eqCount;
      if (src.charAt(i) === "\r" && src.charAt(i + 1) === "\n") { i += 2; line++; }
      else if (src.charAt(i) === "\n") { i++; line++; }
      var closeSeq = "]" + "=".repeat(eqCount) + "]";
      var out = "";
      while (i < len) {
        if (src.slice(i, i + closeSeq.length) === closeSeq) {
          i += closeSeq.length;
          return out;
        }
        var c = src.charAt(i++);
        if (c === "\n") line++;
        out += c;
      }
      throw luaErr("unfinished long string near line " + startLine);
    }

    function readShortString(quote, startLine) {
      i++;
      var out = "";
      while (i < len) {
        var c = src.charAt(i++);
        if (c === quote) return out;
        if (c === "\n" || c === "\r") throw luaErr("unfinished string near line " + startLine);
        if (c === "\\") {
          if (i >= len) throw luaErr("unfinished string near line " + startLine);
          var nx = src.charAt(i++);
          if (nx === "n") out += "\n";
          else if (nx === "t") out += "\t";
          else if (nx === "r") out += "\r";
          else if (nx === "a") out += "\x07";
          else if (nx === "b") out += "\b";
          else if (nx === "f") out += "\f";
          else if (nx === "v") out += "\v";
          else if (nx === "\\") out += "\\";
          else if (nx === '"') out += '"';
          else if (nx === "'") out += "'";
          else if (nx === "\n") { line++; out += "\n"; }
          else if (nx === "\r") {
            if (src.charAt(i) === "\n") i++;
            line++;
            out += "\n";
          } else if (nx === "z") {
            while (i < len && /\s/.test(src.charAt(i))) {
              if (src.charAt(i) === "\n") line++;
              i++;
            }
          } else if (nx === "x") {
            var hx = src.slice(i, i + 2);
            if (!/^[0-9a-fA-F]{2}$/.test(hx)) throw luaErr("hexadecimal digit expected near line " + line);
            out += String.fromCharCode(parseInt(hx, 16));
            i += 2;
          } else if (nx === "u") {
            var um = /^\{([0-9a-fA-F]+)\}/.exec(src.slice(i));
            if (!um) throw luaErr("invalid UTF-8 escape near line " + line);
            out += String.fromCodePoint(parseInt(um[1], 16));
            i += um[0].length;
          } else if (/[0-9]/.test(nx)) {
            var dm = /^\d{0,2}/.exec(src.slice(i));
            var dec = nx + (dm ? dm[0] : "");
            i += dm ? dm[0].length : 0;
            out += String.fromCharCode(parseInt(dec, 10));
          } else {
            out += nx;
          }
          continue;
        }
        out += c;
      }
      throw luaErr("unfinished string near line " + startLine);
    }

    while (i < len) {
      var ch = src.charAt(i);
      if (ch === "\n") { line++; i++; continue; }
      if (/\s/.test(ch)) { i++; continue; }

      // Comments
      if (ch === "-" && src.charAt(i + 1) === "-") {
        i += 2;
        var eqC = countEquals(i);
        if (eqC >= 0) {
          readLongString(eqC, line);
        } else {
          while (i < len && src.charAt(i) !== "\n") i++;
        }
        continue;
      }

      // Long strings [[ ... ]] or [=[ ... ]=]
      if (ch === "[") {
        var eqS = countEquals(i);
        if (eqS >= 0) {
          var sLine = line;
          tokens.push({ type: "STR", value: readLongString(eqS, sLine), line: sLine });
          continue;
        }
      }

      // Short strings
      if (ch === '"' || ch === "'") {
        var qLine = line;
        tokens.push({ type: "STR", value: readShortString(ch, qLine), line: qLine });
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src.charAt(i + 1)))) {
        var hexM = /^0[xX][0-9a-fA-F]+/.exec(src.slice(i));
        if (hexM) {
          tokens.push({ type: "NUM", value: parseInt(hexM[0], 16), line: line });
          i += hexM[0].length;
          continue;
        }
        var numM = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
        if (numM) {
          tokens.push({ type: "NUM", value: Number(numM[0]), line: line });
          i += numM[0].length;
          continue;
        }
      }

      // 3-char symbols
      var three = src.slice(i, i + 3);
      if (three === "...") {
        tokens.push({ type: "SYM", value: "...", line: line });
        i += 3;
        continue;
      }

      // 2-char symbols
      var two = src.slice(i, i + 2);
      if (["..", "==", "~=", "<=", ">=", "//", "<<", ">>", "::"].indexOf(two) !== -1) {
        tokens.push({ type: "SYM", value: two, line: line });
        i += 2;
        continue;
      }

      // 1-char symbols
      if ("+-*/%^#&~|<>=(){}[];:,.".indexOf(ch) !== -1) {
        tokens.push({ type: "SYM", value: ch, line: line });
        i++;
        continue;
      }

      // Identifiers & keywords
      if (/[A-Za-z_]/.test(ch)) {
        var idM = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
        var word = idM[0];
        tokens.push({ type: KEYWORDS[word] ? "KW" : "ID", value: word, line: line });
        i += word.length;
        continue;
      }

      throw luaErr("unexpected symbol near '" + ch + "' on line " + line);
    }

    return tokens;
  }

  // ---- Parser ----
  function parseTokens(tokens) {
    var pos = 0;

    function peek(off) { return tokens[pos + (off || 0)] || null; }
    function isKw(v, off) { var t = peek(off); return !!(t && t.type === "KW" && t.value === v); }
    function isSym(v, off) { var t = peek(off); return !!(t && t.type === "SYM" && t.value === v); }
    function isId(off) { var t = peek(off); return !!(t && t.type === "ID"); }
    function expect(type, val) {
      var t = peek();
      if (!t || (type && t.type !== type) || (val !== undefined && t.value !== val)) {
        throw luaErr("syntax error: expected '" + (val || type) + "'" + (t ? " near '" + t.value + "' on line " + t.line : " near <eof>"));
      }
      return tokens[pos++];
    }

    var BLOCK_END = { "end": 1, "else": 1, "elseif": 1, "until": 1 };

    function parseBlock() {
      var stmts = [];
      while (pos < tokens.length) {
        var t = peek();
        if (t.type === "KW" && BLOCK_END[t.value]) break;
        if (isSym(";")) { pos++; continue; }
        var st = parseStmt();
        if (st) stmts.push(st);
        if (st && (st.type === "return" || st.type === "break")) {
          if (isSym(";")) pos++;
          break;
        }
      }
      return stmts;
    }

    function parseParamList() {
      expect("SYM", "(");
      var params = [];
      var vararg = false;
      if (!isSym(")")) {
        while (true) {
          if (isSym("...")) {
            pos++;
            vararg = true;
            break;
          }
          var p = expect("ID");
          params.push(p.value);
          if (isSym(",")) pos++;
          else break;
        }
      }
      expect("SYM", ")");
      return { params: params, vararg: vararg };
    }

    function parseFuncBody(addSelf) {
      var sig = parseParamList();
      var params = addSelf ? ["self"].concat(sig.params) : sig.params;
      var body = parseBlock();
      expect("KW", "end");
      return { type: "funcExpr", params: params, vararg: sig.vararg, body: body };
    }

    function parseExprList() {
      var list = [parseExpr()];
      while (isSym(",")) {
        pos++;
        list.push(parseExpr());
      }
      return list;
    }

    function parseStmt() {
      var t = peek();
      if (!t) return null;

      if (isKw("do")) {
        pos++;
        var body = parseBlock();
        expect("KW", "end");
        return { type: "doBlock", body: body };
      }

      if (isKw("while")) {
        pos++;
        var cond = parseExpr();
        expect("KW", "do");
        var wBody = parseBlock();
        expect("KW", "end");
        return { type: "while", cond: cond, body: wBody };
      }

      if (isKw("repeat")) {
        pos++;
        var rBody = parseBlock();
        expect("KW", "until");
        var uCond = parseExpr();
        return { type: "repeat", body: rBody, cond: uCond };
      }

      if (isKw("if")) {
        pos++;
        var branches = [];
        var c0 = parseExpr();
        expect("KW", "then");
        branches.push({ cond: c0, body: parseBlock() });
        while (isKw("elseif")) {
          pos++;
          var ci = parseExpr();
          expect("KW", "then");
          branches.push({ cond: ci, body: parseBlock() });
        }
        var elseBody = null;
        if (isKw("else")) {
          pos++;
          elseBody = parseBlock();
        }
        expect("KW", "end");
        return { type: "if", branches: branches, elseBody: elseBody };
      }

      if (isKw("for")) {
        pos++;
        var first = expect("ID").value;
        if (isSym("=")) {
          pos++;
          var start = parseExpr();
          expect("SYM", ",");
          var stop = parseExpr();
          var step = null;
          if (isSym(",")) { pos++; step = parseExpr(); }
          expect("KW", "do");
          var fBody = parseBlock();
          expect("KW", "end");
          return { type: "forNum", name: first, start: start, stop: stop, step: step, body: fBody };
        }
        var names = [first];
        while (isSym(",")) {
          pos++;
          names.push(expect("ID").value);
        }
        expect("KW", "in");
        var iters = parseExprList();
        expect("KW", "do");
        var gBody = parseBlock();
        expect("KW", "end");
        return { type: "forIn", names: names, iters: iters, body: gBody };
      }

      if (isKw("function")) {
        pos++;
        var base = expect("ID").value;
        var target = { type: "id", name: base };
        var isMethod = false;
        while (isSym(".")) {
          pos++;
          var prop = expect("ID").value;
          target = { type: "index", obj: target, key: { type: "str", value: prop } };
        }
        if (isSym(":")) {
          pos++;
          var mName = expect("ID").value;
          target = { type: "index", obj: target, key: { type: "str", value: mName } };
          isMethod = true;
        }
        var fn = parseFuncBody(isMethod);
        return { type: "assign", targets: [target], values: [fn] };
      }

      if (isKw("local")) {
        pos++;
        if (isKw("function")) {
          pos++;
          var lfName = expect("ID").value;
          var lfBody = parseFuncBody(false);
          return { type: "localFunc", name: lfName, fn: lfBody };
        }
        var lNames = [expect("ID").value];
        while (isSym(",")) {
          pos++;
          lNames.push(expect("ID").value);
        }
        var lVals = null;
        if (isSym("=")) {
          pos++;
          lVals = parseExprList();
        }
        return { type: "local", names: lNames, values: lVals };
      }

      if (isKw("return")) {
        pos++;
        var nt = peek();
        var rVals = [];
        if (nt && !(nt.type === "KW" && BLOCK_END[nt.value]) && !isSym(";")) {
          rVals = parseExprList();
        }
        return { type: "return", values: rVals };
      }

      if (isKw("break")) {
        pos++;
        return { type: "break" };
      }

      // Assignment or expression statement (call)
      var expr = parseSuffixedExpr();
      if (isSym(",") || isSym("=")) {
        var targets = [expr];
        while (isSym(",")) {
          pos++;
          targets.push(parseSuffixedExpr());
        }
        expect("SYM", "=");
        for (var ti = 0; ti < targets.length; ti++) {
          if (targets[ti].type !== "id" && targets[ti].type !== "index") {
            throw luaErr("syntax error: invalid assignment target on line " + t.line);
          }
        }
        var values = parseExprList();
        return { type: "assign", targets: targets, values: values };
      }

      if (expr.type !== "call" && expr.type !== "methodCall") {
        throw luaErr("syntax error near line " + t.line);
      }
      return { type: "exprStmt", expr: expr };
    }

    function parsePrimaryExpr() {
      var t = peek();
      if (!t) throw luaErr("unexpected end of file");
      if (isSym("(")) {
        pos++;
        var e = parseExpr();
        expect("SYM", ")");
        return { type: "paren", expr: e };
      }
      if (isId()) {
        pos++;
        return { type: "id", name: t.value };
      }
      throw luaErr("unexpected symbol near '" + t.value + "' on line " + t.line);
    }

    function parseCallArgs() {
      if (isSym("(")) {
        pos++;
        var args = [];
        if (!isSym(")")) args = parseExprList();
        expect("SYM", ")");
        return args;
      }
      if (isSym("{")) {
        return [parseTableConstructor()];
      }
      var nt = peek();
      if (nt && nt.type === "STR") {
        pos++;
        return [{ type: "str", value: nt.value }];
      }
      throw luaErr("function arguments expected");
    }

    function parseSuffixedExpr() {
      var expr = parsePrimaryExpr();
      while (true) {
        if (isSym(".")) {
          pos++;
          var prop = expect("ID").value;
          expr = { type: "index", obj: expr, key: { type: "str", value: prop } };
        } else if (isSym("[")) {
          pos++;
          var k = parseExpr();
          expect("SYM", "]");
          expr = { type: "index", obj: expr, key: k };
        } else if (isSym(":")) {
          pos++;
          var mName = expect("ID").value;
          var mArgs = parseCallArgs();
          expr = { type: "methodCall", obj: expr, method: mName, args: mArgs };
        } else if (isSym("(") || isSym("{") || (peek() && peek().type === "STR")) {
          var cArgs = parseCallArgs();
          expr = { type: "call", callee: expr, args: cArgs };
        } else {
          break;
        }
      }
      return expr;
    }

    function parseTableConstructor() {
      expect("SYM", "{");
      var fields = [];
      while (!isSym("}")) {
        if (isSym("[")) {
          pos++;
          var k = parseExpr();
          expect("SYM", "]");
          expect("SYM", "=");
          var v = parseExpr();
          fields.push({ kind: "kv", key: k, val: v });
        } else if (isId() && isSym("=", 1)) {
          var name = expect("ID").value;
          expect("SYM", "=");
          var v2 = parseExpr();
          fields.push({ kind: "kv", key: { type: "str", value: name }, val: v2 });
        } else {
          fields.push({ kind: "arr", val: parseExpr() });
        }
        if (isSym(",") || isSym(";")) pos++;
        else break;
      }
      expect("SYM", "}");
      return { type: "table", fields: fields };
    }

    function parseSimpleExpr() {
      var t = peek();
      if (!t) throw luaErr("unexpected end of file");
      if (t.type === "NUM") { pos++; return { type: "num", value: t.value }; }
      if (t.type === "STR") { pos++; return { type: "str", value: t.value }; }
      if (isKw("nil")) { pos++; return { type: "nil" }; }
      if (isKw("true")) { pos++; return { type: "bool", value: true }; }
      if (isKw("false")) { pos++; return { type: "bool", value: false }; }
      if (isSym("...")) { pos++; return { type: "vararg" }; }
      if (isSym("{")) return parseTableConstructor();
      if (isKw("function")) { pos++; return parseFuncBody(false); }
      return parseSuffixedExpr();
    }

    // Precedence climbing
    var BINOPS = {
      "or":  { prec: 1 },
      "and": { prec: 2 },
      "<":   { prec: 3 },
      ">":   { prec: 3 },
      "<=":  { prec: 3 },
      ">=":  { prec: 3 },
      "~=":  { prec: 3 },
      "==":  { prec: 3 },
      "|":   { prec: 4 },
      "~":   { prec: 5 },
      "&":   { prec: 6 },
      "<<":  { prec: 7 },
      ">>":  { prec: 7 },
      "..":  { prec: 8, right: true },
      "+":   { prec: 9 },
      "-":   { prec: 9 },
      "*":   { prec: 10 },
      "/":   { prec: 10 },
      "//":  { prec: 10 },
      "%":   { prec: 10 },
      "^":   { prec: 12, right: true }
    };
    var UNARY_PREC = 11;

    function peekBinop() {
      var t = peek();
      if (!t) return null;
      if ((t.type === "SYM" || t.type === "KW") && BINOPS[t.value]) return t.value;
      return null;
    }

    function parseSubExpr(minPrec) {
      var expr;
      var t = peek();
      if (t && ((t.type === "KW" && t.value === "not") || (t.type === "SYM" && (t.value === "-" || t.value === "#" || t.value === "~")))) {
        pos++;
        var sub = parseSubExpr(UNARY_PREC);
        expr = { type: "unary", op: t.value, expr: sub };
      } else {
        expr = parseSimpleExpr();
      }
      while (true) {
        var op = peekBinop();
        if (!op || BINOPS[op].prec < minPrec) break;
        pos++;
        var nextMin = BINOPS[op].right ? BINOPS[op].prec : BINOPS[op].prec + 1;
        var rhs = parseSubExpr(nextMin);
        expr = { type: "binop", op: op, left: expr, right: rhs };
      }
      return expr;
    }

    function parseExpr() {
      return parseSubExpr(1);
    }

    return {
      parseChunk: function () {
        var stmts = parseBlock();
        if (pos < tokens.length) {
          var t = peek();
          throw luaErr("unexpected symbol near '" + t.value + "' on line " + t.line);
        }
        return stmts;
      }
    };
  }

  // ---- Scopes & Environments ----
  var globals = makeTable();
  rawSet(globals, "_G", globals);
  var stringMetatable = null;

  function makeScope(parent, varargs) {
    return {
      parent: parent || null,
      locals: Object.create(null),
      varargs: varargs !== undefined ? varargs : (parent ? parent.varargs : [])
    };
  }

  function findLocalScope(scope, name) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.locals, name)) return cur;
      cur = cur.parent;
    }
    return null;
  }

  function readVar(scope, name) {
    var ls = findLocalScope(scope, name);
    if (ls) return ls.locals[name];
    return rawGet(globals, name);
  }

  function writeVar(scope, name, val) {
    val = toSingle(val);
    var ls = findLocalScope(scope, name);
    if (ls) { ls.locals[name] = val; return; }
    rawSet(globals, name, val);
  }

  // ---- Evaluator ----
  function evalExprList(exprs, scope) {
    var out = [];
    for (var i = 0; i < exprs.length; i++) {
      var v = evalExpr(exprs[i], scope);
      if (i === exprs.length - 1) {
        var vals = toValues(v);
        for (var j = 0; j < vals.length; j++) out.push(vals[j]);
      } else {
        out.push(toSingle(v));
      }
    }
    return out;
  }

  function evalExpr(node, scope) {
    tick();
    if (!node) return null;
    if (node.type === "nil") return null;
    if (node.type === "bool" || node.type === "num" || node.type === "str") return node.value;
    if (node.type === "paren") return toSingle(evalExpr(node.expr, scope));
    if (node.type === "id") return readVar(scope, node.name);
    if (node.type === "vararg") return multi(scope.varargs.slice());

    if (node.type === "funcExpr") {
      return makeFn("function", function (args) {
        var fnScope = makeScope(scope, []);
        for (var p = 0; p < node.params.length; p++) {
          fnScope.locals[node.params[p]] = p < args.length ? args[p] : null;
        }
        if (node.vararg) {
          fnScope.varargs = args.slice(node.params.length);
        }
        var res = evalBlock(node.body, fnScope);
        if (res && res.__signal === "return") return res.values;
        return [];
      });
    }

    if (node.type === "table") {
      var tbl = makeTable();
      var arrIdx = 1;
      for (var i = 0; i < node.fields.length; i++) {
        var f = node.fields[i];
        if (f.kind === "kv") {
          var fk = toSingle(evalExpr(f.key, scope));
          var fv = toSingle(evalExpr(f.val, scope));
          rawSet(tbl, fk, fv);
        } else {
          var av = evalExpr(f.val, scope);
          if (i === node.fields.length - 1) {
            var expanded = toValues(av);
            for (var j = 0; j < expanded.length; j++) {
              rawSet(tbl, arrIdx++, expanded[j]);
            }
          } else {
            rawSet(tbl, arrIdx++, toSingle(av));
          }
        }
      }
      return tbl;
    }

    if (node.type === "index") {
      var obj = evalExpr(node.obj, scope);
      var key = evalExpr(node.key, scope);
      return indexGet(obj, key);
    }

    if (node.type === "call") {
      var callee = toSingle(evalExpr(node.callee, scope));
      var cArgs = evalExprList(node.args, scope);
      var cRet = callLua(callee, cArgs);
      return cRet.length === 1 ? cRet[0] : multi(cRet);
    }

    if (node.type === "methodCall") {
      var mObj = toSingle(evalExpr(node.obj, scope));
      var mFn = indexGet(mObj, node.method);
      var mArgs = [mObj].concat(evalExprList(node.args, scope));
      var mRet = callLua(mFn, mArgs);
      return mRet.length === 1 ? mRet[0] : multi(mRet);
    }

    if (node.type === "unary") {
      var uv = toSingle(evalExpr(node.expr, scope));
      if (node.op === "not") return !isTruthy(uv);
      if (node.op === "#") return luaLen(uv);
      if (node.op === "-") {
        var un = toNum(uv);
        if (un !== null) return -un;
        var umm = getMetamethod(uv, "__unm");
        if (umm) return callSingle(umm, [uv, uv]);
        throw luaErr("attempt to perform arithmetic on a " + luaType(uv) + " value");
      }
      if (node.op === "~") {
        var bn = toNum(uv);
        if (bn !== null && Number.isInteger(bn)) return ~bn;
        var bmm = getMetamethod(uv, "__bnot");
        if (bmm) return callSingle(bmm, [uv]);
        throw luaErr("attempt to perform bitwise operation on a " + luaType(uv) + " value");
      }
    }

    if (node.type === "binop") {
      if (node.op === "and") {
        var la = toSingle(evalExpr(node.left, scope));
        return isTruthy(la) ? toSingle(evalExpr(node.right, scope)) : la;
      }
      if (node.op === "or") {
        var lo = toSingle(evalExpr(node.left, scope));
        return isTruthy(lo) ? lo : toSingle(evalExpr(node.right, scope));
      }
      var l = toSingle(evalExpr(node.left, scope));
      var r = toSingle(evalExpr(node.right, scope));
      if (node.op === "==") return luaEq(l, r);
      if (node.op === "~=") return !luaEq(l, r);
      if (node.op === "<") return luaLt(l, r);
      if (node.op === "<=") return luaLe(l, r);
      if (node.op === ">") return luaLt(r, l);
      if (node.op === ">=") return luaLe(r, l);
      if (node.op === "..") return luaConcat(l, r);
      if (node.op === "&" || node.op === "|" || node.op === "~" || node.op === "<<" || node.op === ">>") {
        return luaBitwise(node.op, l, r);
      }
      return luaArith(node.op, l, r);
    }

    return null;
  }

  function evalBlock(stmts, scope) {
    for (var i = 0; i < stmts.length; i++) {
      var sig = evalStmt(stmts[i], scope);
      if (sig) return sig;
    }
    return null;
  }

  function evalStmt(st, scope) {
    tick();
    if (!st) return null;

    if (st.type === "doBlock") {
      return evalBlock(st.body, makeScope(scope));
    }

    if (st.type === "local") {
      var vals = st.values ? evalExprList(st.values, scope) : [];
      for (var i = 0; i < st.names.length; i++) {
        scope.locals[st.names[i]] = i < vals.length ? vals[i] : null;
      }
      return null;
    }

    if (st.type === "localFunc") {
      scope.locals[st.name] = null;
      scope.locals[st.name] = evalExpr(st.fn, scope);
      return null;
    }

    if (st.type === "assign") {
      var targetsResolved = [];
      for (var ti = 0; ti < st.targets.length; ti++) {
        var tg = st.targets[ti];
        if (tg.type === "id") {
          targetsResolved.push({ kind: "id", name: tg.name });
        } else {
          targetsResolved.push({
            kind: "index",
            obj: toSingle(evalExpr(tg.obj, scope)),
            key: toSingle(evalExpr(tg.key, scope))
          });
        }
      }
      var rvals = evalExprList(st.values, scope);
      for (var k = 0; k < targetsResolved.length; k++) {
        var tr = targetsResolved[k];
        var rv = k < rvals.length ? rvals[k] : null;
        if (tr.kind === "id") writeVar(scope, tr.name, rv);
        else indexSet(tr.obj, tr.key, rv);
      }
      return null;
    }

    if (st.type === "exprStmt") {
      evalExpr(st.expr, scope);
      return null;
    }

    if (st.type === "return") {
      return { __signal: "return", values: evalExprList(st.values, scope) };
    }

    if (st.type === "break") {
      return { __signal: "break" };
    }

    if (st.type === "if") {
      for (var b = 0; b < st.branches.length; b++) {
        if (isTruthy(evalExpr(st.branches[b].cond, scope))) {
          return evalBlock(st.branches[b].body, makeScope(scope));
        }
      }
      if (st.elseBody) return evalBlock(st.elseBody, makeScope(scope));
      return null;
    }

    if (st.type === "while") {
      while (isTruthy(evalExpr(st.cond, scope))) {
        tick();
        var wr = evalBlock(st.body, makeScope(scope));
        if (wr) {
          if (wr.__signal === "break") break;
          if (wr.__signal === "return") return wr;
        }
      }
      return null;
    }

    if (st.type === "repeat") {
      while (true) {
        tick();
        var rs = makeScope(scope);
        var rr = evalBlock(st.body, rs);
        if (rr) {
          if (rr.__signal === "break") break;
          if (rr.__signal === "return") return rr;
        }
        if (isTruthy(evalExpr(st.cond, rs))) break;
      }
      return null;
    }

    if (st.type === "forNum") {
      var nStart = toNum(evalExpr(st.start, scope));
      var nStop = toNum(evalExpr(st.stop, scope));
      var nStep = st.step ? toNum(evalExpr(st.step, scope)) : 1;
      if (nStart === null || nStop === null || nStep === null) throw luaErr("bad 'for' limit or step (number expected)");
      if (nStep === 0) throw luaErr("'for' step is zero");
      var idx = nStart;
      while ((nStep > 0 && idx <= nStop) || (nStep < 0 && idx >= nStop)) {
        tick();
        var fs = makeScope(scope);
        fs.locals[st.name] = idx;
        var fr = evalBlock(st.body, fs);
        if (fr) {
          if (fr.__signal === "break") break;
          if (fr.__signal === "return") return fr;
        }
        idx += nStep;
      }
      return null;
    }

    if (st.type === "forIn") {
      var iterVals = evalExprList(st.iters, scope);
      var iterFn = iterVals[0] !== undefined ? iterVals[0] : null;
      var invState = iterVals[1] !== undefined ? iterVals[1] : null;
      var ctrlVar = iterVals[2] !== undefined ? iterVals[2] : null;
      while (true) {
        tick();
        var stepVals = callLua(iterFn, [invState, ctrlVar]);
        var v0 = stepVals.length ? stepVals[0] : null;
        if (v0 === null || v0 === undefined) break;
        ctrlVar = v0;
        var gs = makeScope(scope);
        for (var vi = 0; vi < st.names.length; vi++) {
          gs.locals[st.names[vi]] = vi < stepVals.length ? stepVals[vi] : null;
        }
        var gr = evalBlock(st.body, gs);
        if (gr) {
          if (gr.__signal === "break") break;
          if (gr.__signal === "return") return gr;
        }
      }
      return null;
    }

    return null;
  }

  // ---- Lua Pattern Engine ----
  function luaClassToRe(ch, insideSet) {
    var lower = ch.toLowerCase();
    var neg = ch !== lower;
    var map = {
      a: "A-Za-z",
      c: "\\x00-\\x1f\\x7f",
      d: "0-9",
      l: "a-z",
      p: "!-/:-@\\[-" + String.fromCharCode(96) + "{-~",
      s: "\\s",
      u: "A-Z",
      w: "A-Za-z0-9",
      x: "0-9A-Fa-f"
    };
    if (map[lower]) {
      if (insideSet) return neg ? "" : map[lower];
      return "[" + (neg ? "^" : "") + map[lower] + "]";
    }
    if (ch === "z") return "\\x00";
    if (/[\\^$.*+?()[\]{}|\/-]/.test(ch)) return "\\" + ch;
    return ch;
  }

  function translateLuaPattern(pat) {
    var out = "";
    var i = 0, len = pat.length;
    if (pat.charAt(0) === "^") { out += "^"; i = 1; }
    var endAnchor = false;
    while (i < len) {
      var c = pat.charAt(i);
      if (c === "$" && i === len - 1) { endAnchor = true; i++; break; }
      if (c === "%") {
        if (i + 1 >= len) throw luaErr("malformed pattern (ends with '%')");
        var nc = pat.charAt(i + 1);
        i += 2;
        var atom = luaClassToRe(nc, false);
        var q = pat.charAt(i);
        if (q === "*" || q === "+" || q === "?") { out += atom + q; i++; }
        else if (q === "-") { out += atom + "*?"; i++; }
        else out += atom;
        continue;
      }
      if (c === "[") {
        i++;
        var setStr = "[";
        if (pat.charAt(i) === "^") { setStr += "^"; i++; }
        if (pat.charAt(i) === "]") { setStr += "\\]"; i++; }
        while (i < len && pat.charAt(i) !== "]") {
          var sc = pat.charAt(i++);
          if (sc === "%" && i < len) {
            var snc = pat.charAt(i++);
            var mapped = luaClassToRe(snc, true);
            setStr += mapped || ("\\" + snc);
          } else if (sc === "\\") {
            setStr += "\\\\";
          } else {
            setStr += sc;
          }
        }
        if (pat.charAt(i) === "]") i++;
        setStr += "]";
        var sq = pat.charAt(i);
        if (sq === "*" || sq === "+" || sq === "?") { out += setStr + sq; i++; }
        else if (sq === "-") { out += setStr + "*?"; i++; }
        else out += setStr;
        continue;
      }
      if (c === "(" || c === ")") { out += c; i++; continue; }
      if (c === ".") {
        i++;
        var dq = pat.charAt(i);
        if (dq === "*" || dq === "+" || dq === "?") { out += "[\\s\\S]" + dq; i++; }
        else if (dq === "-") { out += "[\\s\\S]*?"; i++; }
        else out += "[\\s\\S]";
        continue;
      }
      if (/[\\^$.*+?[\]{}|\/]/.test(c)) {
        var esc = "\\" + c;
        i++;
        var eq = pat.charAt(i);
        if (eq === "*" || eq === "+" || eq === "?") { out += esc + eq; i++; }
        else if (eq === "-") { out += esc + "*?"; i++; }
        else out += esc;
        continue;
      }
      i++;
      var lq = pat.charAt(i);
      if (lq === "*" || lq === "+" || lq === "?") { out += c + lq; i++; }
      else if (lq === "-") { out += c + "*?"; i++; }
      else out += c;
    }
    if (endAnchor) out += "$";
    return new RegExp(out, "g");
  }

  function resolveInit(len, init) {
    if (init === null || init === undefined) return 0;
    var n = Math.trunc(init);
    if (n < 0) n = len + n + 1;
    if (n < 1) n = 1;
    return n - 1;
  }

  // ---- String Formatting ----
  function luaStringFormat(fmt, args) {
    var out = "";
    var argIdx = 0;
    var i = 0;
    while (i < fmt.length) {
      var ch = fmt.charAt(i);
      if (ch !== "%") { out += ch; i++; continue; }
      if (fmt.charAt(i + 1) === "%") { out += "%"; i += 2; continue; }
      var m = /^%([-+ #0]*)(\d*)(?:\.(\d+))?([diuoxXfFeEgGcqs])/.exec(fmt.slice(i));
      if (!m) throw luaErr("invalid conversion specification in string.format");
      var flags = m[1] || "";
      var width = m[2] ? parseInt(m[2], 10) : 0;
      var prec = m[3] !== undefined ? parseInt(m[3], 10) : null;
      var spec = m[4];
      var val = argIdx < args.length ? args[argIdx++] : null;
      i += m[0].length;

      var piece = "";
      if (spec === "s") {
        piece = luaToString(val);
        if (prec !== null) piece = piece.slice(0, prec);
      } else if (spec === "q") {
        if (typeof val === "string") {
          piece = '"' + val.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t") + '"';
        } else if (typeof val === "number" || typeof val === "boolean" || val === null) {
          piece = luaToString(val);
        } else {
          throw luaErr("bad argument to '%q' (no literal representation)");
        }
      } else if (spec === "c") {
        var cn = toNum(val);
        if (cn === null) throw luaErr("bad argument to '%c' (number expected)");
        piece = String.fromCharCode(Math.trunc(cn));
      } else if ("diuoxX".indexOf(spec) !== -1) {
        var dn = toNum(val);
        if (dn === null) throw luaErr("bad argument to '%" + spec + "' (number expected)");
        var iv = Math.trunc(dn);
        if (spec === "d" || spec === "i") piece = String(iv);
        else if (spec === "u") piece = String(iv >>> 0);
        else if (spec === "o") piece = (iv >>> 0).toString(8);
        else if (spec === "x") piece = (iv >>> 0).toString(16);
        else if (spec === "X") piece = (iv >>> 0).toString(16).toUpperCase();
        if (prec !== null) {
          var negS = piece.charAt(0) === "-";
          var digits = negS ? piece.slice(1) : piece;
          while (digits.length < prec) digits = "0" + digits;
          piece = (negS ? "-" : "") + digits;
        }
      } else if ("fFeEgG".indexOf(spec) !== -1) {
        var fn = toNum(val);
        if (fn === null) throw luaErr("bad argument to '%" + spec + "' (number expected)");
        var p = prec !== null ? prec : 6;
        if (spec === "f" || spec === "F") piece = fn.toFixed(p);
        else if (spec === "e") piece = fn.toExponential(p);
        else if (spec === "E") piece = fn.toExponential(p).toUpperCase();
        else if (spec === "g") piece = Number(fn.toPrecision(p || 1)).toString();
        else piece = Number(fn.toPrecision(p || 1)).toString().toUpperCase();
      }

      if (width > piece.length) {
        var padChar = (flags.indexOf("0") !== -1 && flags.indexOf("-") === -1 && spec !== "s" && spec !== "q") ? "0" : " ";
        var pad = padChar.repeat(width - piece.length);
        if (flags.indexOf("-") !== -1) piece = piece + pad;
        else if (padChar === "0" && (piece.charAt(0) === "-" || piece.charAt(0) === "+")) {
          piece = piece.charAt(0) + pad + piece.slice(1);
        } else {
          piece = pad + piece;
        }
      }
      out += piece;
    }
    return out;
  }

  // ---- Standard Libraries ----
  var loadedModules = makeTable();

  function resolveModuleFile(modName) {
    var rel = modName.replace(/\./g, "/");
    var candidates = [modName + ".lua", rel + ".lua", modName, rel];
    for (var c = 0; c < candidates.length; c++) {
      for (var i = 0; i < inputFiles.length; i++) {
        if (inputFiles[i].name === candidates[c]) return inputFiles[i];
      }
    }
    return null;
  }

  function installBuiltins() {
    rawSet(globals, "print", makeFn("print", function (args) {
      var parts = [];
      for (var i = 0; i < args.length; i++) parts.push(luaToString(args[i]));
      onPrint(parts.join("\t"));
      return [];
    }));

    rawSet(globals, "type", makeFn("type", function (args) {
      if (!args.length) throw luaErr("bad argument #1 to 'type' (value expected)");
      return [luaType(args[0])];
    }));

    rawSet(globals, "tostring", makeFn("tostring", function (args) {
      if (!args.length) throw luaErr("bad argument #1 to 'tostring' (value expected)");
      return [luaToString(args[0])];
    }));

    rawSet(globals, "tonumber", makeFn("tonumber", function (args) {
      if (!args.length) throw luaErr("bad argument #1 to 'tonumber' (value expected)");
      var v = args[0];
      var base = args.length > 1 && args[1] !== null ? args[1] : null;
      if (base !== null) {
        var b = Math.trunc(toNum(base));
        if (b < 2 || b > 36) throw luaErr("bad argument #2 to 'tonumber' (base out of range)");
        if (typeof v !== "string") return [null];
        var s = v.trim();
        var m = /^([+-]?)([0-9a-zA-Z]+)$/.exec(s);
        if (!m) return [null];
        var parsed = parseInt(m[1] + m[2], b);
        if (Number.isNaN(parsed)) return [null];
        for (var k = 0; k < m[2].length; k++) {
          if (parseInt(m[2].charAt(k), b) !== parseInt(m[2].charAt(k), 36)) return [null];
        }
        return [parsed];
      }
      return [toNum(v)];
    }));

    rawSet(globals, "error", makeFn("error", function (args) {
      var msg = args.length ? args[0] : null;
      throw luaErr(msg);
    }));

    rawSet(globals, "assert", makeFn("assert", function (args) {
      var v = args.length ? args[0] : null;
      if (!isTruthy(v)) {
        var msg = args.length > 1 && args[1] !== null ? args[1] : "assertion failed!";
        throw luaErr(msg);
      }
      return args;
    }));

    rawSet(globals, "pcall", makeFn("pcall", function (args) {
      var fn = args[0];
      var callArgs = args.slice(1);
      try {
        var res = callLua(fn, callArgs);
        return [true].concat(res);
      } catch (e) {
        if (e && e.__luaFatal) throw e;
        var errVal = (e && e.__luaErr) ? e.__luaVal : (e && e.message ? e.message : String(e));
        return [false, errVal];
      }
    }));

    rawSet(globals, "xpcall", makeFn("xpcall", function (args) {
      var fn = args[0];
      var msgh = args[1];
      var callArgs = args.slice(2);
      try {
        var res = callLua(fn, callArgs);
        return [true].concat(res);
      } catch (e) {
        if (e && e.__luaFatal) throw e;
        var errVal = (e && e.__luaErr) ? e.__luaVal : (e && e.message ? e.message : String(e));
        var handled = callSingle(msgh, [errVal]);
        return [false, handled];
      }
    }));

    rawSet(globals, "select", makeFn("select", function (args) {
      if (!args.length) throw luaErr("bad argument #1 to 'select'");
      var idx = args[0];
      var rest = args.slice(1);
      if (idx === "#") return [rest.length];
      var n = toNum(idx);
      if (n === null || !Number.isInteger(n) || n === 0) throw luaErr("bad argument #1 to 'select' (index out of range)");
      if (n > 0) return n - 1 < rest.length ? rest.slice(n - 1) : [];
      var start = rest.length + n;
      return rest.slice(start < 0 ? 0 : start);
    }));

    var nextFn = makeFn("next", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'next' (table expected)");
      var key = args.length > 1 ? args[1] : null;
      var keys = Array.from(t.entries.keys());
      if (key === null || key === undefined) {
        if (!keys.length) return [null];
        return [keys[0], t.entries.get(keys[0])];
      }
      var idx = keys.indexOf(key);
      if (idx === -1) throw luaErr("invalid key to 'next'");
      if (idx + 1 >= keys.length) return [null];
      var nk = keys[idx + 1];
      return [nk, t.entries.get(nk)];
    });
    rawSet(globals, "next", nextFn);

    rawSet(globals, "pairs", makeFn("pairs", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'pairs' (table expected)");
      var mm = getMetamethod(t, "__pairs");
      if (mm) return callLua(mm, [t]);
      return [nextFn, t, null];
    }));

    var ipairsIter = makeFn("ipairs_iter", function (args) {
      var t = args[0];
      var i = (args[1] || 0) + 1;
      var v = rawGet(t, i);
      if (v === null) return [null];
      return [i, v];
    });

    rawSet(globals, "ipairs", makeFn("ipairs", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'ipairs' (table expected)");
      return [ipairsIter, t, 0];
    }));

    rawSet(globals, "setmetatable", makeFn("setmetatable", function (args) {
      var t = args[0], mt = args.length > 1 ? args[1] : null;
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'setmetatable' (table expected)");
      if (mt !== null && (!mt || !mt.__luaTable)) throw luaErr("bad argument #2 to 'setmetatable' (nil or table expected)");
      t.mt = mt;
      return [t];
    }));

    rawSet(globals, "getmetatable", makeFn("getmetatable", function (args) {
      var v = args[0];
      if (v && v.__luaTable) return [v.mt];
      if (typeof v === "string") return [stringMetatable];
      return [null];
    }));

    rawSet(globals, "rawget", makeFn("rawget", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'rawget' (table expected)");
      return [rawGet(t, args[1])];
    }));

    rawSet(globals, "rawset", makeFn("rawset", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'rawset' (table expected)");
      rawSet(t, args[1], args[2]);
      return [t];
    }));

    rawSet(globals, "rawequal", makeFn("rawequal", function (args) {
      return [args[0] === args[1]];
    }));

    rawSet(globals, "rawlen", makeFn("rawlen", function (args) {
      var v = args[0];
      if (typeof v === "string") return [v.length];
      if (v && v.__luaTable) return [rawLen(v)];
      throw luaErr("bad argument #1 to 'rawlen' (table or string expected)");
    }));

    // table library
    var tableLib = makeTable();
    rawSet(tableLib, "insert", makeFn("table.insert", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'table.insert' (table expected)");
      var len = rawLen(t);
      if (args.length === 2) {
        rawSet(t, len + 1, args[1]);
        return [];
      }
      if (args.length >= 3) {
        var pos = Math.trunc(toNum(args[1]));
        if (pos < 1 || pos > len + 1) throw luaErr("bad argument #2 to 'table.insert' (position out of bounds)");
        for (var i = len; i >= pos; i--) {
          rawSet(t, i + 1, rawGet(t, i));
        }
        rawSet(t, pos, args[2]);
        return [];
      }
      throw luaErr("wrong number of arguments to 'insert'");
    }));

    rawSet(tableLib, "remove", makeFn("table.remove", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'table.remove' (table expected)");
      var len = rawLen(t);
      var pos = args.length > 1 && args[1] !== null ? Math.trunc(toNum(args[1])) : len;
      if (len === 0 && (pos === 0 || pos === 1)) return [null];
      if (pos < 1 || pos > len + 1) throw luaErr("bad argument #1 to 'table.remove' (position out of bounds)");
      var removed = rawGet(t, pos);
      for (var i = pos; i < len; i++) {
        rawSet(t, i, rawGet(t, i + 1));
      }
      rawSet(t, len, null);
      return [removed];
    }));

    rawSet(tableLib, "concat", makeFn("table.concat", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'table.concat' (table expected)");
      var sep = args.length > 1 && args[1] !== null ? String(args[1]) : "";
      var i = args.length > 2 && args[2] !== null ? Math.trunc(toNum(args[2])) : 1;
      var j = args.length > 3 && args[3] !== null ? Math.trunc(toNum(args[3])) : rawLen(t);
      var parts = [];
      for (var k = i; k <= j; k++) {
        var el = rawGet(t, k);
        if (typeof el !== "string" && typeof el !== "number") {
          throw luaErr("invalid value (" + luaType(el) + ") at index " + k + " in table for 'concat'");
        }
        parts.push(String(el));
      }
      return [parts.join(sep)];
    }));

    rawSet(tableLib, "sort", makeFn("table.sort", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'table.sort' (table expected)");
      var comp = args.length > 1 && args[1] !== null ? args[1] : null;
      var len = rawLen(t);
      var arr = [];
      for (var i = 1; i <= len; i++) arr.push(rawGet(t, i));
      arr.sort(function (a, b) {
        if (comp) {
          if (isTruthy(callSingle(comp, [a, b]))) return -1;
          if (isTruthy(callSingle(comp, [b, a]))) return 1;
          return 0;
        }
        if (luaLt(a, b)) return -1;
        if (luaLt(b, a)) return 1;
        return 0;
      });
      for (var k = 0; k < arr.length; k++) rawSet(t, k + 1, arr[k]);
      return [];
    }));

    var unpackFn = makeFn("table.unpack", function (args) {
      var t = args[0];
      if (!t || !t.__luaTable) throw luaErr("bad argument #1 to 'unpack' (table expected)");
      var i = args.length > 1 && args[1] !== null ? Math.trunc(toNum(args[1])) : 1;
      var j = args.length > 2 && args[2] !== null ? Math.trunc(toNum(args[2])) : rawLen(t);
      var out = [];
      for (var k = i; k <= j; k++) out.push(rawGet(t, k));
      return out;
    });
    rawSet(tableLib, "unpack", unpackFn);
    rawSet(globals, "unpack", unpackFn);

    rawSet(tableLib, "pack", makeFn("table.pack", function (args) {
      var t = makeTable();
      for (var i = 0; i < args.length; i++) rawSet(t, i + 1, args[i]);
      rawSet(t, "n", args.length);
      return [t];
    }));

    rawSet(globals, "table", tableLib);

    // string library
    var stringLib = makeTable();
    rawSet(stringLib, "len", makeFn("string.len", function (args) {
      return [String(args[0]).length];
    }));
    rawSet(stringLib, "upper", makeFn("string.upper", function (args) {
      return [String(args[0]).toUpperCase()];
    }));
    rawSet(stringLib, "lower", makeFn("string.lower", function (args) {
      return [String(args[0]).toLowerCase()];
    }));
    rawSet(stringLib, "reverse", makeFn("string.reverse", function (args) {
      return [String(args[0]).split("").reverse().join("")];
    }));
    rawSet(stringLib, "rep", makeFn("string.rep", function (args) {
      var s = String(args[0]);
      var n = Math.trunc(toNum(args[1]));
      var sep = args.length > 2 && args[2] !== null ? String(args[2]) : "";
      if (n <= 0) return [""];
      var out = [];
      for (var i = 0; i < n; i++) out.push(s);
      return [out.join(sep)];
    }));
    rawSet(stringLib, "sub", makeFn("string.sub", function (args) {
      var s = String(args[0]);
      var len = s.length;
      var i = Math.trunc(toNum(args[1]));
      var j = args.length > 2 && args[2] !== null ? Math.trunc(toNum(args[2])) : -1;
      if (i < 0) i = len + i + 1;
      if (j < 0) j = len + j + 1;
      if (i < 1) i = 1;
      if (j > len) j = len;
      if (i > j) return [""];
      return [s.slice(i - 1, j)];
    }));
    rawSet(stringLib, "byte", makeFn("string.byte", function (args) {
      var s = String(args[0]);
      var len = s.length;
      var i = args.length > 1 && args[1] !== null ? Math.trunc(toNum(args[1])) : 1;
      var j = args.length > 2 && args[2] !== null ? Math.trunc(toNum(args[2])) : i;
      if (i < 0) i = len + i + 1;
      if (j < 0) j = len + j + 1;
      if (i < 1) i = 1;
      if (j > len) j = len;
      var out = [];
      for (var k = i; k <= j; k++) out.push(s.charCodeAt(k - 1));
      return out;
    }));
    rawSet(stringLib, "char", makeFn("string.char", function (args) {
      var out = "";
      for (var i = 0; i < args.length; i++) out += String.fromCharCode(Math.trunc(toNum(args[i])));
      return [out];
    }));
    rawSet(stringLib, "find", makeFn("string.find", function (args) {
      var s = String(args[0]);
      var pat = String(args[1]);
      var start = resolveInit(s.length, args.length > 2 ? args[2] : null);
      var plain = args.length > 3 ? isTruthy(args[3]) : false;
      if (plain) {
        var idx = s.indexOf(pat, start);
        if (idx === -1) return [null];
        return [idx + 1, idx + pat.length];
      }
      var re = translateLuaPattern(pat);
      re.lastIndex = start;
      var m = re.exec(s);
      if (!m) return [null];
      var out = [m.index + 1, m.index + m[0].length];
      for (var c = 1; c < m.length; c++) out.push(m[c] === undefined ? null : m[c]);
      return out;
    }));
    rawSet(stringLib, "match", makeFn("string.match", function (args) {
      var s = String(args[0]);
      var pat = String(args[1]);
      var start = resolveInit(s.length, args.length > 2 ? args[2] : null);
      var re = translateLuaPattern(pat);
      re.lastIndex = start;
      var m = re.exec(s);
      if (!m) return [null];
      if (m.length > 1) {
        var caps = [];
        for (var c = 1; c < m.length; c++) caps.push(m[c] === undefined ? null : m[c]);
        return caps;
      }
      return [m[0]];
    }));
    rawSet(stringLib, "gmatch", makeFn("string.gmatch", function (args) {
      var s = String(args[0]);
      var pat = String(args[1]);
      var re = translateLuaPattern(pat);
      var cursor = 0;
      return [makeFn("gmatch_iter", function () {
        if (cursor > s.length) return [null];
        re.lastIndex = cursor;
        var m = re.exec(s);
        if (!m) { cursor = s.length + 1; return [null]; }
        cursor = m[0].length === 0 ? m.index + 1 : m.index + m[0].length;
        if (m.length > 1) {
          var caps = [];
          for (var c = 1; c < m.length; c++) caps.push(m[c] === undefined ? null : m[c]);
          return caps;
        }
        return [m[0]];
      })];
    }));
    rawSet(stringLib, "gsub", makeFn("string.gsub", function (args) {
      var s = String(args[0]);
      var pat = String(args[1]);
      var repl = args[2];
      var maxN = args.length > 3 && args[3] !== null ? Math.trunc(toNum(args[3])) : Infinity;
      var re = translateLuaPattern(pat);
      var count = 0;
      var result = "";
      var lastEnd = 0;
      var m;
      while (count < maxN && (m = re.exec(s)) !== null) {
        count++;
        result += s.slice(lastEnd, m.index);
        var caps = [];
        for (var c = 1; c < m.length; c++) caps.push(m[c] === undefined ? null : m[c]);
        var replacement = null;
        if (typeof repl === "string" || typeof repl === "number") {
          var rStr = String(repl);
          replacement = rStr.replace(/%([0-9%])/g, function (_, g) {
            if (g === "%") return "%";
            if (g === "0") return m[0];
            var ci = parseInt(g, 10);
            if (ci >= 1 && ci <= caps.length) return caps[ci - 1] !== null ? String(caps[ci - 1]) : "";
            return m[0];
          });
        } else if (repl && repl.__luaTable) {
          var lk = caps.length ? caps[0] : m[0];
          var lv = rawGet(repl, lk);
          replacement = isTruthy(lv) ? luaToString(lv) : m[0];
        } else if (repl && repl.__luaFn) {
          var fArgs = caps.length ? caps : [m[0]];
          var fv = callSingle(repl, fArgs);
          replacement = isTruthy(fv) ? luaToString(fv) : m[0];
        } else {
          throw luaErr("bad argument #3 to 'gsub' (string/function/table expected)");
        }
        result += replacement;
        lastEnd = m.index + m[0].length;
        if (m[0].length === 0) {
          if (lastEnd < s.length) result += s.charAt(lastEnd);
          lastEnd++;
          re.lastIndex = lastEnd;
        }
        if (pat.charAt(0) === "^") break;
      }
      result += s.slice(lastEnd);
      return [result, count];
    }));
    rawSet(stringLib, "format", makeFn("string.format", function (args) {
      return [luaStringFormat(String(args[0]), args.slice(1))];
    }));
    rawSet(globals, "string", stringLib);

    stringMetatable = makeTable();
    rawSet(stringMetatable, "__index", stringLib);

    // math library
    var mathLib = makeTable();
    rawSet(mathLib, "pi", Math.PI);
    rawSet(mathLib, "huge", Infinity);
    rawSet(mathLib, "maxinteger", Number.MAX_SAFE_INTEGER);
    rawSet(mathLib, "mininteger", Number.MIN_SAFE_INTEGER);
    rawSet(mathLib, "floor", makeFn("math.floor", function (args) { return [Math.floor(toNum(args[0]))]; }));
    rawSet(mathLib, "ceil", makeFn("math.ceil", function (args) { return [Math.ceil(toNum(args[0]))]; }));
    rawSet(mathLib, "abs", makeFn("math.abs", function (args) { return [Math.abs(toNum(args[0]))]; }));
    rawSet(mathLib, "sqrt", makeFn("math.sqrt", function (args) { return [Math.sqrt(toNum(args[0]))]; }));
    rawSet(mathLib, "sin", makeFn("math.sin", function (args) { return [Math.sin(toNum(args[0]))]; }));
    rawSet(mathLib, "cos", makeFn("math.cos", function (args) { return [Math.cos(toNum(args[0]))]; }));
    rawSet(mathLib, "tan", makeFn("math.tan", function (args) { return [Math.tan(toNum(args[0]))]; }));
    rawSet(mathLib, "exp", makeFn("math.exp", function (args) { return [Math.exp(toNum(args[0]))]; }));
    rawSet(mathLib, "log", makeFn("math.log", function (args) {
      var x = toNum(args[0]);
      if (args.length > 1 && args[1] !== null) return [Math.log(x) / Math.log(toNum(args[1]))];
      return [Math.log(x)];
    }));
    rawSet(mathLib, "max", makeFn("math.max", function (args) {
      if (!args.length) throw luaErr("bad argument #1 to 'max' (value expected)");
      var best = args[0];
      for (var i = 1; i < args.length; i++) if (luaLt(best, args[i])) best = args[i];
      return [best];
    }));
    rawSet(mathLib, "min", makeFn("math.min", function (args) {
      if (!args.length) throw luaErr("bad argument #1 to 'min' (value expected)");
      var best = args[0];
      for (var i = 1; i < args.length; i++) if (luaLt(args[i], best)) best = args[i];
      return [best];
    }));
    rawSet(mathLib, "type", makeFn("math.type", function (args) {
      var v = args[0];
      if (typeof v !== "number") return [null];
      return [Number.isInteger(v) ? "integer" : "float"];
    }));
    rawSet(mathLib, "tointeger", makeFn("math.tointeger", function (args) {
      var n = toNum(args[0]);
      if (n === null || !Number.isInteger(n)) return [null];
      return [n];
    }));
    rawSet(mathLib, "fmod", makeFn("math.fmod", function (args) {
      var a = toNum(args[0]), b = toNum(args[1]);
      return [a - Math.trunc(a / b) * b];
    }));
    rawSet(mathLib, "random", makeFn("math.random", function (args) {
      if (!args.length) return [Math.random()];
      if (args.length === 1) {
        var u = Math.trunc(toNum(args[0]));
        if (u < 1) throw luaErr("bad argument #1 to 'random' (interval is empty)");
        return [Math.floor(Math.random() * u) + 1];
      }
      var lo = Math.trunc(toNum(args[0])), hi = Math.trunc(toNum(args[1]));
      if (lo > hi) throw luaErr("bad argument #1 to 'random' (interval is empty)");
      return [Math.floor(Math.random() * (hi - lo + 1)) + lo];
    }));
    rawSet(globals, "math", mathLib);

    // package & require
    var packageLib = makeTable();
    rawSet(packageLib, "loaded", loadedModules);
    rawSet(globals, "package", packageLib);

    rawSet(globals, "require", makeFn("require", function (args) {
      var modName = String(args[0]);
      var cached = rawGet(loadedModules, modName);
      if (cached !== null) return [cached];
      var file = resolveModuleFile(modName);
      if (!file) throw luaErr("module '" + modName + "' not found");
      var modStmts = parseTokens(tokenize(file.content)).parseChunk();
      var modScope = makeScope(null, [modName]);
      var res = evalBlock(modStmts, modScope);
      var modVal = (res && res.__signal === "return" && res.values.length) ? res.values[0] : true;
      if (modVal === null || modVal === undefined) modVal = true;
      rawSet(loadedModules, modName, modVal);
      return [modVal];
    }));
  }

  installBuiltins();

  return {
    run: async function () {
      var entry = inputFiles.find(function (f) { return f.name === "main.lua"; }) || inputFiles[0] || { name: "main.lua", content: source || "" };
      var stmts = parseTokens(tokenize(entry.content)).parseChunk();
      evalBlock(stmts, makeScope(null, []));
      return {
        globals: globals,
        makeTable: makeTable,
        rawGet: rawGet,
        rawSet: rawSet,
        callLua: callLua,
        luaToString: luaToString
      };
    }
  };
}
`;

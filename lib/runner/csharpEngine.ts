/**
 * Shared C# lexer, recursive-descent AST parser, and interpreter.
 * Used by C# console lessons (csharpHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside CSHARP_ENGINE_SOURCE.
 */
export const CSHARP_ENGINE_SOURCE = String.raw`
function __cq_csharp_engine(inputFiles, source, hostEnv) {
  hostEnv = hostEnv || {};
  var onPrint = hostEnv.onPrint || function () {};
  var onPrintInline = hostEnv.onPrintInline || null;
  var printBuf = "";

  function emitPrint(text, newline) {
    if (onPrintInline) {
      onPrintInline(text, newline);
      return;
    }
    printBuf += text;
    if (newline) {
      onPrint(printBuf);
      printBuf = "";
    }
  }

  function flushPrint() {
    if (!onPrintInline && printBuf.length > 0) {
      onPrint(printBuf);
      printBuf = "";
    }
  }

  var externalBuiltins = hostEnv.builtins || {};

  function csErr(msg, typeName) {
    var e = new Error(msg);
    e.__csType = typeName || "Exception";
    return e;
  }

  function isNullish(v) {
    return v === null || v === undefined;
  }

  function makeNum(val, kind) {
    // kind: "int" | "double" | "decimal"
    // We store plain JS numbers everywhere for ergonomics, and track non-int tags only via AST/var types where needed.
    return val;
  }

  function deepEqual(a, b) {
    if (a === b) return true;
    if (isNullish(a) || isNullish(b)) return isNullish(a) && isNullish(b);
    if (a && a.__csEnum && b && b.__csEnum) {
      return a.enumName === b.enumName && a.name === b.name;
    }
    if (a && a.__csTuple && b && b.__csTuple) {
      if (a.items.length !== b.items.length) return false;
      for (var ti = 0; ti < a.items.length; ti++) {
        if (!deepEqual(a.items[ti], b.items[ti])) return false;
      }
      return true;
    }
    if (a && a.__csInstance && b && b.__csInstance) {
      if (a.__class !== b.__class) return false;
      if (!a.__class.isValueEq) return a === b;
      var keysA = Object.keys(a.fields);
      var keysB = Object.keys(b.fields);
      if (keysA.length !== keysB.length) return false;
      for (var ki = 0; ki < keysA.length; ki++) {
        var k = keysA[ki];
        if (!deepEqual(a.fields[k], b.fields[k])) return false;
      }
      return true;
    }
    if (a && (a.__csList || a.__csArray) && b && (b.__csList || b.__csArray)) {
      if (a.items.length !== b.items.length) return false;
      for (var li = 0; li < a.items.length; li++) {
        if (!deepEqual(a.items[li], b.items[li])) return false;
      }
      return true;
    }
    return false;
  }

  function fmtFormat(val, spec) {
    if (!spec) return fmtVal(val);
    var m = /^([fFnNpP])(\d*)$/.exec(spec);
    if (m && typeof val === "number") {
      var code = m[1].toUpperCase();
      var digits = m[2] !== "" ? Number(m[2]) : 2;
      if (code === "F") return val.toFixed(digits);
      if (code === "N") {
        var fixed = val.toFixed(digits);
        var parts = fixed.split(".");
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        return parts.join(".");
      }
      if (code === "P") return (val * 100).toFixed(digits) + "%";
    }
    if (/^0+(?:\.0+)?$/.test(spec) && typeof val === "number") {
      var dot = spec.indexOf(".");
      var decs = dot === -1 ? 0 : spec.length - dot - 1;
      return val.toFixed(decs);
    }
    return fmtVal(val);
  }

  function fmtVal(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "boolean") return v ? "True" : "False";
    if (typeof v === "number" || typeof v === "string") return String(v);
    if (v && v.__csEnum) return v.name;
    if (v && v.__csTuple) return "(" + v.items.map(fmtVal).join(", ") + ")";
    if (v && v.__csError) return (v.typeName || "Exception") + (v.message ? ": " + v.message : "");
    if (v && v.__csKvp) return "[" + fmtVal(v.Key) + ", " + fmtVal(v.Value) + "]";
    if (v && v.__csList) return "System.Collections.Generic.List[" + v.items.length + "]";
    if (v && v.__csArray) return "System.Object[]";
    if (v && v.__csSet) return "System.Collections.Generic.HashSet[" + v.items.length + "]";
    if (v && v.__csDict) return "System.Collections.Generic.Dictionary[" + v.entries.length + "]";
    if (v && v.__csInstance) {
      if (v.__syncToString) {
        var custom = v.__syncToString();
        if (typeof custom === "string") return custom;
      }
      if (v.__class.isRecord) {
        var rKeys = v.__class.recordFields && v.__class.recordFields.length ? v.__class.recordFields : Object.keys(v.fields);
        var propStr = rKeys.map(function (k) { return k + " = " + fmtVal(v.fields[k]); }).join(", ");
        return v.__class.name + (propStr ? " { " + propStr + " }" : " { }");
      }
      return v.__class.name;
    }
    return String(v);
  }

  function makeList(items) { return { __csList: true, items: (items || []).slice() }; }
  function makeArray(items) { return { __csArray: true, items: (items || []).slice() }; }
  function makeSet(items) {
    var out = [];
    (items || []).forEach(function (x) {
      if (!out.some(function (y) { return deepEqual(x, y); })) out.push(x);
    });
    return { __csSet: true, items: out };
  }
  function makeDict(pairs) {
    var entries = [];
    (pairs || []).forEach(function (kv) {
      var k = kv[0], val = kv[1];
      var idx = entries.findIndex(function (e) { return deepEqual(e[0], k); });
      if (idx >= 0) entries[idx][1] = val;
      else entries.push([k, val]);
    });
    return { __csDict: true, entries: entries };
  }
  function makeTuple(items, names) {
    return { __csTuple: true, items: items || [], names: names || [] };
  }
  function toSeq(v) {
    if (!v) return [];
    if (v.__csList || v.__csArray || v.__csSet || v.__csGrouping) return v.items.slice();
    if (v.__csDict) return v.entries.map(function (e) { return { __csKvp: true, Key: e[0], Value: e[1] }; });
    if (typeof v === "string") return v.split("");
    if (Array.isArray(v)) return v.slice();
    return [];
  }

  function cloneIfStruct(v) {
    if (v && v.__csInstance && v.__class.isStruct) {
      var copyFields = {};
      Object.keys(v.fields).forEach(function (k) {
        copyFields[k] = cloneIfStruct(v.fields[k]);
      });
      var copy = { __csInstance: true, __class: v.__class, fields: copyFields };
      wireToString(copy);
      return copy;
    }
    return v;
  }

  var KEYWORDS = {
    "using":1,"namespace":1,"public":1,"private":1,"protected":1,"internal":1,"static":1,
    "readonly":1,"const":1,"virtual":1,"override":1,"abstract":1,"sealed":1,"partial":1,
    "async":1,"await":1,"class":1,"record":1,"struct":1,"interface":1,"enum":1,"void":1,
    "var":1,"new":1,"return":1,"if":1,"else":1,"switch":1,"case":1,"default":1,
    "for":1,"foreach":1,"in":1,"while":1,"do":1,"break":1,"continue":1,
    "try":1,"catch":1,"finally":1,"throw":1,"true":1,"false":1,"null":1,
    "this":1,"base":1,"is":1,"as":1,"with":1,"out":1,"ref":1,"params":1,"typeof":1,"nameof":1
  };

  var PRIMITIVE_TYPES = {
    "int":1,"long":1,"short":1,"byte":1,"uint":1,"ulong":1,"double":1,"float":1,
    "decimal":1,"bool":1,"char":1,"string":1,"object":1,"void":1,"var":1,"dynamic":1,
    "Int32":1,"Int64":1,"Double":1,"Single":1,"Decimal":1,"Boolean":1,"Char":1,"String":1,"Object":1
  };

  // ---- Lexer ----
  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length, line = 1;

    function scanInterpolated(verbatim) {
      var parts = [], cur = "";
      while (i < len) {
        var c = src.charAt(i);
        if (c === "\n") line++;
        if (verbatim) {
          if (c === '"' && src.charAt(i + 1) === '"') { cur += '"'; i += 2; continue; }
          if (c === '"') { i++; parts.push({ type: "str", value: cur }); return parts; }
        } else {
          if (c === '"') { i++; parts.push({ type: "str", value: cur }); return parts; }
          if (c === "\n") throw csErr("Unterminated string literal on line " + line);
          if (c === "\\" && i + 1 < len) {
            var nx = src.charAt(i + 1);
            i += 2;
            cur += nx === "n" ? "\n" : nx === "t" ? "\t" : nx === "r" ? "\r" : nx === "0" ? "\0" : nx === "\\" ? "\\" : nx === '"' ? '"' : nx === "'" ? "'" : nx;
            continue;
          }
        }
        if (c === "{") {
          if (src.charAt(i + 1) === "{") { cur += "{"; i += 2; continue; }
          parts.push({ type: "str", value: cur });
          cur = "";
          i++;
          var d = 1, exprSrc = "", fmt = null;
          var inS = false, inC = false;
          while (i < len && d > 0) {
            var ec = src.charAt(i++);
            if (ec === "\n") line++;
            if (inS) {
              exprSrc += ec;
              if (ec === "\\" && i < len) exprSrc += src.charAt(i++);
              else if (ec === '"') inS = false;
              continue;
            }
            if (inC) {
              exprSrc += ec;
              if (ec === "\\" && i < len) exprSrc += src.charAt(i++);
              else if (ec === "'") inC = false;
              continue;
            }
            if (ec === '"') { inS = true; exprSrc += ec; continue; }
            if (ec === "'") { inC = true; exprSrc += ec; continue; }
            if (ec === "{") d++;
            else if (ec === "}") { d--; if (d === 0) break; }
            exprSrc += ec;
          }
          // Split format specifier ':' at depth 0 (outside parens/brackets/ternary)
          var colonIdx = -1, pd = 0, qDepth = 0, fInS = false;
          for (var k = 0; k < exprSrc.length; k++) {
            var fc = exprSrc.charAt(k);
            if (fInS) { if (fc === "\\") k++; else if (fc === '"') fInS = false; continue; }
            if (fc === '"') { fInS = true; continue; }
            if (fc === "(" || fc === "[" || fc === "{") pd++;
            else if (fc === ")" || fc === "]" || fc === "}") pd--;
            else if (pd === 0 && fc === "?") qDepth++;
            else if (pd === 0 && fc === ":") {
              if (qDepth > 0) qDepth--;
              else { colonIdx = k; break; }
            }
          }
          if (colonIdx !== -1) {
            fmt = exprSrc.slice(colonIdx + 1).trim();
            exprSrc = exprSrc.slice(0, colonIdx);
          }
          parts.push({ type: "expr", tokens: tokenize(exprSrc), fmt: fmt });
          continue;
        }
        if (c === "}" && src.charAt(i + 1) === "}") { cur += "}"; i += 2; continue; }
        cur += c;
        i++;
      }
      throw csErr("Unterminated interpolated string literal on line " + line);
    }

    function scanPlainString(verbatim) {
      var cur = "";
      while (i < len) {
        var c = src.charAt(i);
        if (c === "\n") {
          if (!verbatim) throw csErr("Unterminated string literal on line " + line);
          line++;
        }
        if (verbatim) {
          if (c === '"' && src.charAt(i + 1) === '"') { cur += '"'; i += 2; continue; }
          if (c === '"') { i++; return cur; }
          cur += c;
          i++;
        } else {
          if (c === '"') { i++; return cur; }
          if (c === "\\" && i + 1 < len) {
            var nx = src.charAt(i + 1);
            i += 2;
            cur += nx === "n" ? "\n" : nx === "t" ? "\t" : nx === "r" ? "\r" : nx === "0" ? "\0" : nx === "\\" ? "\\" : nx === '"' ? '"' : nx === "'" ? "'" : nx;
            continue;
          }
          cur += c;
          i++;
        }
      }
      throw csErr("Unterminated string literal on line " + line);
    }

    while (i < len) {
      var ch = src.charAt(i);
      if (ch === "\n") { line++; i++; continue; }
      if (/\s/.test(ch)) { i++; continue; }
      if (src.slice(i, i + 2) === "//") { while (i < len && src.charAt(i) !== "\n") i++; continue; }
      if (src.slice(i, i + 2) === "/*") {
        i += 2;
        while (i < len && src.slice(i, i + 2) !== "*/") {
          if (src.charAt(i) === "\n") line++;
          i++;
        }
        if (i < len) i += 2;
        continue;
      }
      if (ch === "#") { while (i < len && src.charAt(i) !== "\n") i++; continue; }

      if (src.slice(i, i + 3) === '$@"' || src.slice(i, i + 3) === '@$"') {
        i += 3;
        tokens.push({ type: "ISTR", parts: scanInterpolated(true), line: line });
        continue;
      }
      if (src.slice(i, i + 2) === '$"') {
        i += 2;
        tokens.push({ type: "ISTR", parts: scanInterpolated(false), line: line });
        continue;
      }
      if (src.slice(i, i + 2) === '@"') {
        i += 2;
        tokens.push({ type: "STR", value: scanPlainString(true), line: line });
        continue;
      }
      if (ch === '"') {
        i++;
        tokens.push({ type: "STR", value: scanPlainString(false), line: line });
        continue;
      }
      if (ch === "'") {
        i++;
        var chVal = "";
        if (src.charAt(i) === "\\") {
          var ec = src.charAt(i + 1);
          i += 2;
          chVal = ec === "n" ? "\n" : ec === "t" ? "\t" : ec === "r" ? "\r" : ec === "0" ? "\0" : ec;
        } else {
          chVal = src.charAt(i++);
        }
        if (src.charAt(i) !== "'") throw csErr("Unterminated char literal on line " + line);
        i++;
        tokens.push({ type: "STR", value: chVal, isChar: true, line: line });
        continue;
      }
      if (/[0-9]/.test(ch)) {
        var nm = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)[fFdDmMlLuU]*/.exec(src.slice(i));
        var rawNum = nm[0];
        var sufMatch = /[fFdDmMlLuU]+$/.exec(rawNum);
        var suf = sufMatch ? sufMatch[0].toLowerCase() : "";
        var core = sufMatch ? rawNum.slice(0, -sufMatch[0].length) : rawNum;
        core = core.replace(/_/g, "");
        var valNum = /^0[xX]/.test(core) ? parseInt(core, 16) : /^0[bB]/.test(core) ? parseInt(core.slice(2), 2) : Number(core);
        var isFloatLit = /[.eE]/.test(core) || suf.indexOf("f") !== -1 || suf.indexOf("d") !== -1 || suf.indexOf("m") !== -1;
        tokens.push({ type: "NUM", value: valNum, isInt: !isFloatLit, line: line });
        i += rawNum.length;
        continue;
      }
      var three = src.slice(i, i + 3);
      if (three === "??=") {
        tokens.push({ type: "SYM", value: three, line: line });
        i += 3;
        continue;
      }
      var two = src.slice(i, i + 2);
      if (["=>", "??", "?.", "?[", "==", "!=", "<=", ">=", "&&", "||", "+=", "-=", "*=", "/=", "%=", "++", "--", "::"].indexOf(two) !== -1) {
        tokens.push({ type: "SYM", value: two, line: line });
        i += 2;
        continue;
      }
      if ("{}()[];:,.+-*/%<>=!&|?^~".indexOf(ch) !== -1) {
        tokens.push({ type: "SYM", value: ch, line: line });
        i++;
        continue;
      }
      if (ch === "@" && /[A-Za-z_]/.test(src.charAt(i + 1))) {
        i++;
        var aim = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
        tokens.push({ type: "ID", value: aim[0], line: line });
        i += aim[0].length;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var im = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
        var word = im[0];
        tokens.push({ type: KEYWORDS[word] ? "KW" : "ID", value: word, line: line });
        i += word.length;
        continue;
      }
      throw csErr("Unexpected character '" + ch + "' on line " + line);
    }
    return tokens;
  }

  // ---- Parser ----
  function parseTokens(tokens) {
    var pos = 0;
    function peek(off) { return tokens[pos + (off || 0)] || null; }
    function isSym(v, off) { var t = peek(off); return !!(t && t.type === "SYM" && t.value === v); }
    function isKw(v, off) { var t = peek(off); return !!(t && t.type === "KW" && t.value === v); }
    function isId(v, off) { var t = peek(off); return !!(t && t.type === "ID" && (v === undefined || t.value === v)); }
    function expect(type, val) {
      var t = peek();
      if (!t || (type && t.type !== type) || (val !== undefined && t.value !== val)) {
        throw csErr("Expected " + (val || type) + (t ? " near '" + t.value + "' line " + t.line : " at end of file"));
      }
      return tokens[pos++];
    }

    function skipBalanced(open, close) {
      if (!isSym(open)) return;
      var d = 1; pos++;
      while (pos < tokens.length && d > 0) {
        if (isSym(open)) d++;
        else if (isSym(close)) d--;
        pos++;
      }
    }

    function looksLikeGeneric(start) {
      var idx = start;
      if (!tokens[idx] || tokens[idx].value !== "<") return -1;
      idx++;
      var d = 1;
      while (idx < tokens.length && d > 0) {
        var t = tokens[idx++];
        if (t.value === "<") d++;
        else if (t.value === ">") d--;
        else if (t.type === "ID" || t.type === "KW" || t.value === "," || t.value === "?" || t.value === "." || t.value === "[" || t.value === "]" || t.value === "(" || t.value === ")") {}
        else return -1;
      }
      return d === 0 ? idx : -1;
    }

    function tryParseType(idx) {
      var p = idx;
      var tk = tokens[p];
      if (!tk) return null;

      // Tuple type: (int Min, int Max) or (string, int)
      if (tk.type === "SYM" && tk.value === "(") {
        p++;
        var names = [];
        var ok = true;
        while (p < tokens.length && !(tokens[p].type === "SYM" && tokens[p].value === ")")) {
          var sub = tryParseType(p);
          if (!sub) { ok = false; break; }
          p = sub.end;
          var elemName = null;
          if (tokens[p] && tokens[p].type === "ID") {
            elemName = tokens[p].value;
            p++;
          }
          names.push(elemName);
          if (tokens[p] && tokens[p].type === "SYM" && tokens[p].value === ",") p++;
          else break;
        }
        if (!ok || names.length < 2 || !tokens[p] || tokens[p].value !== ")") return null;
        p++;
        var nullableT = false;
        if (tokens[p] && tokens[p].value === "?") { nullableT = true; p++; }
        return { base: "ValueTuple", tupleNames: names, isArray: false, isNullable: nullableT, isFloat: false, end: p };
      }

      if (!(tk.type === "ID" || (tk.type === "KW" && (PRIMITIVE_TYPES[tk.value] || tk.value === "void")))) {
        return null;
      }
      var name = tk.value;
      p++;
      while (tokens[p] && tokens[p].value === "." && tokens[p + 1] && (tokens[p + 1].type === "ID" || tokens[p + 1].type === "KW")) {
        p++;
        name += "." + tokens[p].value;
        p++;
      }
      var elemTypeInfo = null;
      if (tokens[p] && tokens[p].value === "<") {
        var eg = looksLikeGeneric(p);
        if (eg === -1) return null;
        elemTypeInfo = tryParseType(p + 1);
        p = eg;
      }
      var isNullable = false;
      if (tokens[p] && tokens[p].value === "?") { isNullable = true; p++; }
      var isArray = false;
      while (tokens[p] && tokens[p].value === "[" && tokens[p + 1] && tokens[p + 1].value === "]") {
        isArray = true;
        p += 2;
        if (tokens[p] && tokens[p].value === "?") { isNullable = true; p++; }
      }
      var shortN = name.indexOf(".") !== -1 ? name.split(".").pop() : name;
      var isFloat = (shortN === "double" || shortN === "float" || shortN === "decimal" || shortN === "Double" || shortN === "Single" || shortN === "Decimal");
      var isInt = (shortN === "int" || shortN === "long" || shortN === "short" || shortN === "byte" || shortN === "Int32" || shortN === "Int64");
      return { base: shortN, fullName: name, elemTypeInfo: elemTypeInfo, isArray: isArray, isNullable: isNullable, isFloat: isFloat, isInt: isInt, tupleNames: null, end: p };
    }

    function looksLikeVarDeclAt(idx) {
      if (tokens[idx] && tokens[idx].type === "KW" && tokens[idx].value === "var") {
        var nx = tokens[idx + 1];
        return !!(nx && (nx.type === "ID" || nx.value === "("));
      }
      var tp = tryParseType(idx);
      if (!tp) return false;
      var after = tokens[tp.end];
      if (!after) return false;
      // Tuple destructuring: (int a, int b) = ...
      if (tp.base === "ValueTuple" && after.value === "=") return false;
      return after.type === "ID" && after.value !== "in";
    }

    var MOD_KWS = {
      "public":1,"private":1,"protected":1,"internal":1,"static":1,"readonly":1,
      "const":1,"virtual":1,"override":1,"abstract":1,"sealed":1,"partial":1,
      "async":1,"new":1
    };

    function skipAttributes() {
      while (isSym("[")) {
        var scan = pos + 1, d = 1;
        while (scan < tokens.length && d > 0) {
          if (tokens[scan].value === "[") d++;
          else if (tokens[scan].value === "]") d--;
          scan++;
        }
        pos = scan;
      }
    }

    function collectMods() {
      var mods = {};
      while (pos < tokens.length) {
        if (isSym("[")) { skipAttributes(); continue; }
        var tk = peek();
        if (tk && tk.type === "KW" && MOD_KWS[tk.value]) {
          mods[tk.value] = true;
          pos++;
          continue;
        }
        break;
      }
      return mods;
    }

    function skipWhereClauses() {
      while (isId("where")) {
        pos++;
        while (pos < tokens.length && !isSym("{") && !isSym(";") && !isSym("=>")) pos++;
      }
    }

    function parseParamList() {
      expect("SYM", "(");
      var params = [];
      while (pos < tokens.length && !isSym(")")) {
        if (isSym("[")) skipAttributes();
        var isParams = false, isOut = false, isRef = false;
        if (isKw("params")) { isParams = true; pos++; }
        if (isKw("out")) { isOut = true; pos++; }
        if (isKw("ref")) { isRef = true; pos++; }
        if (isKw("this")) pos++; // extension method parameter modifier
        var tp = tryParseType(pos);
        var typeInfo = null;
        if (tp && tokens[tp.end] && tokens[tp.end].type === "ID") {
          typeInfo = tp;
          pos = tp.end;
        }
        var pname = expect().value;
        var def = null;
        if (isSym("=")) { pos++; def = parseExpr(); }
        params.push({ name: pname, typeInfo: typeInfo, isParams: isParams, isOut: isOut, isRef: isRef, def: def });
        if (isSym(",")) pos++;
      }
      expect("SYM", ")");
      return params;
    }

    function parseBlock() {
      expect("SYM", "{");
      var stmts = [];
      while (pos < tokens.length && !isSym("}")) stmts.push(parseStmt());
      expect("SYM", "}");
      return stmts;
    }

    function parseTopLevel() {
      var stmts = [];
      while (pos < tokens.length) {
        if (isKw("using")) {
          pos++;
          if (isKw("static")) pos++;
          while (pos < tokens.length && !isSym(";")) pos++;
          if (isSym(";")) pos++;
          continue;
        }
        if (isKw("namespace")) {
          pos++;
          while (pos < tokens.length && !isSym(";") && !isSym("{")) pos++;
          if (isSym(";")) { pos++; continue; }
          if (isSym("{")) {
            pos++;
            while (pos < tokens.length && !isSym("}")) stmts.push(parseStmt());
            expect("SYM", "}");
            continue;
          }
        }
        stmts.push(parseStmt());
      }
      return stmts;
    }

    function looksLikeMethodHeader(start) {
      var tp = tryParseType(start);
      if (!tp) return false;
      var p = tp.end;
      if (!tokens[p] || tokens[p].type !== "ID") return false;
      p++;
      if (tokens[p] && tokens[p].value === "<") {
        var eg = looksLikeGeneric(p);
        if (eg !== -1) p = eg;
      }
      return !!(tokens[p] && tokens[p].value === "(");
    }

    function parseMethodDecl(mods) {
      var retTp = tryParseType(pos);
      if (retTp) pos = retTp.end;
      var name = expect().value;
      if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
      var params = parseParamList();
      skipWhereClauses();
      var body = null, exprBody = null;
      if (isSym("=>")) {
        pos++;
        exprBody = parseExpr();
        if (isSym(";")) pos++;
      } else if (isSym("{")) {
        body = parseBlock();
      } else if (isSym(";")) {
        pos++;
      }
      return { type: "funcDecl", name: name, returnType: retTp, params: params, body: body, exprBody: exprBody, mods: mods };
    }

    function parseVarDecl(mods) {
      var varLine = peek().line;
      var isConst = !!mods.const;
      // Tuple destructuring: var (a, b) = ... or (int a, int b) = ...
      if (isKw("var") && isSym("(", 1)) {
        pos++; // var
        pos++; // (
        var names = [];
        while (pos < tokens.length && !isSym(")")) {
          names.push(expect().value);
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        expect("SYM", "=");
        var dex = parseExpr();
        if (isSym(";")) pos++;
        return { type: "destructureDecl", names: names, init: dex };
      }
      if (isSym("(")) {
        pos++;
        var tnames = [];
        while (pos < tokens.length && !isSym(")")) {
          var subT = tryParseType(pos);
          if (subT && tokens[subT.end] && tokens[subT.end].type === "ID") pos = subT.end;
          tnames.push(expect().value);
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        expect("SYM", "=");
        var tdex = parseExpr();
        if (isSym(";")) pos++;
        return { type: "destructureDecl", names: tnames, init: tdex };
      }

      var typeInfo = null;
      if (isKw("var")) {
        pos++;
      } else {
        typeInfo = tryParseType(pos);
        if (typeInfo) pos = typeInfo.end;
      }

      var decls = [];
      while (pos < tokens.length) {
        var name = expect().value;
        var init = null;
        if (isSym("=")) { pos++; init = parseExpr(); }
        decls.push({ type: "varDecl", name: name, typeInfo: typeInfo, init: init, isConst: isConst, mods: mods, line: varLine });
        if (isSym(",")) { pos++; continue; }
        break;
      }
      if (isSym(";")) pos++;
      return decls.length === 1 ? decls[0] : { type: "multiStmt", stmts: decls };
    }

    function looksLikeTupleDestructureAssign() {
      if (!isSym("(")) return false;
      var scan = pos + 1;
      var count = 0;
      while (scan < tokens.length && tokens[scan].value !== ")") {
        var subT = tryParseType(scan);
        if (subT && tokens[subT.end] && tokens[subT.end].type === "ID") scan = subT.end;
        if (!tokens[scan] || tokens[scan].type !== "ID") return false;
        scan++;
        count++;
        if (tokens[scan] && tokens[scan].value === ",") scan++;
        else break;
      }
      if (count < 2 || !tokens[scan] || tokens[scan].value !== ")") return false;
      return !!(tokens[scan + 1] && tokens[scan + 1].value === "=");
    }

    function parseStmt() {
      if (isSym(";")) { pos++; return { type: "noop" }; }
      if (isKw("using")) {
        pos++;
        if (isKw("static")) pos++;
        while (pos < tokens.length && !isSym(";")) pos++;
        if (isSym(";")) pos++;
        return { type: "noop" };
      }
      var mods = collectMods();
      if (isSym(";")) { pos++; return { type: "noop" }; }

      if (isKw("class") || isKw("record") || isKw("struct") || isKw("interface")) {
        return parseTypeDecl(mods);
      }
      if (isKw("enum")) {
        pos++;
        return parseEnumDecl(mods);
      }
      if (isKw("if")) return parseIfStmt();
      if (isKw("switch")) return parseSwitchStmt();
      if (isKw("for")) return parseFor();
      if (isKw("foreach")) return parseForeach();
      if (isKw("while")) return parseWhile();
      if (isKw("do")) return parseDoWhile();
      if (isKw("try")) return parseTryStmt();
      if (isKw("return")) {
        pos++;
        var rex = isSym(";") ? null : parseExpr();
        if (isSym(";")) pos++;
        return { type: "return", expr: rex };
      }
      if (isKw("throw")) {
        pos++;
        var tex = isSym(";") ? null : parseExpr();
        if (isSym(";")) pos++;
        return { type: "throw", expr: tex };
      }
      if (isKw("break")) { pos++; if (isSym(";")) pos++; return { type: "break" }; }
      if (isKw("continue")) { pos++; if (isSym(";")) pos++; return { type: "continue" }; }
      if (isSym("{")) {
        return { type: "blockStmt", body: parseBlock() };
      }

      if (looksLikeMethodHeader(pos)) {
        return parseMethodDecl(mods);
      }
      if (looksLikeVarDeclAt(pos) || looksLikeTupleDestructureAssign()) {
        return parseVarDecl(mods);
      }

      var ex = parseExpr();
      if (isSym(";")) pos++;
      return { type: "exprStmt", expr: ex };
    }

    function parseBaseList() {
      var bases = [];
      if (!isSym(":")) return bases;
      pos++;
      while (pos < tokens.length && !isSym("{") && !isSym(";") && !isId("where")) {
        var bt = tryParseType(pos);
        if (!bt) break;
        pos = bt.end;
        var args = null;
        if (isSym("(")) args = parseArgList();
        bases.push({ name: bt.base, fullName: bt.fullName, args: args });
        if (isSym(",")) pos++;
        else break;
      }
      return bases;
    }

    function parseTypeMember(typeName, isInterface) {
      var mmods = collectMods();
      if (isSym(";")) { pos++; return null; }
      if (isKw("class") || isKw("record") || isKw("struct") || isKw("interface")) {
        return { kind: "nested", decl: parseTypeDecl(mmods) };
      }
      if (isKw("enum")) {
        pos++;
        return { kind: "nested", decl: parseEnumDecl(mmods) };
      }
      // Constructor: TypeName(...)
      if (isId(typeName) && isSym("(", 1)) {
        pos++;
        var cparams = parseParamList();
        var delegate = null;
        if (isSym(":")) {
          pos++;
          var delKind = expect().value; // this or base
          var delArgs = parseArgList();
          delegate = { kind: delKind, args: delArgs };
        }
        var cbody = isSym("=>") ? (pos++, [{ type: "exprStmt", expr: parseExpr() }]) : (isSym("{") ? parseBlock() : []);
        if (isSym(";")) pos++;
        return { kind: "constructor", params: cparams, delegate: delegate, body: cbody, mods: mmods };
      }

      var memType = tryParseType(pos);
      if (!memType) { pos++; return null; }
      pos = memType.end;

      // Indexer: this[...]
      if (isKw("this") && isSym("[")) {
        pos++;
        skipBalanced("[", "]");
        if (isSym("{")) skipBalanced("{", "}");
        else if (isSym("=>")) { pos++; parseExpr(); if (isSym(";")) pos++; }
        return null;
      }

      var mname = expect().value;
      if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }

      // Method
      if (isSym("(")) {
        var params = parseParamList();
        skipWhereClauses();
        var body = null, exprBody = null;
        if (isSym("=>")) {
          pos++;
          exprBody = parseExpr();
          if (isSym(";")) pos++;
        } else if (isSym("{")) {
          body = parseBlock();
        } else if (isSym(";")) {
          pos++;
        }
        return {
          kind: "method",
          fn: { type: "funcDecl", name: mname, returnType: memType, params: params, body: body, exprBody: exprBody, mods: mmods }
        };
      }

      // Computed property: Type Prop => expr;
      if (isSym("=>")) {
        pos++;
        var gExpr = parseExpr();
        if (isSym(";")) pos++;
        return {
          kind: "prop",
          prop: { name: mname, typeInfo: memType, mods: mmods, isAuto: false, getter: { expr: gExpr }, setter: null, init: null }
        };
      }

      // Property with { get; set; } or custom accessors
      if (isSym("{")) {
        pos++;
        var hasGet = false, hasSet = false, customGet = null, customSet = null;
        while (pos < tokens.length && !isSym("}")) {
          collectMods();
          if (isId("get")) {
            pos++;
            hasGet = true;
            if (isSym("=>")) { pos++; customGet = { expr: parseExpr() }; if (isSym(";")) pos++; }
            else if (isSym("{")) customGet = { body: parseBlock() };
            else if (isSym(";")) pos++;
          } else if (isId("set") || isId("init")) {
            pos++;
            hasSet = true;
            if (isSym("=>")) { pos++; customSet = { body: [{ type: "exprStmt", expr: parseExpr() }] }; if (isSym(";")) pos++; }
            else if (isSym("{")) customSet = { body: parseBlock() };
            else if (isSym(";")) pos++;
          } else {
            pos++;
          }
        }
        expect("SYM", "}");
        var propInit = null;
        if (isSym("=")) { pos++; propInit = parseExpr(); if (isSym(";")) pos++; }
        return {
          kind: "prop",
          prop: {
            name: mname,
            typeInfo: memType,
            mods: mmods,
            isAuto: !customGet && !customSet,
            hasGet: hasGet,
            hasSet: hasSet,
            getter: customGet,
            setter: customSet,
            init: propInit
          }
        };
      }

      // Field(s): Type _a = 1, _b = 2;
      var fields = [];
      var fName = mname;
      while (true) {
        var fInit = null;
        if (isSym("=")) { pos++; fInit = parseExpr(); }
        fields.push({ kind: "field", field: { name: fName, typeInfo: memType, mods: mmods, init: fInit } });
        if (isSym(",")) { pos++; fName = expect().value; continue; }
        break;
      }
      if (isSym(";")) pos++;
      return fields.length === 1 ? fields[0] : { kind: "multi", items: fields };
    }

    function parseTypeDecl(mods) {
      var kind = tokens[pos++].value; // class | record | struct | interface
      var isRecord = kind === "record";
      var isStruct = kind === "struct";
      var isInterface = kind === "interface";
      if (isRecord) {
        if (isKw("struct")) { isStruct = true; pos++; }
        else if (isKw("class")) pos++;
      }
      var name = expect("ID").value;
      if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
      var primaryParams = isSym("(") ? parseParamList() : [];
      var bases = parseBaseList();
      skipWhereClauses();
      var members = [];
      if (isSym(";")) {
        pos++;
      } else if (isSym("{")) {
        pos++;
        while (pos < tokens.length && !isSym("}")) {
          var mem = parseTypeMember(name, isInterface);
          if (mem) {
            if (mem.kind === "multi") mem.items.forEach(function (it) { members.push(it); });
            else members.push(mem);
          }
        }
        expect("SYM", "}");
      }
      return {
        type: "typeDecl",
        name: name,
        isInterface: isInterface,
        isRecord: isRecord,
        isStruct: isStruct,
        isAbstract: !!mods.abstract,
        isStatic: !!mods.static,
        primaryParams: primaryParams,
        bases: bases,
        members: members
      };
    }

    function parseEnumDecl(mods) {
      var name = expect("ID").value;
      if (isSym(":")) { pos++; tryParseType(pos) && (pos = tryParseType(pos).end); }
      expect("SYM", "{");
      var entries = [];
      while (pos < tokens.length && !isSym("}")) {
        var ename = expect("ID").value;
        var eexpr = null;
        if (isSym("=")) { pos++; eexpr = parseExpr(); }
        entries.push({ name: ename, expr: eexpr });
        if (isSym(",")) pos++;
        else break;
      }
      expect("SYM", "}");
      if (isSym(";")) pos++;
      return { type: "enumDecl", name: name, entries: entries };
    }

    function parseIfStmt() {
      pos++; // if
      expect("SYM", "(");
      var cond = parseExpr();
      expect("SYM", ")");
      var thenB = isSym("{") ? parseBlock() : [parseStmt()];
      var elseB = null;
      if (isKw("else")) {
        pos++;
        elseB = isSym("{") ? parseBlock() : [parseStmt()];
      }
      return { type: "if", cond: cond, thenB: thenB, elseB: elseB };
    }

    function parseSwitchStmt() {
      pos++; // switch
      expect("SYM", "(");
      var subj = parseExpr();
      expect("SYM", ")");
      expect("SYM", "{");
      var sections = [];
      while (pos < tokens.length && !isSym("}")) {
        var labels = [];
        while (isKw("case") || isKw("default")) {
          if (isKw("default")) {
            pos++;
            expect("SYM", ":");
            labels.push({ isDefault: true });
          } else {
            pos++;
            var pat = parsePattern();
            var guard = null;
            if (isId("when")) { pos++; guard = parseExpr(); }
            expect("SYM", ":");
            labels.push({ isDefault: false, pattern: pat, guard: guard });
          }
        }
        var body = [];
        while (pos < tokens.length && !isSym("}") && !isKw("case") && !isKw("default")) {
          body.push(parseStmt());
        }
        sections.push({ labels: labels, body: body });
      }
      expect("SYM", "}");
      return { type: "switchStmt", subject: subj, sections: sections };
    }

    function parseFor() {
      pos++; // for
      expect("SYM", "(");
      var init = null;
      if (!isSym(";")) {
        if (looksLikeVarDeclAt(pos)) init = parseVarDecl({});
        else { init = { type: "exprStmt", expr: parseExpr() }; if (isSym(";")) pos++; }
      } else {
        pos++;
      }
      var cond = !isSym(";") ? parseExpr() : null;
      expect("SYM", ";");
      var updates = [];
      while (!isSym(")") && pos < tokens.length) {
        updates.push(parseExpr());
        if (isSym(",")) pos++;
        else break;
      }
      expect("SYM", ")");
      var body = isSym("{") ? parseBlock() : [parseStmt()];
      return { type: "for", init: init, cond: cond, updates: updates, body: body };
    }

    function parseForeach() {
      pos++; // foreach
      expect("SYM", "(");
      var pat;
      if (isKw("var") && isSym("(", 1)) {
        pos++; pos++;
        var names = [];
        while (pos < tokens.length && !isSym(")")) {
          names.push(expect().value);
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        pat = { tuple: names };
      } else if (isSym("(")) {
        pos++;
        var names2 = [];
        while (pos < tokens.length && !isSym(")")) {
          var subT = tryParseType(pos);
          if (subT && tokens[subT.end] && tokens[subT.end].type === "ID") pos = subT.end;
          names2.push(expect().value);
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        pat = { tuple: names2 };
      } else {
        if (isKw("var")) pos++;
        else {
          var tp = tryParseType(pos);
          if (tp && tokens[tp.end] && tokens[tp.end].type === "ID") pos = tp.end;
        }
        pat = { name: expect().value };
      }
      expect("KW", "in");
      var iter = parseExpr();
      expect("SYM", ")");
      var body = isSym("{") ? parseBlock() : [parseStmt()];
      return { type: "foreach", pat: pat, iter: iter, body: body };
    }

    function parseWhile() {
      pos++; // while
      expect("SYM", "(");
      var cond = parseExpr();
      expect("SYM", ")");
      var body = isSym("{") ? parseBlock() : [parseStmt()];
      return { type: "while", cond: cond, body: body };
    }

    function parseDoWhile() {
      pos++; // do
      var body = isSym("{") ? parseBlock() : [parseStmt()];
      expect("KW", "while");
      expect("SYM", "(");
      var cond = parseExpr();
      expect("SYM", ")");
      if (isSym(";")) pos++;
      return { type: "doWhile", cond: cond, body: body };
    }

    function parseTryStmt() {
      pos++; // try
      var tryB = parseBlock();
      var catches = [];
      var finallyB = null;
      while (isKw("catch")) {
        pos++;
        var errType = "Exception", errVar = null, guard = null;
        if (isSym("(")) {
          pos++;
          var tp = tryParseType(pos);
          if (tp) { errType = tp.base; pos = tp.end; }
          if (peek() && peek().type === "ID") errVar = tokens[pos++].value;
          expect("SYM", ")");
          if (isId("when")) {
            pos++;
            expect("SYM", "(");
            guard = parseExpr();
            expect("SYM", ")");
          }
        }
        catches.push({ errType: errType, errVar: errVar, guard: guard, block: parseBlock() });
      }
      if (isKw("finally")) {
        pos++;
        finallyB = parseBlock();
      }
      return { type: "try", tryB: tryB, catches: catches, finallyB: finallyB };
    }

    function parseArgList() {
      expect("SYM", "(");
      var args = [];
      while (pos < tokens.length && !isSym(")")) {
        var argName = null;
        if (peek() && (peek().type === "ID" || peek().type === "KW") && isSym(":", 1)) {
          argName = tokens[pos++].value;
          pos++; // :
        }
        var isOut = false, outDecl = false, outVarName = null;
        if (isKw("out")) {
          isOut = true;
          pos++;
          if (isKw("var")) {
            outDecl = true;
            pos++;
            outVarName = expect().value;
          } else {
            var otp = tryParseType(pos);
            if (otp && tokens[otp.end] && tokens[otp.end].type === "ID") {
              outDecl = true;
              pos = otp.end;
              outVarName = expect().value;
            } else {
              outVarName = expect().value;
            }
          }
          args.push({ name: argName, isOut: true, outDecl: outDecl, outVarName: outVarName, value: { type: "id", name: outVarName } });
        } else {
          if (isKw("ref")) pos++;
          var val = parseExpr();
          args.push({ name: argName, value: val });
        }
        if (isSym(",")) pos++;
      }
      expect("SYM", ")");
      return args;
    }

    // ---- Patterns ----
    function parsePattern() { return parseOrPattern(); }

    function parseOrPattern() {
      var left = parseAndPattern();
      while (isId("or")) {
        pos++;
        left = { kind: "or", left: left, right: parseAndPattern() };
      }
      return left;
    }

    function parseAndPattern() {
      var left = parseAtomicPattern();
      while (isId("and")) {
        pos++;
        left = { kind: "and", left: left, right: parseAtomicPattern() };
      }
      return left;
    }

    function parseAtomicPattern() {
      if (isId("not")) {
        pos++;
        return { kind: "not", inner: parseAtomicPattern() };
      }
      if (isSym("<") || isSym("<=") || isSym(">") || isSym(">=")) {
        var relOp = tokens[pos++].value;
        return { kind: "rel", op: relOp, right: parseAdd() };
      }
      if (isId("_")) { pos++; return { kind: "discard" }; }
      if (isKw("null")) { pos++; return { kind: "const", expr: { type: "lit", value: null } }; }
      if (isKw("true") || isKw("false")) {
        var bv = tokens[pos++].value === "true";
        return { kind: "const", expr: { type: "lit", value: bv } };
      }
      if (isSym("(")) {
        pos++;
        var items = [];
        while (pos < tokens.length && !isSym(")")) {
          items.push(parsePattern());
          if (isSym(",")) pos++;
          else break;
        }
        expect("SYM", ")");
        return items.length === 1 ? items[0] : { kind: "tuple", items: items };
      }
      if (isKw("var") && peek(1) && peek(1).type === "ID") {
        pos++;
        return { kind: "var", name: tokens[pos++].value };
      }
      // Type pattern: TypeName varName?
      var tp = tryParseType(pos);
      if (tp && tp.base !== "ValueTuple") {
        // Distinguish Enum.Member / constant vs Type pattern
        var nextTk = tokens[tp.end];
        var isConstChain = tp.fullName.indexOf(".") !== -1 && !classes[tp.base] && !PRIMITIVE_TYPES[tp.base];
        if (!isConstChain && (classes[tp.base] || PRIMITIVE_TYPES[tp.base] || (nextTk && nextTk.type === "ID") || (nextTk && nextTk.value === "{"))) {
          pos = tp.end;
          var bindName = null;
          if (peek() && peek().type === "ID" && !isId("when") && !isId("and") && !isId("or")) {
            bindName = tokens[pos++].value;
          }
          var propChecks = null;
          if (isSym("{")) propChecks = parsePropertyPattern();
          return { kind: "type", typeName: tp.base, bindName: bindName, propChecks: propChecks };
        }
      }
      if (isSym("{")) {
        return { kind: "type", typeName: null, bindName: null, propChecks: parsePropertyPattern() };
      }
      var cex = parseAdd();
      return { kind: "const", expr: cex };
    }

    function parsePropertyPattern() {
      expect("SYM", "{");
      var checks = [];
      while (pos < tokens.length && !isSym("}")) {
        var pname = expect().value;
        expect("SYM", ":");
        checks.push({ name: pname, pattern: parsePattern() });
        if (isSym(",")) pos++;
        else break;
      }
      expect("SYM", "}");
      return checks;
    }

    // ---- Expressions ----
    function parseExpr() { return parseLambdaOrAssign(); }

    function looksLikeParenLambda() {
      if (!isSym("(")) return false;
      var scan = pos + 1, d = 1;
      while (scan < tokens.length && d > 0) {
        if (tokens[scan].value === "(") d++;
        else if (tokens[scan].value === ")") d--;
        scan++;
      }
      return d === 0 && tokens[scan] && tokens[scan].value === "=>";
    }

    function parseLambdaOrAssign() {
      // x => expr | x => { ... }
      if (peek() && peek().type === "ID" && isSym("=>", 1)) {
        var pname = tokens[pos++].value;
        pos++; // =>
        return parseLambdaBody([{ name: pname }]);
      }
      // () => ... or (a, b) => ... or (int a, int b) => ...
      if (looksLikeParenLambda()) {
        pos++; // (
        var lparams = [];
        while (pos < tokens.length && !isSym(")")) {
          var subT = tryParseType(pos);
          if (subT && tokens[subT.end] && tokens[subT.end].type === "ID") pos = subT.end;
          lparams.push({ name: expect().value });
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        expect("SYM", "=>");
        return parseLambdaBody(lparams);
      }
      return parseAssign();
    }

    function parseLambdaBody(params) {
      if (isSym("{")) {
        return { type: "lambda", params: params, body: parseBlock(), expr: null };
      }
      return { type: "lambda", params: params, body: null, expr: parseExpr() };
    }

    function parseAssign() {
      var left = parseTernary();
      var ops = ["=", "+=", "-=", "*=", "/=", "%=", "??="];
      var t = peek();
      if (t && t.type === "SYM" && ops.indexOf(t.value) !== -1) {
        var op = tokens[pos++].value;
        var right = parseExpr();
        return { type: "assign", op: op, target: left, value: right };
      }
      return left;
    }

    function parseTernary() {
      var cond = parseNullCoalesce();
      if (isSym("?")) {
        pos++;
        var tExpr = parseExpr();
        expect("SYM", ":");
        var fExpr = parseExpr();
        return { type: "ternary", cond: cond, thenE: tExpr, elseE: fExpr };
      }
      return cond;
    }

    function parseNullCoalesce() {
      var left = parseOr();
      while (isSym("??")) {
        pos++;
        left = { type: "coalesce", left: left, right: parseOr() };
      }
      return left;
    }

    function parseOr() {
      var left = parseAnd();
      while (isSym("||")) { pos++; left = { type: "bin", op: "||", left: left, right: parseAnd() }; }
      return left;
    }

    function parseAnd() {
      var left = parseEq();
      while (isSym("&&")) { pos++; left = { type: "bin", op: "&&", left: left, right: parseEq() }; }
      return left;
    }

    function parseEq() {
      var left = parseCmp();
      while (isSym("==") || isSym("!=")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseCmp() };
      }
      return left;
    }

    function parseCmp() {
      var left = parseAdd();
      while (true) {
        if (isSym("<") || isSym("<=") || isSym(">") || isSym(">=")) {
          var op = tokens[pos++].value;
          left = { type: "bin", op: op, left: left, right: parseAdd() };
        } else if (isKw("is")) {
          pos++;
          var pat = parsePattern();
          left = { type: "isPat", expr: left, pattern: pat };
        } else if (isKw("as")) {
          pos++;
          var tp = tryParseType(pos);
          var tn = tp ? tp.base : expect().value;
          if (tp) pos = tp.end;
          left = { type: "asCast", expr: left, typeName: tn };
        } else {
          break;
        }
      }
      return left;
    }

    function parseAdd() {
      var left = parseMul();
      while (isSym("+") || isSym("-")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseMul() };
      }
      return left;
    }

    function parseMul() {
      var left = parseUnary();
      while (isSym("*") || isSym("/") || isSym("%")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseUnary() };
      }
      return left;
    }

    function looksLikeCast() {
      if (!isSym("(")) return null;
      var tp = tryParseType(pos + 1);
      if (!tp || !tokens[tp.end] || tokens[tp.end].value !== ")") return null;
      var after = tokens[tp.end + 1];
      if (!after) return null;
      // Ensure it is a known type or primitive, and followed by an operand start
      var isKnownType = !!PRIMITIVE_TYPES[tp.base] || !!classes[tp.base];
      if (!isKnownType) return null;
      var validAfter = (after.type === "ID" || after.type === "NUM" || after.type === "STR" || after.type === "ISTR" || after.value === "(" || after.value === "!" || (after.type === "KW" && (after.value === "this" || after.value === "null" || after.value === "true" || after.value === "false" || after.value === "new")));
      if (!validAfter) return null;
      return tp;
    }

    function parseUnary() {
      if (isSym("!") || isSym("-") || isSym("+") || isSym("++") || isSym("--")) {
        var op = tokens[pos++].value;
        return { type: "unary", op: op, expr: parseUnary() };
      }
      var castTp = looksLikeCast();
      if (castTp) {
        pos = castTp.end + 1;
        return { type: "cast", typeInfo: castTp, expr: parseUnary() };
      }
      return parseSwitchAndWith();
    }

    function parseSwitchAndWith() {
      var expr = parsePostfix();
      while (true) {
        if (isKw("switch") && isSym("{", 1)) {
          pos++; // switch
          expect("SYM", "{");
          var arms = [];
          while (pos < tokens.length && !isSym("}")) {
            var pat = parsePattern();
            var guard = null;
            if (isId("when")) { pos++; guard = parseExpr(); }
            expect("SYM", "=>");
            var valExpr = parseExpr();
            arms.push({ pattern: pat, guard: guard, expr: valExpr });
            if (isSym(",")) pos++;
          }
          expect("SYM", "}");
          expr = { type: "switchExpr", subject: expr, arms: arms };
          continue;
        }
        if (isKw("with") && isSym("{", 1)) {
          pos++; // with
          expect("SYM", "{");
          var updates = [];
          while (pos < tokens.length && !isSym("}")) {
            var fn = expect().value;
            expect("SYM", "=");
            var fv = parseExpr();
            updates.push({ name: fn, expr: fv });
            if (isSym(",")) pos++;
          }
          expect("SYM", "}");
          expr = { type: "withExpr", target: expr, updates: updates };
          continue;
        }
        break;
      }
      return expr;
    }

    function parsePostfix() {
      var expr = parsePrimary();
      var inSafeChain = false;
      while (pos < tokens.length) {
        if (isSym("?.") || isSym(".")) {
          var safe = tokens[pos++].value === "?.";
          if (safe) inSafeChain = true;
          var member = expect().value;
          if (isSym("<")) {
            var eg = looksLikeGeneric(pos);
            if (eg !== -1 && tokens[eg] && (tokens[eg].value === "(" || tokens[eg].value === ")")) {
              pos = eg;
            }
          }
          expr = { type: "member", obj: expr, name: member, safe: safe || inSafeChain };
          continue;
        }
        if (isSym("?[") || isSym("[")) {
          var safeIdx = tokens[pos++].value === "?[";
          if (safeIdx) inSafeChain = true;
          var idx = parseExpr();
          expect("SYM", "]");
          expr = { type: "index", obj: expr, index: idx, safe: safeIdx || inSafeChain };
          continue;
        }
        if (isSym("++") || isSym("--")) {
          expr = { type: "postInc", op: tokens[pos++].value, expr: expr };
          continue;
        }
        if (isSym("!")) {
          // Null-forgiving operator expr! (postfix only when not followed by '=')
          var nx = peek(1);
          if (!nx || nx.value === "." || nx.value === "?." || nx.value === "[" || nx.value === ";" || nx.value === ")" || nx.value === "," || nx.value === "]") {
            pos++;
            continue;
          }
        }
        if (isSym("(")) {
          var args = parseArgList();
          expr = { type: "call", callee: expr, args: args, safe: inSafeChain };
          continue;
        }
        break;
      }
      return expr;
    }

    function parseCollectionOrObjectInit() {
      expect("SYM", "{");
      var items = [];
      var isObjInit = false;
      var isDictKv = false;
      while (pos < tokens.length && !isSym("}")) {
        // Object initializer: Prop = Val
        if (peek() && peek().type === "ID" && isSym("=", 1)) {
          isObjInit = true;
          var pname = tokens[pos++].value;
          pos++; // =
          items.push({ prop: pname, value: parseExpr() });
        } else if (isSym("[")) {
          isDictKv = true;
          pos++;
          var dk = parseExpr();
          expect("SYM", "]");
          expect("SYM", "=");
          var dv = parseExpr();
          items.push({ key: dk, value: dv });
        } else if (isSym("{")) {
          isDictKv = true;
          pos++;
          var k2 = parseExpr();
          expect("SYM", ",");
          var v2 = parseExpr();
          expect("SYM", "}");
          items.push({ key: k2, value: v2 });
        } else {
          items.push({ value: parseExpr() });
        }
        if (isSym(",")) pos++;
        else break;
      }
      expect("SYM", "}");
      return { isObjInit: isObjInit, isDictKv: isDictKv, items: items };
    }

    function parseNewExpr() {
      pos++; // new
      // Implicit new() or new() { ... }
      if (isSym("(")) {
        var iargs = parseArgList();
        var iinit = isSym("{") ? parseCollectionOrObjectInit() : null;
        return { type: "newImplicit", args: iargs, init: iinit };
      }
      // Implicitly typed array: new[] { 1, 2, 3 }
      if (isSym("[") && isSym("]", 1)) {
        pos += 2;
        var ainit = parseCollectionOrObjectInit();
        return { type: "newArray", elemType: null, size: null, init: ainit };
      }
      var tp = tryParseType(pos);
      if (!tp) throw csErr("Expected type after 'new' near '" + (peek() ? peek().value : "EOF") + "'");
      pos = tp.end;
      // Sized array: new int[5]
      if (tp.isArray) {
        var initArr = isSym("{") ? parseCollectionOrObjectInit() : null;
        return { type: "newArray", elemType: tp.base, size: null, init: initArr };
      }
      if (isSym("[")) {
        pos++;
        var sz = parseExpr();
        expect("SYM", "]");
        return { type: "newArray", elemType: tp.base, size: sz, init: null };
      }
      var args = isSym("(") ? parseArgList() : [];
      var initBlock = isSym("{") ? parseCollectionOrObjectInit() : null;
      return { type: "newObj", typeInfo: tp, args: args, init: initBlock };
    }

    function parsePrimary() {
      var t = peek();
      if (!t) throw csErr("Unexpected end of input");
      if (t.type === "NUM") { pos++; return { type: "lit", value: t.value, isInt: t.isInt }; }
      if (t.type === "STR") { pos++; return { type: "lit", value: t.value }; }
      if (t.type === "ISTR") { pos++; return { type: "istr", parts: t.parts }; }
      if (t.type === "KW" && t.value === "true") { pos++; return { type: "lit", value: true }; }
      if (t.type === "KW" && t.value === "false") { pos++; return { type: "lit", value: false }; }
      if (t.type === "KW" && t.value === "null") { pos++; return { type: "lit", value: null }; }
      if (t.type === "KW" && t.value === "this") { pos++; return { type: "this" }; }
      if (t.type === "KW" && t.value === "base") { pos++; return { type: "base" }; }
      if (t.type === "KW" && t.value === "new") return parseNewExpr();
      if (t.type === "KW" && t.value === "throw") {
        pos++;
        return { type: "throwExpr", expr: parseExpr() };
      }
      if (t.type === "KW" && t.value === "nameof") {
        pos++;
        expect("SYM", "(");
        var parts = [expect().value];
        while (isSym(".")) { pos++; parts.push(expect().value); }
        expect("SYM", ")");
        return { type: "lit", value: parts[parts.length - 1] };
      }
      if (t.type === "KW" && t.value === "default") {
        pos++;
        if (isSym("(")) {
          pos++;
          var dtp = tryParseType(pos);
          if (dtp) pos = dtp.end;
          expect("SYM", ")");
          return { type: "defaultExpr", typeInfo: dtp };
        }
        return { type: "lit", value: null };
      }
      if (isSym("[")) {
        // C# 12 collection expression [1, 2, 3]
        pos++;
        var citems = [];
        while (pos < tokens.length && !isSym("]")) {
          citems.push(parseExpr());
          if (isSym(",")) pos++;
        }
        expect("SYM", "]");
        return { type: "collExpr", items: citems };
      }
      if (isSym("(")) {
        pos++;
        var first = null, namedFirst = null;
        if (peek() && peek().type === "ID" && isSym(":", 1)) {
          namedFirst = tokens[pos++].value;
          pos++;
        }
        first = parseExpr();
        if (isSym(",")) {
          var items = [first];
          var names = [namedFirst];
          while (isSym(",")) {
            pos++;
            var nName = null;
            if (peek() && peek().type === "ID" && isSym(":", 1)) {
              nName = tokens[pos++].value;
              pos++;
            }
            items.push(parseExpr());
            names.push(nName);
          }
          expect("SYM", ")");
          return { type: "tupleLit", items: items, names: names };
        }
        expect("SYM", ")");
        return first;
      }
      if (t.type === "ID" || (t.type === "KW" && PRIMITIVE_TYPES[t.value])) {
        pos++;
        return { type: "id", name: t.value };
      }
      throw csErr("Unexpected token '" + t.value + "' on line " + t.line);
    }

    return { topLevel: parseTopLevel, expr: parseExpr };
  }

  // ---- Runtime ----
  var classes = {};
  var globalScope = { parent: null, vars: {}, consts: {}, varTypes: {}, thisObj: null };
  var stepCounter = 0;
  var currentCaughtError = null;

  function tick() {
    stepCounter++;
    if (stepCounter > 500000) throw csErr("Execution step limit exceeded (possible infinite loop)");
  }

  function newScope(parent, thisObj, staticClass) {
    return { parent: parent, vars: {}, consts: {}, varTypes: {}, thisObj: thisObj !== undefined ? thisObj : null, staticClass: staticClass || null };
  }

  function tryReadInstanceMember(inst, name) {
    if (!inst || !inst.__csInstance) return { found: false };
    var c = inst.__class;
    while (c) {
      if (c.getters && c.getters[name]) return { found: true, value: c.getters[name](inst) };
      if (c.methods && c.methods[name]) return { found: true, value: bindMethod(inst, c.methods[name]) };
      if (c.staticMethods && c.staticMethods[name]) return { found: true, value: c.staticMethods[name] };
      if (c.staticProps && Object.prototype.hasOwnProperty.call(c.staticProps, name)) return { found: true, value: c.staticProps[name] };
      c = c.superClass;
    }
    if (Object.prototype.hasOwnProperty.call(inst.fields, name)) {
      return { found: true, value: inst.fields[name] };
    }
    return { found: false };
  }

  function tryWriteInstanceMember(inst, name, val) {
    if (!inst || !inst.__csInstance) return false;
    var c = inst.__class;
    while (c) {
      if (c.setters && c.setters[name]) {
        c.setters[name](inst, val);
        return true;
      }
      c = c.superClass;
    }
    if (Object.prototype.hasOwnProperty.call(inst.fields, name)) {
      inst.fields[name] = cloneIfStruct(val);
      return true;
    }
    return false;
  }

  function bindMethod(inst, fn) {
    return function (callArgs) {
      return fn(callArgs, inst);
    };
  }

  function resolveThis(scope) {
    var cur = scope;
    while (cur) {
      if (cur.thisObj) return cur.thisObj;
      cur = cur.parent;
    }
    return null;
  }

  function readVar(scope, name) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) return cur.vars[name];
      if (cur.thisObj) {
        var r = tryReadInstanceMember(cur.thisObj, name);
        if (r.found) return r.value;
        var sc0 = cur.thisObj.__class;
        while (sc0) {
          if (sc0.staticMethods && sc0.staticMethods[name]) return sc0.staticMethods[name];
          if (sc0.staticGetters && sc0.staticGetters[name]) return sc0.staticGetters[name]();
          if (sc0.staticProps && Object.prototype.hasOwnProperty.call(sc0.staticProps, name)) return sc0.staticProps[name];
          sc0 = sc0.superClass;
        }
      }
      if (cur.staticClass) {
        var sc = cur.staticClass;
        while (sc) {
          if (sc.staticMethods && sc.staticMethods[name]) return sc.staticMethods[name];
          if (sc.staticGetters && sc.staticGetters[name]) return sc.staticGetters[name]();
          if (sc.staticProps && Object.prototype.hasOwnProperty.call(sc.staticProps, name)) return sc.staticProps[name];
          sc = sc.superClass;
        }
      }
      cur = cur.parent;
    }
    throw csErr("The name '" + name + "' does not exist in the current context");
  }

  function readVarType(scope, name) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.varTypes, name)) return cur.varTypes[name];
      cur = cur.parent;
    }
    return null;
  }

  function writeVar(scope, name, val) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) {
        if (cur.consts[name]) throw csErr("Cannot assign to constant '" + name + "'");
        cur.vars[name] = cloneIfStruct(val);
        return;
      }
      if (cur.thisObj) {
        if (tryWriteInstanceMember(cur.thisObj, name, val)) return;
        var sc0 = cur.thisObj.__class;
        if (sc0 && sc0.staticProps && Object.prototype.hasOwnProperty.call(sc0.staticProps, name)) {
          sc0.staticProps[name] = cloneIfStruct(val);
          return;
        }
      }
      if (cur.staticClass && cur.staticClass.staticProps && Object.prototype.hasOwnProperty.call(cur.staticClass.staticProps, name)) {
        cur.staticClass.staticProps[name] = cloneIfStruct(val);
        return;
      }
      cur = cur.parent;
    }
    throw csErr("The name '" + name + "' does not exist in the current context");
  }

  function isFloatExpr(node, scope) {
    if (!node) return false;
    if (node.type === "lit") return typeof node.value === "number" && node.isInt === false;
    if (node.type === "cast") return !!(node.typeInfo && node.typeInfo.isFloat);
    if (node.type === "id") {
      var vt = readVarType(scope, node.name);
      return !!(vt && vt.isFloat);
    }
    if (node.type === "bin") return isFloatExpr(node.left, scope) || isFloatExpr(node.right, scope);
    if (node.type === "unary") return isFloatExpr(node.expr, scope);
    return false;
  }

  function defaultValForType(tp) {
    if (!tp || tp.isNullable) return null;
    if (tp.base === "int" || tp.base === "long" || tp.base === "short" || tp.base === "byte" || tp.base === "double" || tp.base === "float" || tp.base === "decimal") return 0;
    if (tp.base === "bool") return false;
    if (tp.base === "char") return "\0";
    return null;
  }

  function typeTagOf(v) {
    if (isNullish(v)) return "null";
    if (typeof v === "boolean") return "bool";
    if (typeof v === "number") return Number.isInteger(v) ? "int" : "double";
    if (typeof v === "string") return "string";
    if (v.__csList) return "List";
    if (v.__csArray) return "Array";
    if (v.__csSet) return "HashSet";
    if (v.__csDict) return "Dictionary";
    if (v.__csTuple) return "ValueTuple";
    if (v.__csEnum) return v.enumName;
    if (v.__csInstance) return v.__class.name;
    if (v.__csError) return v.typeName || "Exception";
    return "object";
  }

  function isTypeMatch(v, typeName) {
    if (!typeName) return !isNullish(v);
    if (typeName === "object" || typeName === "Object") return !isNullish(v);
    if (isNullish(v)) return false;
    if (typeName === "string" || typeName === "String") return typeof v === "string";
    if (typeName === "int" || typeName === "Int32" || typeName === "long" || typeName === "Int64") return typeof v === "number" && Number.isInteger(v);
    if (typeName === "double" || typeName === "Double" || typeName === "float" || typeName === "Single" || typeName === "decimal" || typeName === "Decimal") return typeof v === "number";
    if (typeName === "bool" || typeName === "Boolean") return typeof v === "boolean";
    if (typeName === "char" || typeName === "Char") return typeof v === "string" && v.length === 1;
    if (typeName === "List") return !!v.__csList;
    if (typeName === "HashSet") return !!v.__csSet;
    if (typeName === "Dictionary") return !!v.__csDict;
    if (v.__csEnum) return v.enumName === typeName;
    if (v.__csInstance) {
      var c = v.__class;
      while (c) {
        if (c.name === typeName) return true;
        if (c.interfaces && c.interfaces.indexOf(typeName) !== -1) return true;
        c = c.superClass;
      }
      return false;
    }
    if (v.__csError) {
      var ec = classes[v.typeName];
      if (ec) {
        var cur = ec;
        while (cur) {
          if (cur.name === typeName) return true;
          cur = cur.superClass;
        }
      }
      return v.typeName === typeName || typeName === "Exception";
    }
    return false;
  }

  function matchPattern(val, pat, scope, bindScope) {
    if (!pat) return true;
    if (pat.kind === "discard") return true;
    if (pat.kind === "var") {
      if (bindScope) { bindScope.vars[pat.name] = val; }
      return true;
    }
    if (pat.kind === "not") {
      return !matchPattern(val, pat.inner, scope, null);
    }
    if (pat.kind === "and") {
      return matchPattern(val, pat.left, scope, bindScope) && matchPattern(val, pat.right, scope, bindScope);
    }
    if (pat.kind === "or") {
      return matchPattern(val, pat.left, scope, bindScope) || matchPattern(val, pat.right, scope, bindScope);
    }
    if (pat.kind === "rel") {
      if (typeof val !== "number") return false;
      var rhs = evalExpr(pat.right, scope);
      if (pat.op === "<") return val < rhs;
      if (pat.op === "<=") return val <= rhs;
      if (pat.op === ">") return val > rhs;
      if (pat.op === ">=") return val >= rhs;
      return false;
    }
    if (pat.kind === "const") {
      var cv = evalExpr(pat.expr, scope);
      if (cv === null) return isNullish(val);
      return deepEqual(val, cv);
    }
    if (pat.kind === "tuple") {
      var items = val && val.__csTuple ? val.items : (Array.isArray(val) ? val : null);
      if (!items || items.length !== pat.items.length) return false;
      for (var i = 0; i < pat.items.length; i++) {
        if (!matchPattern(items[i], pat.items[i], scope, bindScope)) return false;
      }
      return true;
    }
    if (pat.kind === "type") {
      if (pat.typeName && !isTypeMatch(val, pat.typeName)) return false;
      if (!pat.typeName && isNullish(val)) return false;
      if (pat.propChecks) {
        for (var pi = 0; pi < pat.propChecks.length; pi++) {
          var pc = pat.propChecks[pi];
          var pv = readProperty(val, pc.name);
          if (!matchPattern(pv, pc.pattern, scope, bindScope)) return false;
        }
      }
      if (pat.bindName && bindScope) {
        bindScope.vars[pat.bindName] = val;
      }
      return true;
    }
    return false;
  }

  function buildArgs(callArgs) {
    if (callArgs && callArgs.__csArgs) return callArgs;
    return { __csArgs: true, pos: callArgs || [], named: {}, outs: [] };
  }

  function evalCallArgs(argNodes, scope) {
    var posArgs = [], named = {}, outs = [];
    for (var i = 0; i < argNodes.length; i++) {
      var a = argNodes[i];
      if (a.isOut) {
        var setter = (function (argInfo) {
          return function (val) {
            if (argInfo.outDecl) {
              scope.vars[argInfo.outVarName] = val;
            } else {
              writeVar(scope, argInfo.outVarName, val);
            }
          };
        })(a);
        outs.push(setter);
        posArgs.push({ __csOutSetter: setter });
      } else {
        var val = evalExpr(a.value, scope);
        if (a.name) named[a.name] = val;
        else posArgs.push(val);
      }
    }
    return { __csArgs: true, pos: posArgs, named: named, outs: outs };
  }

  function invokeCallable(fn, argsObj, receiver) {
    if (typeof fn !== "function") throw csErr("Value is not callable");
    return fn(buildArgs(argsObj), receiver);
  }

  function bindParams(params, argsObj, scope, declScope) {
    var posIdx = 0;
    for (var i = 0; i < params.length; i++) {
      var p = params[i];
      if (p.isParams) {
        var rest = [];
        if (posIdx < argsObj.pos.length && argsObj.pos.length === posIdx + 1 && argsObj.pos[posIdx] && argsObj.pos[posIdx].__csArray) {
          rest = argsObj.pos[posIdx].items.slice();
        } else {
          rest = argsObj.pos.slice(posIdx);
        }
        scope.vars[p.name] = makeArray(rest);
        if (p.typeInfo) scope.varTypes[p.name] = p.typeInfo;
        posIdx = argsObj.pos.length;
        continue;
      }
      var hasNamed = Object.prototype.hasOwnProperty.call(argsObj.named, p.name);
      var val;
      if (hasNamed) val = argsObj.named[p.name];
      else if (posIdx < argsObj.pos.length) val = argsObj.pos[posIdx++];
      else if (p.def) val = evalExpr(p.def, declScope || scope);
      else val = defaultValForType(p.typeInfo);
      scope.vars[p.name] = cloneIfStruct(val);
      if (p.typeInfo) scope.varTypes[p.name] = p.typeInfo;
    }
  }

  function attachTupleNames(val, retType) {
    if (val && val.__csTuple && retType && retType.tupleNames && retType.tupleNames.length === val.items.length) {
      var merged = val.names.slice();
      for (var i = 0; i < retType.tupleNames.length; i++) {
        if (!merged[i] && retType.tupleNames[i]) merged[i] = retType.tupleNames[i];
      }
      return makeTuple(val.items, merged);
    }
    return val;
  }

  function makeCsFunction(fnNode, closureScope, ownerClass) {
    var fn = function (argsObj, receiver) {
      var fs = newScope(closureScope, receiver !== undefined ? receiver : null, ownerClass);
      bindParams(fnNode.params || [], buildArgs(argsObj), fs, receiver ? fs : closureScope);
      try {
        if (fnNode.exprBody) {
          return attachTupleNames(evalExpr(fnNode.exprBody, fs), fnNode.returnType);
        }
        var res = evalStmts(fnNode.body || [], fs);
        if (res && res.__signal === "return") return attachTupleNames(res.value, fnNode.returnType);
      } catch (sig) {
        if (sig && sig.__signal === "return") return attachTupleNames(sig.value, fnNode.returnType);
        throw sig;
      }
      return undefined;
    };
    fn.__paramCount = (fnNode.params || []).length;
    fn.__fnNode = fnNode;
    return fn;
  }

  function makeLambdaFn(lamNode, closureScope) {
    return function (argsObj, receiver) {
      var ls = newScope(closureScope, receiver !== undefined ? receiver : null);
      var a = buildArgs(argsObj);
      for (var i = 0; i < lamNode.params.length; i++) {
        ls.vars[lamNode.params[i].name] = a.pos[i];
      }
      if (lamNode.expr) return evalExpr(lamNode.expr, ls);
      var res = evalStmts(lamNode.body || [], ls);
      if (res && res.__signal === "return") return res.value;
      return undefined;
    };
  }

  function assignDestructure(scope, names, val) {
    var parts = [];
    if (val && val.__csTuple) parts = val.items;
    else if (val && val.__csKvp) parts = [val.Key, val.Value];
    else if (val && val.__csInstance && val.__class.recordFields && val.__class.recordFields.length) {
      parts = val.__class.recordFields.map(function (f) { return val.fields[f]; });
    }
    for (var i = 0; i < names.length; i++) {
      if (names[i] !== "_") scope.vars[names[i]] = parts[i];
    }
  }

  function wireToString(inst) {
    var toStr = tryReadInstanceMember(inst, "ToString");
    if (toStr.found && typeof toStr.value === "function") {
      inst.__syncToString = function () { return toStr.value(buildArgs([])); };
    }
  }

  function initTypeMembers(cls, members, declScope) {
    for (var i = 0; i < members.length; i++) {
      var m = members[i];
      if (m.kind === "method") {
        var fn = makeCsFunction(m.fn, declScope, cls);
        if (m.fn.mods && m.fn.mods.static) cls.staticMethods[m.fn.name] = fn;
        else cls.methods[m.fn.name] = fn;
      } else if (m.kind === "prop") {
        (function (prop) {
          if (prop.mods && prop.mods.static) {
            cls.staticPropDefs.push(prop);
            if (prop.getter) {
              cls.staticGetters[prop.name] = function () {
                var gs = newScope(declScope, null, cls);
                if (prop.getter.expr) return evalExpr(prop.getter.expr, gs);
                var r = evalStmts(prop.getter.body || [], gs);
                return r && r.__signal === "return" ? r.value : undefined;
              };
            } else {
              cls.staticProps[prop.name] = prop.init ? evalExpr(prop.init, declScope, prop.typeInfo) : defaultValForType(prop.typeInfo);
            }
            return;
          }
          cls.props.push(prop);
          if (prop.getter) {
            cls.getters[prop.name] = function (inst) {
              var gs = newScope(declScope, inst);
              if (prop.getter.expr) return evalExpr(prop.getter.expr, gs);
              var r = evalStmts(prop.getter.body || [], gs);
              return r && r.__signal === "return" ? r.value : undefined;
            };
          }
          if (prop.setter) {
            cls.setters[prop.name] = function (inst, newVal) {
              var ss = newScope(declScope, inst);
              ss.vars["value"] = newVal;
              evalStmts(prop.setter.body || [], ss);
            };
          }
        })(m.prop);
      } else if (m.kind === "field") {
        if (m.field.mods && (m.field.mods.static || m.field.mods.const)) {
          cls.staticProps[m.field.name] = m.field.init ? evalExpr(m.field.init, declScope, m.field.typeInfo) : defaultValForType(m.field.typeInfo);
        } else {
          cls.fields.push(m.field);
        }
      } else if (m.kind === "constructor") {
        cls.constructors.push(m);
      } else if (m.kind === "nested") {
        var nestedVal = evalTypeDecl(m.decl, declScope);
        cls.nested[m.decl.name] = nestedVal;
      }
    }
  }

  function instantiateType(cls, argsObj) {
    if (cls.isInterface || cls.isAbstract) {
      throw csErr("Cannot create an instance of " + (cls.isInterface ? "interface " : "abstract class ") + cls.name);
    }
    var inst = { __csInstance: true, __class: cls, fields: {} };

    function initClassChain(c, cArgs) {
      var ctorScope = newScope(c.declScope, inst);

      // Primary constructor params (records or C# 12 classes)
      if (c.primaryParams && c.primaryParams.length) {
        bindParams(c.primaryParams, cArgs, ctorScope, c.declScope);
        c.primaryParams.forEach(function (p) {
          inst.fields[p.name] = ctorScope.vars[p.name];
        });
      }

      // Base class constructor via : base(...) on class header or matching constructor
      var chosenCtor = null;
      if (c.constructors && c.constructors.length) {
        var aLen = cArgs.pos.length;
        chosenCtor = c.constructors.find(function (ct) { return ct.params.length === aLen; }) || c.constructors[0];
        if (chosenCtor) {
          bindParams(chosenCtor.params, cArgs, ctorScope, c.declScope);
        }
      }

      if (c.superClass) {
        var superArgs = buildArgs([]);
        if (chosenCtor && chosenCtor.delegate && chosenCtor.delegate.kind === "base") {
          superArgs = evalCallArgs(chosenCtor.delegate.args, ctorScope);
        } else {
          var baseEntry = (c.bases || []).find(function (b) { return classes[b.name] && !classes[b.name].isInterface && b.args !== null; });
          if (baseEntry) superArgs = evalCallArgs(baseEntry.args, ctorScope);
        }
        initClassChain(c.superClass, superArgs);
      }

      // Initialize instance fields and auto-properties
      for (var fi = 0; fi < c.fields.length; fi++) {
        var fl = c.fields[fi];
        inst.fields[fl.name] = fl.init ? evalExpr(fl.init, ctorScope, fl.typeInfo) : defaultValForType(fl.typeInfo);
      }
      for (var pi = 0; pi < c.props.length; pi++) {
        var pr = c.props[pi];
        if (!pr.getter) {
          inst.fields[pr.name] = pr.init ? evalExpr(pr.init, ctorScope, pr.typeInfo) : defaultValForType(pr.typeInfo);
        }
      }

      if (chosenCtor) {
        if (chosenCtor.delegate && chosenCtor.delegate.kind === "this") {
          var thisArgs = evalCallArgs(chosenCtor.delegate.args, ctorScope);
          var targetCtor = c.constructors.find(function (ct) { return ct !== chosenCtor && ct.params.length === thisArgs.pos.length; });
          if (targetCtor) {
            var ts = newScope(c.declScope, inst);
            bindParams(targetCtor.params, thisArgs, ts, c.declScope);
            evalStmts(targetCtor.body || [], ts);
          }
        }
        evalStmts(chosenCtor.body || [], ctorScope);
      }
    }

    initClassChain(cls, argsObj);
    wireToString(inst);
    return inst;
  }

  function makeTypeConstructor(cls) {
    var fn = function (argsObj) {
      return instantiateType(cls, buildArgs(argsObj));
    };
    fn.__csClass = cls;
    return fn;
  }

  function evalTypeDecl(node, scope) {
    if (node.type === "typeDecl") {
      var cls = {
        name: node.name,
        isInterface: node.isInterface,
        isRecord: node.isRecord,
        isStruct: node.isStruct,
        isValueEq: node.isRecord || node.isStruct,
        isAbstract: node.isAbstract,
        isStatic: node.isStatic,
        primaryParams: node.primaryParams || [],
        recordFields: node.isRecord ? (node.primaryParams || []).map(function (p) { return p.name; }) : [],
        bases: node.bases || [],
        superClass: null,
        interfaces: [],
        methods: {},
        staticMethods: {},
        getters: {},
        staticGetters: {},
        setters: {},
        props: [],
        staticProps: {},
        staticPropDefs: [],
        fields: [],
        constructors: [],
        nested: {},
        declScope: scope
      };
      (node.bases || []).forEach(function (b) {
        var base = classes[b.name];
        if (base) {
          if (base.isInterface) cls.interfaces.push(base.name);
          else if (!cls.superClass) cls.superClass = base;
        }
      });
      classes[node.name] = cls;
      // Inherit default interface methods if not overridden
      cls.interfaces.forEach(function (iname) {
        var icls = classes[iname];
        if (icls) {
          Object.keys(icls.methods).forEach(function (mn) {
            if (!cls.methods[mn]) cls.methods[mn] = icls.methods[mn];
          });
        }
      });
      initTypeMembers(cls, node.members || [], scope);
      var ctor = makeTypeConstructor(cls);
      scope.vars[node.name] = ctor;
      scope.consts[node.name] = true;
      return ctor;
    }
    if (node.type === "enumDecl") {
      var nextOrd = 0;
      var enumValues = [];
      var enumObj = {
        __csEnumType: true,
        name: node.name,
        values: enumValues,
        byValue: {}
      };
      node.entries.forEach(function (ent) {
        var valNum = ent.expr ? evalExpr(ent.expr, scope) : nextOrd;
        nextOrd = valNum + 1;
        var eInst = { __csEnum: true, enumName: node.name, name: ent.name, value: valNum };
        enumValues.push(eInst);
        enumObj[ent.name] = eInst;
        enumObj.byValue[valNum] = eInst;
      });
      classes[node.name] = { name: node.name, isEnum: true, enumObj: enumObj };
      scope.vars[node.name] = enumObj;
      scope.consts[node.name] = true;
      return enumObj;
    }
    return null;
  }

  function applyObjectInit(obj, initBlock, scope, elemTypeInfo) {
    if (!initBlock) return obj;
    if (initBlock.isObjInit) {
      initBlock.items.forEach(function (it) {
        var v = evalExpr(it.value, scope);
        if (!tryWriteInstanceMember(obj, it.prop, v)) {
          obj.fields[it.prop] = v;
        }
      });
      return obj;
    }
    if (obj.__csList) {
      initBlock.items.forEach(function (it) { obj.items.push(evalExpr(it.value, scope, elemTypeInfo)); });
      return obj;
    }
    if (obj.__csSet) {
      initBlock.items.forEach(function (it) {
        var v = evalExpr(it.value, scope, elemTypeInfo);
        if (!obj.items.some(function (x) { return deepEqual(x, v); })) obj.items.push(v);
      });
      return obj;
    }
    if (obj.__csDict) {
      initBlock.items.forEach(function (it) {
        var k = evalExpr(it.key, scope), v = evalExpr(it.value, scope);
        var found = obj.entries.find(function (e) { return deepEqual(e[0], k); });
        if (found) found[1] = v;
        else obj.entries.push([k, v]);
      });
      return obj;
    }
    return obj;
  }

  function createTypeInstanceByInfo(tp, argsObj, initBlock, scope) {
    var base = tp.base;
    if (base === "List") {
      var listItems = [];
      if (argsObj.pos.length === 1 && (argsObj.pos[0].__csList || argsObj.pos[0].__csArray || argsObj.pos[0].__csSet)) {
        listItems = toSeq(argsObj.pos[0]);
      }
      return applyObjectInit(makeList(listItems), initBlock, scope, tp.elemTypeInfo);
    }
    if (base === "HashSet") {
      var setItems = [];
      if (argsObj.pos.length === 1) setItems = toSeq(argsObj.pos[0]);
      return applyObjectInit(makeSet(setItems), initBlock, scope, tp.elemTypeInfo);
    }
    if (base === "Dictionary") {
      return applyObjectInit(makeDict([]), initBlock, scope);
    }
    var cls = classes[base];
    if (!cls) throw csErr("The type or namespace name '" + base + "' could not be found");
    var inst = instantiateType(cls, argsObj);
    return applyObjectInit(inst, initBlock, scope);
  }

  // ---- LINQ & Built-in Methods ----
  function callLinqOrCollectionMethod(seq, obj, name, argsObj) {
    var args = argsObj.pos;
    if (name === "Where") {
      return makeList(seq.filter(function (x, i) { return !!invokeCallable(args[0], [x, i]); }));
    }
    if (name === "Select") {
      return makeList(seq.map(function (x, i) { return invokeCallable(args[0], [x, i]); }));
    }
    if (name === "SelectMany") {
      var sm = [];
      seq.forEach(function (x) {
        toSeq(invokeCallable(args[0], [x])).forEach(function (y) { sm.push(y); });
      });
      return makeList(sm);
    }
    if (name === "OrderBy") {
      return makeList(seq.slice().sort(function (a, b) {
        var ka = invokeCallable(args[0], [a]), kb = invokeCallable(args[0], [b]);
        return ka < kb ? -1 : ka > kb ? 1 : 0;
      }));
    }
    if (name === "OrderByDescending") {
      return makeList(seq.slice().sort(function (a, b) {
        var ka = invokeCallable(args[0], [a]), kb = invokeCallable(args[0], [b]);
        return ka > kb ? -1 : ka < kb ? 1 : 0;
      }));
    }
    if (name === "First") {
      var fList = args[0] ? seq.filter(function (x) { return !!invokeCallable(args[0], [x]); }) : seq;
      if (!fList.length) throw csErr("Sequence contains no matching element", "InvalidOperationException");
      return fList[0];
    }
    if (name === "FirstOrDefault") {
      var pred = typeof args[0] === "function" ? args[0] : null;
      var defVal = pred ? (args.length > 1 ? args[1] : null) : (args.length > 0 ? args[0] : null);
      for (var fi = 0; fi < seq.length; fi++) {
        if (!pred || invokeCallable(pred, [seq[fi]])) return seq[fi];
      }
      if (defVal === null && seq.length && typeof seq[0] === "number") return 0;
      if (defVal === null && seq.length && typeof seq[0] === "boolean") return false;
      return defVal;
    }
    if (name === "Last") {
      var lList = args[0] ? seq.filter(function (x) { return !!invokeCallable(args[0], [x]); }) : seq;
      if (!lList.length) throw csErr("Sequence contains no matching element", "InvalidOperationException");
      return lList[lList.length - 1];
    }
    if (name === "LastOrDefault") {
      var lPred = typeof args[0] === "function" ? args[0] : null;
      var lOut = lPred ? seq.filter(function (x) { return !!invokeCallable(lPred, [x]); }) : seq;
      return lOut.length ? lOut[lOut.length - 1] : null;
    }
    if (name === "Any") {
      return args[0] ? seq.some(function (x) { return !!invokeCallable(args[0], [x]); }) : seq.length > 0;
    }
    if (name === "All") {
      return seq.every(function (x) { return !!invokeCallable(args[0], [x]); });
    }
    if (name === "Count") {
      return args[0] ? seq.filter(function (x) { return !!invokeCallable(args[0], [x]); }).length : seq.length;
    }
    if (name === "Sum") {
      if (args[0]) return seq.reduce(function (a, x) { return a + invokeCallable(args[0], [x]); }, 0);
      return seq.reduce(function (a, b) { return a + b; }, 0);
    }
    if (name === "Average") {
      if (!seq.length) throw csErr("Sequence contains no elements", "InvalidOperationException");
      var s = args[0] ? seq.reduce(function (a, x) { return a + invokeCallable(args[0], [x]); }, 0) : seq.reduce(function (a, b) { return a + b; }, 0);
      return s / seq.length;
    }
    if (name === "Min") {
      if (!seq.length) throw csErr("Sequence contains no elements", "InvalidOperationException");
      var mVals = args[0] ? seq.map(function (x) { return invokeCallable(args[0], [x]); }) : seq;
      return mVals.reduce(function (a, b) { return b < a ? b : a; });
    }
    if (name === "Max") {
      if (!seq.length) throw csErr("Sequence contains no elements", "InvalidOperationException");
      var xVals = args[0] ? seq.map(function (x) { return invokeCallable(args[0], [x]); }) : seq;
      return xVals.reduce(function (a, b) { return b > a ? b : a; });
    }
    if (name === "Aggregate") {
      if (args.length === 1) {
        if (!seq.length) throw csErr("Sequence contains no elements", "InvalidOperationException");
        var acc = seq[0];
        for (var ai = 1; ai < seq.length; ai++) acc = invokeCallable(args[0], [acc, seq[ai]]);
        return acc;
      }
      var acc2 = args[0];
      for (var aj = 0; aj < seq.length; aj++) acc2 = invokeCallable(args[1], [acc2, seq[aj]]);
      return args.length >= 3 ? invokeCallable(args[2], [acc2]) : acc2;
    }
    if (name === "GroupBy") {
      var groups = [];
      seq.forEach(function (x) {
        var k = invokeCallable(args[0], [x]);
        var g = groups.find(function (gr) { return deepEqual(gr.Key, k); });
        if (g) g.items.push(x);
        else groups.push({ __csGrouping: true, Key: k, items: [x] });
      });
      return makeList(groups);
    }
    if (name === "Distinct") {
      return makeList(makeSet(seq).items);
    }
    if (name === "DistinctBy") {
      var seen = [], dOut = [];
      seq.forEach(function (x) {
        var k = invokeCallable(args[0], [x]);
        if (!seen.some(function (s) { return deepEqual(s, k); })) { seen.push(k); dOut.push(x); }
      });
      return makeList(dOut);
    }
    if (name === "Take") return makeList(seq.slice(0, args[0]));
    if (name === "Skip") return makeList(seq.slice(args[0]));
    if (name === "Reverse") {
      if (obj && obj.__csList && args.length === 0) { obj.items.reverse(); return undefined; }
      return makeList(seq.slice().reverse());
    }
    if (name === "Contains") {
      return seq.some(function (x) { return deepEqual(x, args[0]); });
    }
    if (name === "ToList") return makeList(seq);
    if (name === "ToArray") return makeArray(seq);
    if (name === "ToHashSet") return makeSet(seq);
    if (name === "SequenceEqual") {
      var oSeq = toSeq(args[0]);
      if (seq.length !== oSeq.length) return false;
      for (var sqi = 0; sqi < seq.length; sqi++) {
        if (!deepEqual(seq[sqi], oSeq[sqi])) return false;
      }
      return true;
    }
    if (name === "ToDictionary") {
      var pairs = seq.map(function (x) {
        var k = invokeCallable(args[0], [x]);
        var v = args[1] ? invokeCallable(args[1], [x]) : x;
        return [k, v];
      });
      return makeDict(pairs);
    }
    return { __notHandled: true };
  }

  function callBuiltinMethod(obj, name, argsObj, scope) {
    var args = argsObj.pos;
    if (isNullish(obj)) throw csErr("Object reference not set to an instance of an object.", "NullReferenceException");

    if (obj && obj.__csInstance) {
      var mem = tryReadInstanceMember(obj, name);
      if (mem.found && typeof mem.value === "function") return mem.value(argsObj);
    }

    if (name === "ToString") {
      if (typeof obj === "number" && args.length > 0) return fmtFormat(obj, String(args[0]));
      return fmtVal(obj);
    }
    if (name === "Equals") return deepEqual(obj, args[0]);

    // Static namespace/type helpers
    if (obj && obj.__csBuiltin === "Console") {
      if (name === "WriteLine") { emitPrint(args.length ? fmtVal(args[0]) : "", true); return undefined; }
      if (name === "Write") { emitPrint(args.length ? fmtVal(args[0]) : "", false); return undefined; }
    }
    if (obj && obj.__csBuiltin === "Math") {
      if (name === "Abs") return Math.abs(args[0]);
      if (name === "Max") return Math.max(args[0], args[1]);
      if (name === "Min") return Math.min(args[0], args[1]);
      if (name === "Round") return args.length > 1 ? Number(args[0].toFixed(args[1])) : Math.round(args[0]);
      if (name === "Floor") return Math.floor(args[0]);
      if (name === "Ceiling") return Math.ceil(args[0]);
      if (name === "Pow") return Math.pow(args[0], args[1]);
      if (name === "Sqrt") return Math.sqrt(args[0]);
    }
    if (obj && obj.__csBuiltin === "string") {
      if (name === "IsNullOrWhiteSpace") return isNullish(args[0]) || String(args[0]).trim().length === 0;
      if (name === "IsNullOrEmpty") return isNullish(args[0]) || String(args[0]).length === 0;
      if (name === "Join") {
        var sep = String(args[0]);
        var seq = args.length === 2 && (args[1].__csList || args[1].__csArray || args[1].__csSet) ? toSeq(args[1]) : args.slice(1);
        return seq.map(fmtVal).join(sep);
      }
      if (name === "Concat") return args.map(fmtVal).join("");
      if (name === "Format") {
        var fmt = String(args[0]);
        return fmt.replace(/\{(\d+)(?::([^}]+))?\}/g, function (_, idxStr, sp) {
          return fmtFormat(args[Number(idxStr) + 1], sp);
        });
      }
    }
    if (obj && obj.__csBuiltin === "int") {
      if (name === "Parse") {
        var s = String(args[0]).trim();
        if (!/^[+-]?\d+$/.test(s)) throw csErr("Input string was not in a correct format.", "FormatException");
        return parseInt(s, 10);
      }
      if (name === "TryParse") {
        var s2 = isNullish(args[0]) ? "" : String(args[0]).trim();
        var ok = /^[+-]?\d+$/.test(s2);
        var setter = args[1] && args[1].__csOutSetter;
        if (setter) setter(ok ? parseInt(s2, 10) : 0);
        return ok;
      }
    }
    if (obj && (obj.__csBuiltin === "double" || obj.__csBuiltin === "decimal")) {
      if (name === "Parse") {
        var ds = String(args[0]).trim();
        if (!/^[+-]?\d+(?:\.\d+)?$/.test(ds)) throw csErr("Input string was not in a correct format.", "FormatException");
        return Number(ds);
      }
      if (name === "TryParse") {
        var ds2 = isNullish(args[0]) ? "" : String(args[0]).trim();
        var dok = /^[+-]?\d+(?:\.\d+)?$/.test(ds2);
        var dset = args[1] && args[1].__csOutSetter;
        if (dset) dset(dok ? Number(ds2) : 0);
        return dok;
      }
    }
    if (obj && obj.__csBuiltin === "bool") {
      if (name === "Parse") {
        var bs = String(args[0]).trim().toLowerCase();
        if (bs === "true") return true;
        if (bs === "false") return false;
        throw csErr("String was not recognized as a valid Boolean.", "FormatException");
      }
      if (name === "TryParse") {
        var bs2 = isNullish(args[0]) ? "" : String(args[0]).trim().toLowerCase();
        var bok = bs2 === "true" || bs2 === "false";
        var bset = args[1] && args[1].__csOutSetter;
        if (bset) bset(bs2 === "true");
        return bok;
      }
    }
    if (obj && obj.__csBuiltin === "char") {
      if (name === "IsDigit") return /^[0-9]$/.test(String(args[0]));
      if (name === "IsLetter") return /^[A-Za-z]$/.test(String(args[0]));
      if (name === "IsWhiteSpace") return /^\s$/.test(String(args[0]));
      if (name === "ToUpper") return String(args[0]).toUpperCase();
      if (name === "ToLower") return String(args[0]).toLowerCase();
    }
    if (obj && obj.__csBuiltin === "Enumerable") {
      if (name === "Range") {
        var st = args[0], cnt = args[1], rOut = [];
        for (var ri = 0; ri < cnt; ri++) rOut.push(st + ri);
        return makeList(rOut);
      }
      if (name === "Repeat") {
        var rep = [];
        for (var rj = 0; rj < args[1]; rj++) rep.push(args[0]);
        return makeList(rep);
      }
    }
    if (obj && obj.__csBuiltin === "Array") {
      if (name === "Sort" && args[0] && args[0].__csArray) {
        args[0].items.sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
        return undefined;
      }
      if (name === "Reverse" && args[0] && args[0].__csArray) {
        args[0].items.reverse();
        return undefined;
      }
      if (name === "IndexOf" && args[0] && args[0].__csArray) {
        return args[0].items.findIndex(function (x) { return deepEqual(x, args[1]); });
      }
    }
    if (obj && obj.__csBuiltin === "Enum") {
      if (name === "GetValues") {
        var eType = args[0] && args[0].__csEnumType ? args[0] : null;
        if (eType) return makeArray(eType.values);
      }
    }

    // String instance methods
    if (typeof obj === "string") {
      if (name === "Trim") return obj.trim();
      if (name === "TrimStart") return obj.replace(/^\s+/, "");
      if (name === "TrimEnd") return obj.replace(/\s+$/, "");
      if (name === "ToUpper") return obj.toUpperCase();
      if (name === "ToLower") return obj.toLowerCase();
      if (name === "Contains") return obj.indexOf(String(args[0])) !== -1;
      if (name === "StartsWith") return obj.indexOf(String(args[0])) === 0;
      if (name === "EndsWith") {
        var su = String(args[0]);
        return su === "" || obj.slice(-su.length) === su;
      }
      if (name === "IndexOf") return obj.indexOf(String(args[0]), args[1] || 0);
      if (name === "LastIndexOf") return obj.lastIndexOf(String(args[0]));
      if (name === "Replace") return obj.split(String(args[0])).join(String(args[1]));
      if (name === "Split") {
        var sp = args.length ? String(args[0]) : " ";
        var parts = sp === "" ? obj.split("") : obj.split(sp);
        if (args[1] === 1) parts = parts.filter(function (p) { return p.length > 0; });
        return makeArray(parts);
      }
      if (name === "Substring") return args.length >= 2 ? obj.substr(args[0], args[1]) : obj.slice(args[0]);
      if (name === "PadLeft") return obj.padStart(args[0], args[1] || " ");
      if (name === "PadRight") return obj.padEnd(args[0], args[1] || " ");
    }

    // List<T>
    if (obj && obj.__csList) {
      if (name === "Add") { obj.items.push(cloneIfStruct(args[0])); return undefined; }
      if (name === "AddRange") { toSeq(args[0]).forEach(function (x) { obj.items.push(cloneIfStruct(x)); }); return undefined; }
      if (name === "Insert") { obj.items.splice(args[0], 0, cloneIfStruct(args[1])); return undefined; }
      if (name === "Remove") {
        var rIdx = obj.items.findIndex(function (x) { return deepEqual(x, args[0]); });
        if (rIdx === -1) return false;
        obj.items.splice(rIdx, 1);
        return true;
      }
      if (name === "RemoveAt") {
        if (args[0] < 0 || args[0] >= obj.items.length) throw csErr("Index was out of range.", "ArgumentOutOfRangeException");
        obj.items.splice(args[0], 1);
        return undefined;
      }
      if (name === "Clear") { obj.items.length = 0; return undefined; }
      if (name === "IndexOf") return obj.items.findIndex(function (x) { return deepEqual(x, args[0]); });
      if (name === "Sort") {
        if (args[0]) obj.items.sort(function (a, b) { return invokeCallable(args[0], [a, b]); });
        else obj.items.sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
        return undefined;
      }
    }

    // HashSet<T>
    if (obj && obj.__csSet) {
      if (name === "Add") {
        if (obj.items.some(function (x) { return deepEqual(x, args[0]); })) return false;
        obj.items.push(args[0]);
        return true;
      }
      if (name === "Remove") {
        var sIdx = obj.items.findIndex(function (x) { return deepEqual(x, args[0]); });
        if (sIdx === -1) return false;
        obj.items.splice(sIdx, 1);
        return true;
      }
      if (name === "Contains") return obj.items.some(function (x) { return deepEqual(x, args[0]); });
      if (name === "Clear") { obj.items.length = 0; return undefined; }
      if (name === "UnionWith") {
        toSeq(args[0]).forEach(function (x) {
          if (!obj.items.some(function (y) { return deepEqual(x, y); })) obj.items.push(x);
        });
        return undefined;
      }
    }

    // Dictionary<K, V>
    if (obj && obj.__csDict) {
      if (name === "Add") {
        var exIdx = obj.entries.findIndex(function (e) { return deepEqual(e[0], args[0]); });
        if (exIdx !== -1) throw csErr("An item with the same key has already been added.", "ArgumentException");
        obj.entries.push([args[0], args[1]]);
        return undefined;
      }
      if (name === "ContainsKey") return obj.entries.some(function (e) { return deepEqual(e[0], args[0]); });
      if (name === "ContainsValue") return obj.entries.some(function (e) { return deepEqual(e[1], args[0]); });
      if (name === "TryGetValue") {
        var found = obj.entries.find(function (e) { return deepEqual(e[0], args[0]); });
        var dSetter = args[1] && args[1].__csOutSetter;
        if (dSetter) dSetter(found ? found[1] : null);
        return !!found;
      }
      if (name === "GetValueOrDefault") {
        var f2 = obj.entries.find(function (e) { return deepEqual(e[0], args[0]); });
        return f2 ? f2[1] : (args.length > 1 ? args[1] : null);
      }
      if (name === "Remove") {
        var di = obj.entries.findIndex(function (e) { return deepEqual(e[0], args[0]); });
        if (di === -1) return false;
        obj.entries.splice(di, 1);
        return true;
      }
      if (name === "Clear") { obj.entries.length = 0; return undefined; }
    }

    // LINQ methods on any sequence
    if (obj && (obj.__csList || obj.__csArray || obj.__csSet || obj.__csDict || obj.__csGrouping)) {
      var linqRes = callLinqOrCollectionMethod(toSeq(obj), obj, name, argsObj);
      if (!linqRes || !linqRes.__notHandled) return linqRes;
    }

    // Static methods on class constructor
    if (typeof obj === "function" && obj.__csClass) {
      var cls = obj.__csClass;
      if (cls.staticMethods && cls.staticMethods[name]) return cls.staticMethods[name](argsObj);
    }

    throw csErr("Method '" + name + "' not found on " + typeTagOf(obj));
  }

  function readProperty(obj, name) {
    if (isNullish(obj)) throw csErr("Object reference not set to an instance of an object.", "NullReferenceException");
    if (typeof obj === "string") {
      if (name === "Length") return obj.length;
    }
    if (obj && obj.__csBuiltin === "string" && name === "Empty") return "";
    if (obj && obj.__csBuiltin === "Math" && name === "PI") return Math.PI;
    if (obj && obj.__csBuiltin === "StringSplitOptions") {
      if (name === "RemoveEmptyEntries") return 1;
      if (name === "None") return 0;
    }
    if (obj && obj.__csArray) {
      if (name === "Length") return obj.items.length;
    }
    if (obj && obj.__csList) {
      if (name === "Count") return obj.items.length;
    }
    if (obj && obj.__csSet) {
      if (name === "Count") return obj.items.length;
    }
    if (obj && obj.__csDict) {
      if (name === "Count") return obj.entries.length;
      if (name === "Keys") return makeList(obj.entries.map(function (e) { return e[0]; }));
      if (name === "Values") return makeList(obj.entries.map(function (e) { return e[1]; }));
    }
    if (obj && obj.__csKvp) {
      if (name === "Key") return obj.Key;
      if (name === "Value") return obj.Value;
    }
    if (obj && obj.__csGrouping) {
      if (name === "Key") return obj.Key;
    }
    if (obj && obj.__csTuple) {
      var itemM = /^Item(\d+)$/.exec(name);
      if (itemM) return obj.items[Number(itemM[1]) - 1];
      var nIdx = obj.names.indexOf(name);
      if (nIdx !== -1) return obj.items[nIdx];
    }
    if (obj && obj.__csError) {
      if (name === "Message") return obj.message;
    }
    if (obj && obj.__csEnumType) {
      if (Object.prototype.hasOwnProperty.call(obj, name)) return obj[name];
    }
    if (typeof obj === "function" && obj.__csClass) {
      var cls = obj.__csClass;
      if (cls.staticGetters && cls.staticGetters[name]) return cls.staticGetters[name]();
      if (cls.staticProps && Object.prototype.hasOwnProperty.call(cls.staticProps, name)) return cls.staticProps[name];
      if (cls.nested && Object.prototype.hasOwnProperty.call(cls.nested, name)) return cls.nested[name];
    }
    if (obj && obj.__csInstance) {
      var m = tryReadInstanceMember(obj, name);
      if (m.found) return m.value;
    }
    throw csErr("Property '" + name + "' not found on " + typeTagOf(obj));
  }

  // ---- Built-in globals ----
  function installBuiltins() {
    globalScope.vars["Console"] = { __csBuiltin: "Console" };
    globalScope.vars["Math"] = { __csBuiltin: "Math" };
    globalScope.vars["string"] = { __csBuiltin: "string" };
    globalScope.vars["String"] = { __csBuiltin: "string" };
    globalScope.vars["int"] = { __csBuiltin: "int" };
    globalScope.vars["Int32"] = { __csBuiltin: "int" };
    globalScope.vars["double"] = { __csBuiltin: "double" };
    globalScope.vars["Double"] = { __csBuiltin: "double" };
    globalScope.vars["decimal"] = { __csBuiltin: "decimal" };
    globalScope.vars["Decimal"] = { __csBuiltin: "decimal" };
    globalScope.vars["bool"] = { __csBuiltin: "bool" };
    globalScope.vars["Boolean"] = { __csBuiltin: "bool" };
    globalScope.vars["char"] = { __csBuiltin: "char" };
    globalScope.vars["Char"] = { __csBuiltin: "char" };
    globalScope.vars["Enumerable"] = { __csBuiltin: "Enumerable" };
    globalScope.vars["Array"] = { __csBuiltin: "Array" };
    globalScope.vars["Enum"] = { __csBuiltin: "Enum" };
    globalScope.vars["StringSplitOptions"] = { __csBuiltin: "StringSplitOptions" };

    var exHierarchy = [
      ["Exception", null],
      ["SystemException", "Exception"],
      ["ArgumentException", "SystemException"],
      ["ArgumentNullException", "ArgumentException"],
      ["ArgumentOutOfRangeException", "ArgumentException"],
      ["InvalidOperationException", "SystemException"],
      ["KeyNotFoundException", "SystemException"],
      ["IndexOutOfRangeException", "SystemException"],
      ["FormatException", "SystemException"],
      ["DivideByZeroException", "SystemException"],
      ["NullReferenceException", "SystemException"],
      ["NotSupportedException", "SystemException"]
    ];
    exHierarchy.forEach(function (pair) {
      var exName = pair[0], parentName = pair[1];
      var exCls = {
        name: exName,
        isInterface: false,
        isRecord: false,
        isStruct: false,
        isValueEq: false,
        isAbstract: false,
        isStatic: false,
        primaryParams: [],
        recordFields: [],
        bases: parentName ? [{ name: parentName, args: null }] : [],
        superClass: parentName ? classes[parentName] : null,
        interfaces: [],
        methods: {},
        staticMethods: {},
        getters: { Message: function (inst) { return inst.fields.Message; } },
        staticGetters: {},
        setters: {},
        props: [],
        staticProps: {},
        staticPropDefs: [],
        fields: [{ name: "Message", typeInfo: { base: "string" }, mods: {}, init: null }],
        constructors: [
          {
            params: [{ name: "message", typeInfo: { base: "string" }, def: { type: "lit", value: "Exception of type '" + exName + "' was thrown." } }],
            delegate: null,
            body: [{ type: "exprStmt", expr: { type: "assign", op: "=", target: { type: "id", name: "Message" }, value: { type: "id", name: "message" } } }]
          }
        ],
        nested: {},
        declScope: globalScope
      };
      classes[exName] = exCls;
      globalScope.vars[exName] = makeTypeConstructor(exCls);
    });

    Object.keys(externalBuiltins).forEach(function (k) {
      globalScope.vars[k] = externalBuiltins[k];
    });
  }

  // ---- Evaluator ----
  function evalExpr(node, scope, targetType) {
    tick();
    if (!node) return undefined;
    if (node.type === "lit") return node.value;
    if (node.type === "defaultExpr") return defaultValForType(node.typeInfo);
    if (node.type === "istr") {
      var s = "";
      for (var i = 0; i < node.parts.length; i++) {
        var pt = node.parts[i];
        if (pt.type === "str") s += pt.value;
        else {
          var sub = parseTokens(pt.tokens).expr();
          var ev = evalExpr(sub, scope);
          s += pt.fmt ? fmtFormat(ev, pt.fmt) : fmtVal(ev);
        }
      }
      return s;
    }
    if (node.type === "id") return readVar(scope, node.name);
    if (node.type === "this") {
      var th = resolveThis(scope);
      if (!th) throw csErr("'this' is not valid in a static or top-level context");
      return th;
    }
    if (node.type === "base") {
      var th2 = resolveThis(scope);
      if (!th2 || !th2.__class.superClass) throw csErr("No base class available");
      return { __csBaseProxy: true, inst: th2, cls: th2.__class.superClass };
    }
    if (node.type === "lambda") return makeLambdaFn(node, scope);
    if (node.type === "tupleLit") {
      var tItems = node.items.map(function (it) { return evalExpr(it, scope); });
      return makeTuple(tItems, node.names);
    }
    if (node.type === "collExpr") {
      var ceItems = node.items.map(function (it) { return evalExpr(it, scope); });
      if (targetType && targetType.isArray) return makeArray(ceItems);
      return makeList(ceItems);
    }
    if (node.type === "newArray") {
      if (node.init) return makeArray(node.init.items.map(function (it) { return evalExpr(it.value, scope); }));
      var sz = node.size ? evalExpr(node.size, scope) : 0;
      var defV = defaultValForType({ base: node.elemType });
      var arr = [];
      for (var ai = 0; ai < sz; ai++) arr.push(defV);
      return makeArray(arr);
    }
    if (node.type === "newObj") {
      var nArgs = evalCallArgs(node.args, scope);
      return createTypeInstanceByInfo(node.typeInfo, nArgs, node.init, scope);
    }
    if (node.type === "newImplicit") {
      if (!targetType) throw csErr("Cannot infer target type for 'new()'");
      var niArgs = evalCallArgs(node.args, scope);
      return createTypeInstanceByInfo(targetType, niArgs, node.init, scope);
    }
    if (node.type === "withExpr") {
      var orig = evalExpr(node.target, scope);
      if (!orig || !orig.__csInstance || (!orig.__class.isRecord && !orig.__class.isStruct)) {
        throw csErr("'with' expression requires a record or struct");
      }
      var copyFields = {};
      Object.keys(orig.fields).forEach(function (k) { copyFields[k] = orig.fields[k]; });
      node.updates.forEach(function (u) { copyFields[u.name] = evalExpr(u.expr, scope); });
      var cloned = { __csInstance: true, __class: orig.__class, fields: copyFields };
      wireToString(cloned);
      return cloned;
    }
    if (node.type === "switchExpr") {
      var subj = evalExpr(node.subject, scope);
      for (var si = 0; si < node.arms.length; si++) {
        var arm = node.arms[si];
        var armScope = newScope(scope);
        if (matchPattern(subj, arm.pattern, scope, armScope)) {
          if (!arm.guard || evalExpr(arm.guard, armScope)) {
            return evalExpr(arm.expr, armScope);
          }
        }
      }
      throw csErr("Non-exhaustive switch expression", "InvalidOperationException");
    }
    if (node.type === "isPat") {
      var iv = evalExpr(node.expr, scope);
      return matchPattern(iv, node.pattern, scope, scope);
    }
    if (node.type === "asCast") {
      var av = evalExpr(node.expr, scope);
      return isTypeMatch(av, node.typeName) ? av : null;
    }
    if (node.type === "cast") {
      var cv = evalExpr(node.expr, scope);
      var tb = node.typeInfo.base;
      if (tb === "int" || tb === "Int32" || tb === "long" || tb === "Int64") {
        if (cv && cv.__csEnum) return cv.value;
        if (typeof cv === "number") return Math.trunc(cv);
        if (typeof cv === "string" && cv.length === 1) return cv.charCodeAt(0);
      }
      if (tb === "double" || tb === "Double" || tb === "float" || tb === "Single" || tb === "decimal" || tb === "Decimal") {
        return Number(cv);
      }
      if (tb === "char" || tb === "Char") {
        if (typeof cv === "number") return String.fromCharCode(cv);
      }
      if (classes[tb] && classes[tb].isEnum) {
        var eo = classes[tb].enumObj;
        return eo.byValue[cv] || { __csEnum: true, enumName: tb, name: String(cv), value: cv };
      }
      return cv;
    }
    if (node.type === "ternary") {
      return evalExpr(node.cond, scope) ? evalExpr(node.thenE, scope) : evalExpr(node.elseE, scope);
    }
    if (node.type === "coalesce") {
      var lv = evalExpr(node.left, scope);
      return isNullish(lv) ? evalExpr(node.right, scope) : lv;
    }
    if (node.type === "throwExpr") {
      throw wrapThrown(evalExpr(node.expr, scope));
    }
    if (node.type === "unary") {
      if (node.op === "++" || node.op === "--") {
        var delta = node.op === "++" ? 1 : -1;
        return applyMutate(node.expr, scope, function (v) { return v + delta; }, false);
      }
      var uv = evalExpr(node.expr, scope);
      if (node.op === "!") return !uv;
      if (node.op === "-") return -uv;
      if (node.op === "+") return +uv;
    }
    if (node.type === "postInc") {
      var deltaP = node.op === "++" ? 1 : -1;
      return applyMutate(node.expr, scope, function (v) { return v + deltaP; }, true);
    }
    if (node.type === "bin") {
      if (node.op === "&&") return !!evalExpr(node.left, scope) && !!evalExpr(node.right, scope);
      if (node.op === "||") return !!evalExpr(node.left, scope) || !!evalExpr(node.right, scope);
      var l = evalExpr(node.left, scope), r = evalExpr(node.right, scope);
      if (node.op === "==") return deepEqual(l, r);
      if (node.op === "!=") return !deepEqual(l, r);
      if (node.op === "<") return (l && l.__csEnum ? l.value : l) < (r && r.__csEnum ? r.value : r);
      if (node.op === "<=") return (l && l.__csEnum ? l.value : l) <= (r && r.__csEnum ? r.value : r);
      if (node.op === ">") return (l && l.__csEnum ? l.value : l) > (r && r.__csEnum ? r.value : r);
      if (node.op === ">=") return (l && l.__csEnum ? l.value : l) >= (r && r.__csEnum ? r.value : r);
      if (node.op === "+") {
        if (typeof l === "string" || typeof r === "string") return (isNullish(l) ? "" : fmtVal(l)) + (isNullish(r) ? "" : fmtVal(r));
        return l + r;
      }
      if (node.op === "-") return l - r;
      if (node.op === "*") return l * r;
      if (node.op === "/") {
        if (r === 0) throw csErr("Attempted to divide by zero.", "DivideByZeroException");
        if (typeof l === "number" && typeof r === "number" && Number.isInteger(l) && Number.isInteger(r)) {
          if (!isFloatExpr(node.left, scope) && !isFloatExpr(node.right, scope)) {
            return Math.trunc(l / r);
          }
        }
        return l / r;
      }
      if (node.op === "%") return l % r;
    }
    if (node.type === "member") {
      var mo = evalExpr(node.obj, scope);
      if (node.safe && isNullish(mo)) return null;
      if (mo && mo.__csBaseProxy) {
        var bm = mo.cls.methods[node.name];
        if (!bm) throw csErr("Base method '" + node.name + "' not found");
        return bindMethod(mo.inst, bm);
      }
      return readProperty(mo, node.name);
    }
    if (node.type === "index") {
      var io = evalExpr(node.obj, scope);
      if (node.safe && isNullish(io)) return null;
      var ii = evalExpr(node.index, scope);
      if (io && io.__csDict) {
        var found = io.entries.find(function (e) { return deepEqual(e[0], ii); });
        if (!found) throw csErr("The given key '" + fmtVal(ii) + "' was not present in the dictionary.", "KeyNotFoundException");
        return found[1];
      }
      if (io && (io.__csList || io.__csArray)) {
        if (ii < 0 || ii >= io.items.length) throw csErr("Index was outside the bounds of the array.", "IndexOutOfRangeException");
        return io.items[ii];
      }
      if (typeof io === "string") return io.charAt(ii);
      throw csErr("Cannot apply indexing to " + typeTagOf(io));
    }
    if (node.type === "call") {
      if (node.callee.type === "member") {
        var recv = evalExpr(node.callee.obj, scope);
        if ((node.callee.safe || node.safe) && isNullish(recv)) return null;
        var mArgs = evalCallArgs(node.args, scope);
        if (recv && recv.__csBaseProxy) {
          var sm = recv.cls.methods[node.callee.name];
          if (!sm) throw csErr("Base method '" + node.callee.name + "' not found");
          return sm(mArgs, recv.inst);
        }
        return callBuiltinMethod(recv, node.callee.name, mArgs, scope);
      }
      var cArgs = evalCallArgs(node.args, scope);
      if (node.callee.type === "id") {
        var thObj = resolveThis(scope);
        if (thObj && thObj.__csInstance) {
          var tm = tryReadInstanceMember(thObj, node.callee.name);
          if (tm.found && typeof tm.value === "function") return tm.value(cArgs);
        }
      }
      var fn = evalExpr(node.callee, scope);
      return invokeCallable(fn, cArgs);
    }
    if (node.type === "assign") {
      var opFn = function (cur, rhsVal) {
        if (node.op === "=") return rhsVal;
        if (node.op === "??=") return isNullish(cur) ? rhsVal : cur;
        if (node.op === "+=") return (typeof cur === "string" || typeof rhsVal === "string") ? (isNullish(cur) ? "" : fmtVal(cur)) + (isNullish(rhsVal) ? "" : fmtVal(rhsVal)) : cur + rhsVal;
        if (node.op === "-=") return cur - rhsVal;
        if (node.op === "*=") return cur * rhsVal;
        if (node.op === "/=") return (Number.isInteger(cur) && Number.isInteger(rhsVal) && !isFloatExpr(node.target, scope) && !isFloatExpr(node.value, scope)) ? Math.trunc(cur / rhsVal) : cur / rhsVal;
        if (node.op === "%=") return cur % rhsVal;
      };
      if (node.op === "??=") {
        return applyMutateLazy(node.target, scope, function (cur) {
          return isNullish(cur) ? evalExpr(node.value, scope) : cur;
        });
      }
      var rhs = evalExpr(node.value, scope);
      return applyMutate(node.target, scope, function (cur) { return opFn(cur, rhs); }, false);
    }
    return undefined;
  }

  function applyMutateLazy(target, scope, fn) {
    if (target.type === "id") {
      var cur = readVar(scope, target.name);
      var next = fn(cur);
      writeVar(scope, target.name, next);
      return next;
    }
    return applyMutate(target, scope, fn, false);
  }

  function applyMutate(target, scope, fn, returnOld) {
    if (target.type === "id") {
      var cur = readVar(scope, target.name);
      var next = fn(cur);
      writeVar(scope, target.name, next);
      return returnOld ? cur : next;
    }
    if (target.type === "member") {
      var obj = evalExpr(target.obj, scope);
      var curM = readProperty(obj, target.name);
      var nextM = fn(curM);
      if (typeof obj === "function" && obj.__csClass && obj.__csClass.staticProps && Object.prototype.hasOwnProperty.call(obj.__csClass.staticProps, target.name)) {
        obj.__csClass.staticProps[target.name] = cloneIfStruct(nextM);
        return returnOld ? curM : nextM;
      }
      if (!tryWriteInstanceMember(obj, target.name, nextM)) {
        throw csErr("Property or indexer '" + target.name + "' cannot be assigned to");
      }
      return returnOld ? curM : nextM;
    }
    if (target.type === "index") {
      var io = evalExpr(target.obj, scope);
      var idx = evalExpr(target.index, scope);
      if (io && io.__csDict) {
        var found = io.entries.find(function (e) { return deepEqual(e[0], idx); });
        var curV = found ? found[1] : undefined;
        var nextV = fn(curV);
        if (found) found[1] = nextV;
        else io.entries.push([idx, nextV]);
        return returnOld ? curV : nextV;
      }
      if (io && (io.__csList || io.__csArray)) {
        var curA = io.items[idx];
        var nextA = fn(curA);
        io.items[idx] = cloneIfStruct(nextA);
        return returnOld ? curA : nextA;
      }
    }
    throw csErr("Invalid assignment target");
  }

  function wrapThrown(tv) {
    if (tv && tv.__csError) return tv;
    if (tv && tv.__csInstance) {
      tv.__csError = true;
      tv.typeName = tv.__class.name;
      tv.message = tv.fields.Message !== undefined ? tv.fields.Message : fmtVal(tv);
      return tv;
    }
    return csErr(fmtVal(tv));
  }

  function evalStmts(stmts, scope) {
    for (var i = 0; i < stmts.length; i++) {
      var r = evalStmt(stmts[i], scope);
      if (r && r.__signal) return r;
    }
    return null;
  }

  function evalStmt(st, scope) {
    tick();
    if (!st || st.type === "noop") return null;
    if (st.type === "multiStmt") return evalStmts(st.stmts, scope);
    if (st.type === "blockStmt") return evalStmts(st.body, newScope(scope));
    if (st.type === "typeDecl" || st.type === "enumDecl") {
      evalTypeDecl(st, scope);
      return null;
    }
    if (st.type === "funcDecl") {
      var fn = makeCsFunction(st, scope);
      scope.vars[st.name] = fn;
      scope.consts[st.name] = true;
      return null;
    }
    if (st.type === "varDecl") {
      var v = st.init ? evalExpr(st.init, scope, st.typeInfo) : defaultValForType(st.typeInfo);
      scope.vars[st.name] = cloneIfStruct(v);
      scope.consts[st.name] = !!st.isConst;
      if (st.typeInfo) scope.varTypes[st.name] = st.typeInfo;
      return null;
    }
    if (st.type === "destructureDecl") {
      var dv = evalExpr(st.init, scope);
      assignDestructure(scope, st.names, dv);
      return null;
    }
    if (st.type === "exprStmt") {
      evalExpr(st.expr, scope);
      return null;
    }
    if (st.type === "return") {
      return { __signal: "return", value: st.expr ? evalExpr(st.expr, scope) : undefined };
    }
    if (st.type === "break") return { __signal: "break" };
    if (st.type === "continue") return { __signal: "continue" };
    if (st.type === "throw") {
      if (!st.expr) {
        if (!currentCaughtError) throw csErr("Re-throw outside catch block");
        throw currentCaughtError;
      }
      throw wrapThrown(evalExpr(st.expr, scope));
    }
    if (st.type === "if") {
      if (evalExpr(st.cond, scope)) return evalStmts(st.thenB, newScope(scope));
      if (st.elseB) return evalStmts(st.elseB, newScope(scope));
      return null;
    }
    if (st.type === "switchStmt") {
      var subj = evalExpr(st.subject, scope);
      var matchIdx = -1, defaultIdx = -1;
      for (var si = 0; si < st.sections.length; si++) {
        var sec = st.sections[si];
        for (var li = 0; li < sec.labels.length; li++) {
          var lb = sec.labels[li];
          if (lb.isDefault) { defaultIdx = si; continue; }
          var lScope = newScope(scope);
          if (matchPattern(subj, lb.pattern, scope, lScope) && (!lb.guard || evalExpr(lb.guard, lScope))) {
            matchIdx = si;
            var sRes = evalStmts(sec.body, lScope);
            if (sRes && sRes.__signal === "break") return null;
            if (sRes && sRes.__signal) return sRes;
            return null;
          }
        }
      }
      if (matchIdx === -1 && defaultIdx !== -1) {
        var dRes = evalStmts(st.sections[defaultIdx].body, newScope(scope));
        if (dRes && dRes.__signal === "break") return null;
        if (dRes && dRes.__signal) return dRes;
      }
      return null;
    }
    if (st.type === "for") {
      var fScope = newScope(scope);
      if (st.init) evalStmt(st.init, fScope);
      while (!st.cond || evalExpr(st.cond, fScope)) {
        tick();
        var fr = evalStmts(st.body, newScope(fScope));
        if (fr && fr.__signal === "return") return fr;
        if (fr && fr.__signal === "break") break;
        for (var ui = 0; ui < st.updates.length; ui++) evalExpr(st.updates[ui], fScope);
      }
      return null;
    }
    if (st.type === "foreach") {
      var items = toSeq(evalExpr(st.iter, scope));
      for (var ki = 0; ki < items.length; ki++) {
        tick();
        var ls = newScope(scope);
        var el = items[ki];
        if (st.pat.tuple) assignDestructure(ls, st.pat.tuple, el);
        else if (st.pat.name !== "_") ls.vars[st.pat.name] = el;
        var fer = evalStmts(st.body, ls);
        if (fer && fer.__signal === "return") return fer;
        if (fer && fer.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "while") {
      while (evalExpr(st.cond, scope)) {
        tick();
        var wr = evalStmts(st.body, newScope(scope));
        if (wr && wr.__signal === "return") return wr;
        if (wr && wr.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "doWhile") {
      do {
        tick();
        var dr = evalStmts(st.body, newScope(scope));
        if (dr && dr.__signal === "return") return dr;
        if (dr && dr.__signal === "break") break;
      } while (evalExpr(st.cond, scope));
      return null;
    }
    if (st.type === "try") {
      var tryRes = null;
      try {
        tryRes = evalStmts(st.tryB, newScope(scope));
      } catch (err) {
        if (err && err.__signal) throw err;
        var csErrObj = err && err.__csError ? err : {
          __csError: true,
          typeName: (err && err.__csType) || "Exception",
          message: (err && err.message) || String(err)
        };
        var handled = false;
        var prevCaught = currentCaughtError;
        currentCaughtError = csErrObj;
        try {
          for (var ci = 0; ci < st.catches.length; ci++) {
            var ct = st.catches[ci];
            if (isTypeMatch(csErrObj, ct.errType)) {
              var cs = newScope(scope);
              if (ct.errVar) cs.vars[ct.errVar] = csErrObj;
              if (!ct.guard || evalExpr(ct.guard, cs)) {
                tryRes = evalStmts(ct.block, cs);
                handled = true;
                break;
              }
            }
          }
        } finally {
          currentCaughtError = prevCaught;
        }
        if (!handled) throw err;
      } finally {
        if (st.finallyB) evalStmts(st.finallyB, newScope(scope));
      }
      return tryRes;
    }
    return null;
  }

  installBuiltins();

  return {
    run: async function () {
      var ordered = inputFiles.filter(function (f) { return /\.cs$/.test(f.name) && f.name !== "Program.cs"; });
      var entry = inputFiles.find(function (f) { return f.name === "Program.cs"; }) || inputFiles[0] || { name: "Program.cs", content: source || "" };
      if (ordered.indexOf(entry) === -1) ordered.push(entry);

      var allParsed = [];
      for (var i = 0; i < ordered.length; i++) {
        var stmts = parseTokens(tokenize(ordered[i].content)).topLevel();
        allParsed.push(stmts);
      }

      // Pass 1: Hoist all type declarations (enums, then interfaces, then records/structs/classes)
      allParsed.forEach(function (stmts) {
        stmts.forEach(function (st) {
          if (st.type === "enumDecl") evalStmt(st, globalScope);
        });
      });
      allParsed.forEach(function (stmts) {
        stmts.forEach(function (st) {
          if (st.type === "typeDecl" && st.isInterface) evalStmt(st, globalScope);
        });
      });
      allParsed.forEach(function (stmts) {
        stmts.forEach(function (st) {
          if (st.type === "typeDecl" && !st.isInterface) evalStmt(st, globalScope);
        });
      });

      // Pass 2: Hoist top-level functions
      allParsed.forEach(function (stmts) {
        stmts.forEach(function (st) {
          if (st.type === "funcDecl") evalStmt(st, globalScope);
        });
      });

      // Pass 3: Execute top-level statements
      var ranTopLevelStmt = false;
      allParsed.forEach(function (stmts) {
        stmts.forEach(function (st) {
          if (st.type !== "typeDecl" && st.type !== "enumDecl" && st.type !== "funcDecl" && st.type !== "noop") {
            ranTopLevelStmt = true;
            evalStmt(st, globalScope);
          }
        });
      });

      // Pass 4: If Program.Main exists and wasn't skipped due to top-level statements, invoke it
      if (!ranTopLevelStmt && classes["Program"] && classes["Program"].staticMethods["Main"]) {
        classes["Program"].staticMethods["Main"](buildArgs([makeArray([])]));
      }

      flushPrint();
      return globalScope;
    }
  };
}
`;

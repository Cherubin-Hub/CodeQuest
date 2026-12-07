/**
 * Shared Kotlin lexer, recursive-descent AST parser, and interpreter.
 * Used by Kotlin console lessons (kotlinHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside KOTLIN_ENGINE_SOURCE.
 */
export const KOTLIN_ENGINE_SOURCE = String.raw`
function __cq_kotlin_engine(inputFiles, source, hostEnv) {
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

  function ktErr(msg, typeName) {
    var e = new Error(msg);
    e.__ktType = typeName || "Exception";
    return e;
  }

  function isNullish(v) {
    return v === null || v === undefined;
  }

  function deepEqual(a, b) {
    if (a === b) return true;
    if (isNullish(a) || isNullish(b)) return isNullish(a) && isNullish(b);
    if (a && a.__ktEnum && b && b.__ktEnum) {
      return a.enumName === b.enumName && a.name === b.name;
    }
    if (a && a.__ktPair && b && b.__ktPair) {
      return deepEqual(a.first, b.first) && deepEqual(a.second, b.second);
    }
    if (a && a.__ktTriple && b && b.__ktTriple) {
      return deepEqual(a.first, b.first) && deepEqual(a.second, b.second) && deepEqual(a.third, b.third);
    }
    if (a && a.__ktInstance && b && b.__ktInstance) {
      if (a.__class !== b.__class) return false;
      if (!a.__class.isData) return a === b;
      var keysA = a.__class.dataFields || Object.keys(a.fields);
      for (var i = 0; i < keysA.length; i++) {
        var k = keysA[i];
        if (!deepEqual(a.fields[k], b.fields[k])) return false;
      }
      return true;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (var j = 0; j < a.length; j++) if (!deepEqual(a[j], b[j])) return false;
      return true;
    }
    if (a && a.__ktSet && b && b.__ktSet) {
      if (a.items.length !== b.items.length) return false;
      for (var s = 0; s < a.items.length; s++) {
        if (!b.items.some(function (x) { return deepEqual(x, a.items[s]); })) return false;
      }
      return true;
    }
    if (a && a.__ktMap && b && b.__ktMap) {
      if (a.entries.length !== b.entries.length) return false;
      for (var m = 0; m < a.entries.length; m++) {
        var pair = a.entries[m];
        var found = b.entries.find(function (p) { return deepEqual(p[0], pair[0]); });
        if (!found || !deepEqual(found[1], pair[1])) return false;
      }
      return true;
    }
    return false;
  }

  function fmtVal(v) {
    if (v === null || v === undefined) return "null";
    if (typeof v === "boolean" || typeof v === "number" || typeof v === "string") return String(v);
    if (v && v.__ktRange) {
      return v.start + (v.step < 0 ? " downTo " : "..") + v.end + (Math.abs(v.step) !== 1 ? " step " + Math.abs(v.step) : "");
    }
    if (v && v.__ktPair) return "(" + fmtVal(v.first) + ", " + fmtVal(v.second) + ")";
    if (v && v.__ktTriple) return "(" + fmtVal(v.first) + ", " + fmtVal(v.second) + ", " + fmtVal(v.third) + ")";
    if (v && v.__ktSet) return "[" + v.items.map(fmtVal).join(", ") + "]";
    if (v && v.__ktMap) {
      return "{" + v.entries.map(function (kv) { return fmtVal(kv[0]) + "=" + fmtVal(kv[1]); }).join(", ") + "}";
    }
    if (v && v.__ktMapEntry) return fmtVal(v.key) + "=" + fmtVal(v.value);
    if (v && v.__ktResult) {
      return v.ok ? "Success(" + fmtVal(v.value) + ")" : "Failure(" + fmtVal(v.error) + ")";
    }
    if (v && v.__ktError) return (v.typeName || "Exception") + (v.message ? ": " + v.message : "");
    if (v && v.__ktEnum) return v.name;
    if (v && v.__ktInstance) {
      if (v.__syncToString) {
        var custom = v.__syncToString();
        if (typeof custom === "string") return custom;
      }
      if (v.__class.isData) {
        var df = v.__class.dataFields || Object.keys(v.fields);
        return v.__class.name + "(" + df.map(function (k) { return k + "=" + fmtVal(v.fields[k]); }).join(", ") + ")";
      }
      return v.__class.name + "@instance";
    }
    if (Array.isArray(v)) return "[" + v.map(fmtVal).join(", ") + "]";
    return String(v);
  }

  function makePair(a, b) { return { __ktPair: true, first: a, second: b }; }
  function makeTriple(a, b, c) { return { __ktTriple: true, first: a, second: b, third: c }; }
  function makeSet(items, mutable) {
    var out = [];
    (items || []).forEach(function (x) {
      if (!out.some(function (y) { return deepEqual(x, y); })) out.push(x);
    });
    return { __ktSet: true, items: out, mutable: !!mutable };
  }
  function makeMap(pairs, mutable) {
    var entries = [];
    (pairs || []).forEach(function (kv) {
      var k = kv && kv.__ktPair ? kv.first : kv[0];
      var val = kv && kv.__ktPair ? kv.second : kv[1];
      var idx = entries.findIndex(function (e) { return deepEqual(e[0], k); });
      if (idx >= 0) entries[idx][1] = val;
      else entries.push([k, val]);
    });
    return { __ktMap: true, entries: entries, mutable: !!mutable };
  }
  function makeRange(start, end, step) {
    return { __ktRange: true, start: start, end: end, step: step || 1 };
  }
  function expandRange(r) {
    var arr = [];
    if (r.step > 0) {
      for (var n = r.start; n <= r.end; n += r.step) {
        if (arr.length > 100000) throw ktErr("Range exceeded maximum iteration limit");
        arr.push(n);
      }
    } else if (r.step < 0) {
      for (var n2 = r.start; n2 >= r.end; n2 += r.step) {
        if (arr.length > 100000) throw ktErr("Range exceeded maximum iteration limit");
        arr.push(n2);
      }
    }
    return arr;
  }

  var KEYWORDS = {
    "package":1,"import":1,"val":1,"var":1,"fun":1,"return":1,"if":1,"else":1,"when":1,
    "for":1,"in":1,"while":1,"do":1,"break":1,"continue":1,"class":1,"interface":1,
    "object":1,"companion":1,"data":1,"sealed":1,"enum":1,"open":1,"abstract":1,"final":1,
    "override":1,"private":1,"protected":1,"internal":1,"public":1,"const":1,"lateinit":1,
    "vararg":1,"infix":1,"operator":1,"inline":1,"suspend":1,"inner":1,"init":1,
    "constructor":1,"typealias":1,"is":1,"as":1,"try":1,"catch":1,"finally":1,"throw":1,
    "true":1,"false":1,"null":1,"this":1,"super":1
  };

  // ---- Lexer ----
  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length, line = 1;

    function scanString(triple) {
      var parts = [], cur = "";
      while (i < len) {
        if (triple) {
          if (src.slice(i, i + 3) === '"""') {
            i += 3;
            parts.push({ type: "str", value: cur });
            return parts;
          }
        } else {
          if (src.charAt(i) === '"') {
            i++;
            parts.push({ type: "str", value: cur });
            return parts;
          }
          if (src.charAt(i) === "\n") throw ktErr("Unterminated string on line " + line);
        }
        var c = src.charAt(i);
        if (c === "\n") line++;
        if (!triple && c === "\\" && i + 1 < len) {
          var nx = src.charAt(i + 1);
          i += 2;
          cur += nx === "n" ? "\n" : nx === "t" ? "\t" : nx === "r" ? "\r" : nx === "$" ? "$" : nx === "\\" ? "\\" : nx === '"' ? '"' : nx;
          continue;
        }
        if (c === "$" && i + 1 < len) {
          if (src.charAt(i + 1) === "{") {
            parts.push({ type: "str", value: cur });
            cur = "";
            i += 2;
            var d = 1, exprSrc = "";
            while (i < len && d > 0) {
              var ec = src.charAt(i++);
              if (ec === "\n") line++;
              if (ec === "{") d++;
              else if (ec === "}") { d--; if (d === 0) break; }
              exprSrc += ec;
            }
            parts.push({ type: "expr", tokens: tokenize(exprSrc) });
            continue;
          }
          var vm = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i + 1));
          if (vm) {
            parts.push({ type: "str", value: cur });
            cur = "";
            parts.push({ type: "expr", tokens: [{ type: KEYWORDS[vm[0]] ? "KW" : "ID", value: vm[0], line: line }] });
            i += 1 + vm[0].length;
            continue;
          }
        }
        cur += c;
        i++;
      }
      throw ktErr("Unterminated string literal");
    }

    while (i < len) {
      var ch = src.charAt(i);
      if (ch === "\n") { line++; i++; continue; }
      if (/\s/.test(ch)) { i++; continue; }
      if (src.slice(i, i + 2) === "//") { while (i < len && src.charAt(i) !== "\n") i++; continue; }
      if (src.slice(i, i + 2) === "/*") {
        i += 2;
        var depth = 1;
        while (i < len && depth > 0) {
          if (src.slice(i, i + 2) === "/*") { depth++; i += 2; continue; }
          if (src.slice(i, i + 2) === "*/") { depth--; i += 2; continue; }
          if (src.charAt(i) === "\n") line++;
          i++;
        }
        continue;
      }
      if (ch === "@") {
        var am = /^@[A-Za-z_][A-Za-z0-9_:]*/.exec(src.slice(i));
        if (am) { tokens.push({ type: "ATTR", value: am[0], line: line }); i += am[0].length; continue; }
      }
      if (ch === '"') {
        var isTriple = src.slice(i, i + 3) === '"""';
        i += isTriple ? 3 : 1;
        var sp = scanString(isTriple);
        if (sp.length === 1 && sp[0].type === "str") tokens.push({ type: "STR", value: sp[0].value, line: line });
        else tokens.push({ type: "ISTR", parts: sp, line: line });
        continue;
      }
      if (ch === "'") {
        i++;
        var chVal = "";
        if (src.charAt(i) === "\\") {
          var escCh = src.charAt(i + 1);
          i += 2;
          chVal = escCh === "n" ? "\n" : escCh === "t" ? "\t" : escCh === "r" ? "\r" : escCh;
        } else {
          chVal = src.charAt(i++);
        }
        if (src.charAt(i) !== "'") throw ktErr("Unterminated char literal on line " + line);
        i++;
        tokens.push({ type: "STR", value: chVal, isChar: true, line: line });
        continue;
      }
      if (/[0-9]/.test(ch)) {
        var nm = /^\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?[fFlL]?/.exec(src.slice(i));
        var rawNum = nm[0];
        var isInt = !/[.eEfF]/.test(rawNum);
        var clean = rawNum.replace(/[_fFlL]/g, "");
        tokens.push({ type: "NUM", value: Number(clean), isInt: isInt, line: line });
        i += rawNum.length;
        continue;
      }
      var three = src.slice(i, i + 3);
      if (three === "..<" || three === "===" || three === "!==") {
        tokens.push({ type: "SYM", value: three, line: line });
        i += 3;
        continue;
      }
      var two = src.slice(i, i + 2);
      if (["..", "==", "!=", "<=", ">=", "&&", "||", "?:", "?.", "!!", "->", "::", "+=", "-=", "*=", "/=", "%=", "++", "--"].indexOf(two) !== -1) {
        tokens.push({ type: "SYM", value: two, line: line });
        i += 2;
        continue;
      }
      if (src.slice(i, i + 3) === "!in" || src.slice(i, i + 3) === "!is") {
        var nextAfter = src.charAt(i + 3);
        if (!nextAfter || !/[A-Za-z0-9_]/.test(nextAfter)) {
          tokens.push({ type: "SYM", value: src.slice(i, i + 3), line: line });
          i += 3;
          continue;
        }
      }
      if ("{}()[];:,.+-*/%<>=!&|?".indexOf(ch) !== -1) {
        tokens.push({ type: "SYM", value: ch, line: line });
        i++;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var im = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
        var word = im[0];
        tokens.push({ type: KEYWORDS[word] ? "KW" : "ID", value: word, line: line });
        i += word.length;
        continue;
      }
      throw ktErr("Unexpected character '" + ch + "' on line " + line);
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
        throw ktErr("Expected " + (val || type) + (t ? " near '" + t.value + "' line " + t.line : " at end of file"));
      }
      return tokens[pos++];
    }

    function skipBalanced(open, close) {
      if (!isSym(open)) return;
      var d = 1; pos++;
      while (pos < tokens.length && d > 0) {
        if (isSym(open)) d++; else if (isSym(close)) d--;
        pos++;
      }
    }

    function looksLikeGeneric(start) {
      var idx = start;
      if (!tokens[idx] || tokens[idx].value !== "<") return -1;
      idx++; var d = 1;
      while (idx < tokens.length && d > 0) {
        var t = tokens[idx++];
        if (t.value === "<") d++;
        else if (t.value === ">") d--;
        else if (t.type === "ID" || t.value === "," || t.value === "?" || t.value === ":" || t.value === "*" || t.value === "." || t.value === "(" || t.value === ")" || t.value === "->" || t.value === "in" || t.value === "out") {}
        else return -1;
      }
      return d === 0 ? idx : -1;
    }

    function skipTypeAnnotation() {
      while (peek() && peek().type === "ATTR") { pos++; if (isSym("(")) skipBalanced("(", ")"); }
      if (isSym("(")) {
        skipBalanced("(", ")");
        if (isSym("->")) { pos++; skipTypeAnnotation(); }
        if (isSym("?")) pos++;
        return;
      }
      if (peek() && (peek().type === "ID" || peek().type === "KW")) {
        pos++;
        while (isSym(".") && peek(1)) { pos++; pos++; }
        if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
      }
      if (isSym("?")) pos++;
      if (isSym("->")) { pos++; skipTypeAnnotation(); }
    }

    function isAttr() { return peek() && peek().type === "ATTR"; }

    var MOD_KWS = {
      "public":1,"private":1,"protected":1,"internal":1,"open":1,"abstract":1,"final":1,
      "override":1,"data":1,"sealed":1,"companion":1,"const":1,"lateinit":1,
      "vararg":1,"infix":1,"operator":1,"inline":1,"suspend":1,"inner":1
    };

    function collectMods() {
      var mods = {};
      while (pos < tokens.length) {
        if (isAttr()) {
          pos++;
          if (isSym("(")) skipBalanced("(", ")");
          continue;
        }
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

    function skipLineRest(startLine) {
      while (pos < tokens.length && tokens[pos].line === startLine) pos++;
    }

    function parseParamList() {
      expect("SYM", "(");
      var params = [];
      while (pos < tokens.length && !isSym(")")) {
        var pmods = collectMods();
        var isVal = false, isVar = false;
        if (isKw("val")) { isVal = true; pos++; }
        else if (isKw("var")) { isVar = true; pos++; }
        var pname = expect().value;
        var typeName = null;
        if (isSym(":")) {
          pos++;
          var tStart = peek();
          if (tStart && (tStart.type === "ID" || tStart.type === "KW")) typeName = tStart.value;
          skipTypeAnnotation();
        }
        var def = null;
        if (isSym("=")) { pos++; def = parseExpr(); }
        params.push({ name: pname, isVal: isVal, isVar: isVar, isVararg: !!pmods.vararg, typeName: typeName, def: def });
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
      while (pos < tokens.length) stmts.push(parseStmt());
      return stmts;
    }

    function parseStmt() {
      if (isKw("package") || isKw("import")) {
        var sl = tokens[pos++].line;
        skipLineRest(sl);
        if (isSym(";")) pos++;
        return { type: "noop" };
      }
      if (isKw("typealias")) {
        var tl = tokens[pos++].line;
        skipLineRest(tl);
        if (isSym(";")) pos++;
        return { type: "noop" };
      }
      var mods = collectMods();
      if (isSym(";")) { pos++; return { type: "noop" }; }
      if (isKw("class") || isKw("interface") || (mods.sealed && (isKw("class") || isKw("interface")))) {
        return parseClassOrInterface(mods, isKw("interface"));
      }
      if (isKw("enum")) {
        pos++;
        if (isKw("class")) pos++;
        return parseEnumDecl(mods);
      }
      if (isKw("object")) return parseObjectDecl(mods);
      if (isKw("fun")) return parseFuncDecl(mods);
      if (isKw("val") || isKw("var")) return parseVarDecl(mods);
      if (isKw("for")) return parseFor();
      if (isKw("while")) return parseWhile();
      if (isKw("do")) return parseDoWhile();
      if (isKw("return")) {
        var rl = tokens[pos++].line;
        var hasExpr = peek() && !isSym("}") && !isSym(";") && peek().line === rl;
        var expr = hasExpr ? parseExpr() : null;
        if (isSym(";")) pos++;
        return { type: "return", expr: expr };
      }
      if (isKw("throw")) {
        pos++;
        var tex = parseExpr();
        if (isSym(";")) pos++;
        return { type: "throw", expr: tex };
      }
      if (isKw("break")) { pos++; if (isSym(";")) pos++; return { type: "break" }; }
      if (isKw("continue")) { pos++; if (isSym(";")) pos++; return { type: "continue" }; }
      var ex = parseExpr();
      if (isSym(";")) pos++;
      return { type: "exprStmt", expr: ex };
    }

    function parseSuperList() {
      var supers = [];
      if (!isSym(":")) return supers;
      pos++;
      while (pos < tokens.length && !isSym("{") && !isSym(";")) {
        var sname = expect().value;
        while (isSym(".") && peek(1)) { pos++; sname += "." + expect().value; }
        if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
        var args = null;
        if (isSym("(")) args = parseArgList();
        supers.push({ name: sname, args: args });
        if (isSym(",")) pos++;
        else break;
      }
      return supers;
    }

    function parseClassMember(className) {
      var mmods = collectMods();
      if (isSym(";")) { pos++; return null; }
      if (isKw("init")) {
        pos++;
        return { kind: "init", body: parseBlock() };
      }
      if (isKw("constructor")) {
        pos++;
        var cparams = parseParamList();
        var delegate = null;
        if (isSym(":")) {
          pos++;
          var delKind = expect().value; // this or super
          var delArgs = parseArgList();
          delegate = { kind: delKind, args: delArgs };
        }
        var cbody = isSym("{") ? parseBlock() : [];
        return { kind: "constructor", params: cparams, delegate: delegate, body: cbody };
      }
      if (mmods.companion && isKw("object")) {
        pos++;
        var cname = (peek() && peek().type === "ID") ? tokens[pos++].value : "Companion";
        var cobj = parseObjectBody(cname, {}, []);
        return { kind: "companion", obj: cobj };
      }
      if (isKw("object")) {
        var od = parseObjectDecl(mmods);
        return { kind: "nested", decl: od };
      }
      if (isKw("class") || isKw("interface")) {
        var cd = parseClassOrInterface(mmods, isKw("interface"));
        return { kind: "nested", decl: cd };
      }
      if (isKw("enum")) {
        pos++;
        if (isKw("class")) pos++;
        return { kind: "nested", decl: parseEnumDecl(mmods) };
      }
      if (isKw("fun")) return { kind: "method", fn: parseFuncDecl(mmods) };
      if (isKw("val") || isKw("var")) return { kind: "prop", prop: parseVarDecl(mmods, true) };
      // Skip unknown token inside class safely
      pos++;
      return null;
    }

    function parseClassOrInterface(mods, isInterface) {
      pos++; // class or interface
      var name = expect("ID").value;
      if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
      // Optional private/public constructor keyword before primary params
      if (isKw("private") || isKw("public") || isKw("internal") || isKw("protected")) pos++;
      if (isKw("constructor")) pos++;
      var primaryParams = isSym("(") ? parseParamList() : [];
      var supers = parseSuperList();
      var members = [];
      if (isSym("{")) {
        pos++;
        while (pos < tokens.length && !isSym("}")) {
          var mem = parseClassMember(name);
          if (mem) members.push(mem);
        }
        expect("SYM", "}");
      }
      return {
        type: "classDecl",
        name: name,
        isInterface: isInterface,
        isData: !!mods.data,
        isSealed: !!mods.sealed,
        isAbstract: !!mods.abstract,
        isOpen: !!mods.open || !!mods.abstract || !!mods.sealed,
        primaryParams: primaryParams,
        supers: supers,
        members: members
      };
    }

    function parseEnumDecl(mods) {
      var name = expect("ID").value;
      var primaryParams = isSym("(") ? parseParamList() : [];
      var supers = parseSuperList();
      expect("SYM", "{");
      var entries = [];
      var members = [];
      while (pos < tokens.length && !isSym("}") && !isSym(";")) {
        var ename = expect("ID").value;
        var eargs = isSym("(") ? parseArgList() : [];
        if (isSym("{")) skipBalanced("{", "}");
        entries.push({ name: ename, args: eargs });
        if (isSym(",")) pos++;
        else break;
      }
      if (isSym(";")) {
        pos++;
        while (pos < tokens.length && !isSym("}")) {
          var mem = parseClassMember(name);
          if (mem) members.push(mem);
        }
      }
      expect("SYM", "}");
      return { type: "enumDecl", name: name, primaryParams: primaryParams, supers: supers, entries: entries, members: members };
    }

    function parseObjectBody(name, mods, supers) {
      var members = [];
      if (isSym("{")) {
        pos++;
        while (pos < tokens.length && !isSym("}")) {
          var mem = parseClassMember(name);
          if (mem) members.push(mem);
        }
        expect("SYM", "}");
      }
      return { type: "objectDecl", name: name, supers: supers, members: members };
    }

    function parseObjectDecl(mods) {
      pos++; // object
      var name = expect("ID").value;
      var supers = parseSuperList();
      return parseObjectBody(name, mods, supers);
    }

    function parseFuncDecl(mods) {
      pos++; // fun
      if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
      var first = expect().value;
      var receiver = null, name = first;
      // Extension function: fun ReceiverType.fnName(...) or fun Generic<T>.fnName(...)
      if (isSym("<")) {
        var nextEg = looksLikeGeneric(pos);
        if (nextEg !== -1 && tokens[nextEg] && tokens[nextEg].value === ".") {
          pos = nextEg;
        }
      }
      if (isSym(".")) {
        pos++;
        receiver = first;
        name = expect().value;
      }
      if (isSym("<")) { var eg2 = looksLikeGeneric(pos); if (eg2 !== -1) pos = eg2; }
      var params = parseParamList();
      if (isSym(":")) { pos++; skipTypeAnnotation(); }
      var body = null, exprBody = null;
      if (isSym("=")) {
        pos++;
        exprBody = parseExpr();
      } else if (isSym("{")) {
        body = parseBlock();
      }
      return { type: "funcDecl", name: name, receiver: receiver, params: params, body: body, exprBody: exprBody, mods: mods };
    }

    function parseVarDecl(mods, allowAccessor) {
      var isMutable = tokens[pos++].value === "var";
      var varLine = tokens[pos - 1].line;
      if (isSym("(")) {
        pos++;
        var names = [];
        while (pos < tokens.length && !isSym(")")) {
          var dn = expect().value;
          if (isSym(":")) { pos++; skipTypeAnnotation(); }
          names.push(dn);
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        expect("SYM", "=");
        var dex = parseExpr();
        if (isSym(";")) pos++;
        return { type: "destructureDecl", isMutable: isMutable, names: names, init: dex };
      }
      var name = expect().value;
      if (isSym(":")) { pos++; skipTypeAnnotation(); }
      var init = null;
      if (isSym("=")) { pos++; init = parseExpr(); }
      var getter = null, setter = null;
      if (allowAccessor) {
        while (pos < tokens.length && (isId("get") || isId("set")) && isSym("(", 1)) {
          var accKind = tokens[pos++].value;
          if (accKind === "get") {
            expect("SYM", "("); expect("SYM", ")");
            if (isSym("=")) { pos++; getter = { expr: parseExpr() }; }
            else if (isSym("{")) getter = { body: parseBlock() };
          } else {
            expect("SYM", "(");
            var sparam = expect().value;
            if (isSym(":")) { pos++; skipTypeAnnotation(); }
            expect("SYM", ")");
            setter = { param: sparam, body: parseBlock() };
          }
        }
      }
      if (isSym(";")) pos++;
      return { type: "varDecl", isMutable: isMutable, name: name, init: init, getter: getter, setter: setter, mods: mods, line: varLine };
    }

    function parseFor() {
      pos++; // for
      expect("SYM", "(");
      var pat;
      if (isSym("(")) {
        pos++;
        var names = [];
        while (pos < tokens.length && !isSym(")")) {
          names.push(expect().value);
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        pat = { tuple: names };
      } else {
        pat = { name: expect().value };
      }
      expect("KW", "in");
      var iter = parseExpr();
      expect("SYM", ")");
      var body = isSym("{") ? parseBlock() : [parseStmt()];
      return { type: "for", pat: pat, iter: iter, body: body };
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
      var body = parseBlock();
      expect("KW", "while");
      expect("SYM", "(");
      var cond = parseExpr();
      expect("SYM", ")");
      return { type: "doWhile", cond: cond, body: body };
    }

    function parseArgList() {
      expect("SYM", "(");
      var args = [];
      while (pos < tokens.length && !isSym(")")) {
        var argName = null;
        if (peek() && (peek().type === "ID" || peek().type === "KW") && isSym("=", 1)) {
          argName = tokens[pos++].value;
          pos++; // =
        }
        var spread = false;
        if (isSym("*")) { spread = true; pos++; }
        var val = parseExpr();
        args.push({ name: argName, value: val, spread: spread });
        if (isSym(",")) pos++;
      }
      expect("SYM", ")");
      return args;
    }

    // ---- Expressions ----
    function parseExpr() { return parseAssign(); }

    function parseAssign() {
      var left = parseElvis();
      var ops = ["=", "+=", "-=", "*=", "/=", "%="];
      var t = peek();
      if (t && t.type === "SYM" && ops.indexOf(t.value) !== -1) {
        var op = tokens[pos++].value;
        var right = parseAssign();
        return { type: "assign", op: op, target: left, value: right };
      }
      return left;
    }

    function parseElvis() {
      var left = parseOr();
      while (isSym("?:")) {
        pos++;
        left = { type: "elvis", left: left, right: parseOr() };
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
      while (isSym("==") || isSym("!=") || isSym("===") || isSym("!==")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseCmp() };
      }
      return left;
    }

    function parseCmp() {
      var left = parseInfix();
      while (true) {
        var prevLine = tokens[pos - 1] ? tokens[pos - 1].line : -1;
        if (isSym("<") || isSym("<=") || isSym(">") || isSym(">=")) {
          var op = tokens[pos++].value;
          left = { type: "bin", op: op, left: left, right: parseInfix() };
        } else if ((isKw("is") || isSym("!is")) && peek() && peek().line === prevLine) {
          var neg = tokens[pos++].value === "!is";
          var tn = expect().value;
          while (isSym(".") && peek(1)) { pos++; tn += "." + expect().value; }
          if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
          var nullable = isSym("?"); if (nullable) pos++;
          left = { type: "typeCheck", neg: neg, expr: left, typeName: tn, nullable: nullable };
        } else if ((isKw("in") || isSym("!in")) && peek() && peek().line === prevLine) {
          var negIn = tokens[pos++].value === "!in";
          left = { type: "inCheck", neg: negIn, expr: left, container: parseInfix() };
        } else {
          break;
        }
      }
      return left;
    }

    function parseInfix() {
      var left = parseRange();
      while (peek() && peek().type === "ID" && (peek().value === "to" || peek().value === "until" || peek().value === "downTo" || peek().value === "step")) {
        var op = tokens[pos++].value;
        var right = parseRange();
        left = { type: "infix", op: op, left: left, right: right };
      }
      return left;
    }

    function parseRange() {
      var left = parseAdd();
      while (isSym("..") || isSym("..<")) {
        var op = tokens[pos++].value;
        left = { type: "range", inclusive: op === "..", left: left, right: parseAdd() };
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
      var left = parseAs();
      while (isSym("*") || isSym("/") || isSym("%")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseAs() };
      }
      return left;
    }

    function parseAs() {
      var left = parseUnary();
      while (isKw("as")) {
        pos++;
        var safe = isSym("?");
        if (safe) pos++;
        var tn = expect().value;
        while (isSym(".") && peek(1)) { pos++; tn += "." + expect().value; }
        if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
        left = { type: "cast", safe: safe, expr: left, typeName: tn };
      }
      return left;
    }

    function parseUnary() {
      if (isSym("!") || isSym("-") || isSym("+") || isSym("++") || isSym("--")) {
        var op = tokens[pos++].value;
        return { type: "unary", op: op, expr: parseUnary() };
      }
      return parsePostfix();
    }

    function looksLikeLambdaStart() {
      if (!isSym("{")) return false;
      return true;
    }

    function parseLambda() {
      expect("SYM", "{");
      var params = null;
      // Detect parameter list before ->
      var scan = pos, depth = 0, arrowIdx = -1;
      while (scan < tokens.length) {
        var st = tokens[scan];
        if (st.value === "{" || st.value === "(" || st.value === "[") depth++;
        else if (st.value === "}" || st.value === ")" || st.value === "]") {
          if (depth === 0) break;
          depth--;
        } else if (depth === 0 && st.type === "SYM" && st.value === "->") {
          arrowIdx = scan;
          break;
        }
        scan++;
      }
      if (arrowIdx !== -1) {
        params = [];
        while (pos < arrowIdx) {
          if (isSym("(")) {
            pos++;
            var dnames = [];
            while (pos < arrowIdx && !isSym(")")) {
              dnames.push(expect().value);
              if (isSym(":")) { pos++; skipTypeAnnotation(); }
              if (isSym(",")) pos++;
            }
            expect("SYM", ")");
            params.push({ tuple: dnames });
          } else {
            var pn = expect().value;
            if (isSym(":")) { pos++; skipTypeAnnotation(); }
            params.push({ name: pn });
          }
          if (isSym(",")) pos++;
        }
        expect("SYM", "->");
      }
      var body = [];
      while (pos < tokens.length && !isSym("}")) body.push(parseStmt());
      expect("SYM", "}");
      return { type: "lambda", params: params, body: body };
    }

    function parsePostfix() {
      var expr = parsePrimary();
      while (pos < tokens.length) {
        var prevLine = tokens[pos - 1] ? tokens[pos - 1].line : -1;
        if (isSym("?.") || isSym(".")) {
          var safe = tokens[pos++].value === "?.";
          var member = expect().value;
          expr = { type: "member", obj: expr, name: member, safe: safe };
          continue;
        }
        if (isSym("!!")) {
          pos++;
          expr = { type: "notNull", expr: expr };
          continue;
        }
        if (isSym("++") || isSym("--")) {
          if (peek().line === prevLine) {
            expr = { type: "postInc", op: tokens[pos++].value, expr: expr };
            continue;
          }
        }
        if (isSym("[")) {
          pos++;
          var idx = parseExpr();
          expect("SYM", "]");
          expr = { type: "index", obj: expr, index: idx };
          continue;
        }
        // Generic call hint like emptyList<String>()
        if (isSym("<")) {
          var eg = looksLikeGeneric(pos);
          if (eg !== -1 && tokens[eg] && (tokens[eg].value === "(" || tokens[eg].value === "{")) {
            pos = eg;
          }
        }
        if (isSym("(") && peek().line === prevLine) {
          var args = parseArgList();
          if (isSym("{") && peek().line === tokens[pos - 1].line) {
            args.push({ name: null, value: parseLambda(), spread: false });
          }
          expr = { type: "call", callee: expr, args: args };
          continue;
        }
        if (isSym("{") && looksLikeLambdaStart() && (expr.type === "id" || expr.type === "member" || expr.type === "call")) {
          // Only attach trailing lambda on the same line (or right after a call/member/id that isn't a block-taking keyword)
          if (peek().line === prevLine) {
            var lam = parseLambda();
            expr = { type: "call", callee: expr, args: [{ name: null, value: lam, spread: false }] };
            continue;
          }
        }
        break;
      }
      return expr;
    }

    function parseIfExpr() {
      pos++; // if
      expect("SYM", "(");
      var cond = parseExpr();
      expect("SYM", ")");
      var thenB = isSym("{") ? parseBlock() : [parseStmt()];
      var elseB = null;
      if (isKw("else")) {
        pos++;
        if (isKw("if")) elseB = [{ type: "exprStmt", expr: parseIfExpr() }];
        else elseB = isSym("{") ? parseBlock() : [parseStmt()];
      }
      return { type: "ifExpr", cond: cond, thenB: thenB, elseB: elseB };
    }

    function parseWhenExpr() {
      pos++; // when
      var subject = null;
      if (isSym("(")) {
        pos++;
        subject = parseExpr();
        expect("SYM", ")");
      }
      expect("SYM", "{");
      var arms = [];
      while (pos < tokens.length && !isSym("}")) {
        if (isSym(";")) { pos++; continue; }
        if (isKw("else")) {
          pos++;
          expect("SYM", "->");
          var eb = isSym("{") ? parseBlock() : [parseStmt()];
          arms.push({ isElse: true, body: eb });
          continue;
        }
        var conds = [];
        while (pos < tokens.length && !isSym("->")) {
          if (isKw("in") || isSym("!in")) {
            var negIn = tokens[pos++].value === "!in";
            conds.push({ kind: "in", neg: negIn, expr: parseExpr() });
          } else if (isKw("is") || isSym("!is")) {
            var negIs = tokens[pos++].value === "!is";
            var tn = expect().value;
            while (isSym(".") && peek(1)) { pos++; tn += "." + expect().value; }
            if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
            conds.push({ kind: "is", neg: negIs, typeName: tn });
          } else {
            conds.push({ kind: "val", expr: parseExpr() });
          }
          if (isSym(",")) pos++;
          else break;
        }
        expect("SYM", "->");
        var ab = isSym("{") ? parseBlock() : [parseStmt()];
        arms.push({ isElse: false, conds: conds, body: ab });
      }
      expect("SYM", "}");
      return { type: "whenExpr", subject: subject, arms: arms };
    }

    function parseTryExpr() {
      pos++; // try
      var tryB = parseBlock();
      var catches = [];
      var finallyB = null;
      while (isKw("catch")) {
        pos++;
        expect("SYM", "(");
        var errVar = expect().value;
        var errType = "Exception";
        if (isSym(":")) { pos++; errType = expect().value; }
        expect("SYM", ")");
        catches.push({ errVar: errVar, errType: errType, block: parseBlock() });
      }
      if (isKw("finally")) {
        pos++;
        finallyB = parseBlock();
      }
      return { type: "tryExpr", tryB: tryB, catches: catches, finallyB: finallyB };
    }

    function parsePrimary() {
      var t = peek();
      if (!t) throw ktErr("Unexpected end of input");
      if (t.type === "NUM") { pos++; return { type: "lit", value: t.value, isInt: t.isInt }; }
      if (t.type === "STR") { pos++; return { type: "lit", value: t.value }; }
      if (t.type === "ISTR") { pos++; return { type: "istr", parts: t.parts }; }
      if (t.type === "KW" && t.value === "true") { pos++; return { type: "lit", value: true }; }
      if (t.type === "KW" && t.value === "false") { pos++; return { type: "lit", value: false }; }
      if (t.type === "KW" && t.value === "null") { pos++; return { type: "lit", value: null }; }
      if (t.type === "KW" && t.value === "this") { pos++; return { type: "this" }; }
      if (t.type === "KW" && t.value === "super") { pos++; return { type: "super" }; }
      if (isKw("if")) return parseIfExpr();
      if (isKw("when")) return parseWhenExpr();
      if (isKw("try")) return parseTryExpr();
      if (isKw("return")) {
        var rl = tokens[pos++].line;
        var hasR = peek() && !isSym("}") && !isSym(";") && peek().line === rl;
        return { type: "returnExpr", expr: hasR ? parseExpr() : null };
      }
      if (isKw("throw")) {
        pos++;
        return { type: "throwExpr", expr: parseExpr() };
      }
      if (isSym("::")) {
        pos++;
        var fnRef = expect().value;
        return { type: "fnRef", name: fnRef };
      }
      if (isSym("{")) return parseLambda();
      if (isSym("(")) {
        pos++;
        var inner = parseExpr();
        expect("SYM", ")");
        return inner;
      }
      if (t.type === "ID") {
        pos++;
        return { type: "id", name: t.value };
      }
      throw ktErr("Unexpected token '" + t.value + "' on line " + t.line);
    }

    return { topLevel: parseTopLevel, expr: parseExpr };
  }

  // ---- Runtime ----
  var classes = {};
  var extensions = {}; // typeKey -> { fnName -> fn }
  var globalScope = { parent: null, vars: {}, consts: {}, thisObj: null };
  var stepCounter = 0;

  function tick() {
    stepCounter++;
    if (stepCounter > 500000) throw ktErr("Execution step limit exceeded (possible infinite loop)");
  }

  function newScope(parent, thisObj) {
    return { parent: parent, vars: {}, consts: {}, thisObj: thisObj !== undefined ? thisObj : null };
  }

  function findScope(scope, name) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) return cur;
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
      }
      cur = cur.parent;
    }
    throw ktErr("Unresolved reference: " + name);
  }

  function writeVar(scope, name, val) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) {
        if (cur.consts[name]) throw ktErr("Val '" + name + "' cannot be reassigned");
        cur.vars[name] = val;
        return;
      }
      if (cur.thisObj) {
        var w = tryWriteInstanceMember(cur.thisObj, name, val);
        if (w) return;
      }
      cur = cur.parent;
    }
    throw ktErr("Unresolved reference: " + name);
  }

  function resolveThis(scope) {
    var cur = scope;
    while (cur) {
      if (cur.thisObj) return cur.thisObj;
      cur = cur.parent;
    }
    return null;
  }

  function tryReadInstanceMember(inst, name) {
    if (!inst || !inst.__ktInstance) return { found: false };
    var cls = inst.__class;
    var c = cls;
    while (c) {
      if (c.getters && c.getters[name]) {
        return { found: true, value: c.getters[name](inst) };
      }
      if (c.methods && c.methods[name]) {
        return { found: true, value: bindMethod(inst, c.methods[name]) };
      }
      c = c.superClass;
    }
    if (Object.prototype.hasOwnProperty.call(inst.fields, name)) {
      return { found: true, value: inst.fields[name] };
    }
    return { found: false };
  }

  function tryWriteInstanceMember(inst, name, val) {
    if (!inst || !inst.__ktInstance) return false;
    var c = inst.__class;
    while (c) {
      if (c.setters && c.setters[name]) {
        c.setters[name](inst, val);
        return true;
      }
      c = c.superClass;
    }
    if (Object.prototype.hasOwnProperty.call(inst.fields, name)) {
      inst.fields[name] = val;
      return true;
    }
    return false;
  }

  function bindMethod(inst, fn) {
    return function (callArgs) {
      return fn(callArgs, inst);
    };
  }

  function typeTagOf(v) {
    if (isNullish(v)) return "Null";
    if (typeof v === "boolean") return "Boolean";
    if (typeof v === "number") return Number.isInteger(v) ? "Int" : "Double";
    if (typeof v === "string") return "String";
    if (Array.isArray(v)) return "List";
    if (v && v.__ktSet) return "Set";
    if (v && v.__ktMap) return "Map";
    if (v && v.__ktPair) return "Pair";
    if (v && v.__ktTriple) return "Triple";
    if (v && v.__ktEnum) return v.enumName;
    if (v && v.__ktInstance) return v.__class.name;
    return "Any";
  }

  function isTypeMatch(v, typeName) {
    if (typeName === "Any") return !isNullish(v);
    if (isNullish(v)) return false;
    if (typeName === "String") return typeof v === "string";
    if (typeName === "Int") return typeof v === "number" && Number.isInteger(v);
    if (typeName === "Double" || typeName === "Float") return typeof v === "number";
    if (typeName === "Number") return typeof v === "number";
    if (typeName === "Boolean") return typeof v === "boolean";
    if (typeName === "List" || typeName === "MutableList") return Array.isArray(v);
    if (typeName === "Set" || typeName === "MutableSet") return !!(v && v.__ktSet);
    if (typeName === "Map" || typeName === "MutableMap") return !!(v && v.__ktMap);
    if (typeName === "Pair") return !!(v && v.__ktPair);
    if (typeName === "Triple") return !!(v && v.__ktTriple);
    if (v && v.__ktEnum) return v.enumName === typeName;
    if (v && v.__ktInstance) {
      var shortName = typeName.indexOf(".") !== -1 ? typeName.split(".").pop() : typeName;
      var c = v.__class;
      while (c) {
        if (c.name === typeName || c.name === shortName) return true;
        if (c.interfaces && c.interfaces.some(function (it) { return it === typeName || it === shortName; })) return true;
        c = c.superClass;
      }
      return false;
    }
    if (v && v.__ktError) {
      return v.typeName === typeName || typeName === "Exception" || typeName === "Throwable" || typeName === "RuntimeException";
    }
    return false;
  }

  function buildArgs(callArgs) {
    if (callArgs && callArgs.__ktArgs) return callArgs;
    return { __ktArgs: true, pos: callArgs || [], named: {} };
  }

  function evalCallArgs(argNodes, scope) {
    var posArgs = [], named = {};
    for (var i = 0; i < argNodes.length; i++) {
      var a = argNodes[i];
      var val = evalExpr(a.value, scope);
      if (a.name) named[a.name] = val;
      else if (a.spread && Array.isArray(val)) {
        for (var j = 0; j < val.length; j++) posArgs.push(val[j]);
      } else posArgs.push(val);
    }
    return { __ktArgs: true, pos: posArgs, named: named };
  }

  function invokeCallable(fn, argsObj, receiver) {
    if (typeof fn !== "function") throw ktErr("Value is not callable");
    return fn(buildArgs(argsObj && argsObj.__ktArgs ? argsObj : argsObj), receiver);
  }

  function bindParams(params, argsObj, scope, declScope) {
    var posIdx = 0;
    for (var i = 0; i < params.length; i++) {
      var p = params[i];
      if (p.isVararg) {
        var rest = argsObj.pos.slice(posIdx);
        posIdx = argsObj.pos.length;
        scope.vars[p.name] = rest;
        scope.consts[p.name] = true;
        continue;
      }
      var hasNamed = Object.prototype.hasOwnProperty.call(argsObj.named, p.name);
      var val;
      if (hasNamed) val = argsObj.named[p.name];
      else if (posIdx < argsObj.pos.length) val = argsObj.pos[posIdx++];
      else if (p.def) val = evalExpr(p.def, declScope || scope);
      else val = undefined;
      scope.vars[p.name] = val;
      scope.consts[p.name] = !p.isVar;
    }
  }

  function makeKotlinFunction(fnNode, closureScope) {
    return function (argsObj, receiver) {
      var fs = newScope(closureScope, receiver !== undefined ? receiver : null);
      bindParams(fnNode.params, buildArgs(argsObj), fs, receiver ? fs : closureScope);
      try {
        if (fnNode.exprBody) {
          return evalExpr(fnNode.exprBody, fs);
        }
        var res = evalStmts(fnNode.body || [], fs, false);
        if (res && res.__signal === "return") return res.value;
      } catch (sig) {
        if (sig && sig.__signal === "return") return sig.value;
        throw sig;
      }
      return undefined;
    };
  }

  function makeLambdaFn(lamNode, closureScope) {
    return function (argsObj, receiver) {
      var ls = newScope(closureScope, receiver !== undefined ? receiver : null);
      var a = buildArgs(argsObj);
      if (lamNode.params === null) {
        ls.vars["it"] = a.pos[0];
        ls.consts["it"] = true;
      } else {
        for (var i = 0; i < lamNode.params.length; i++) {
          var p = lamNode.params[i];
          var val = a.pos[i];
          if (p.tuple) {
            assignDestructure(ls, p.tuple, val, false);
          } else {
            ls.vars[p.name] = val;
            ls.consts[p.name] = true;
          }
        }
      }
      var lastVal = undefined;
      var stmts = lamNode.body || [];
      for (var s = 0; s < stmts.length; s++) {
        tick();
        if (s === stmts.length - 1 && stmts[s].type === "exprStmt") {
          lastVal = evalExpr(stmts[s].expr, ls);
        } else {
          var r = evalStmt(stmts[s], ls);
          if (r && r.__signal === "return") return r.value;
        }
      }
      return lastVal;
    };
  }

  function assignDestructure(scope, names, val, isMutable) {
    var parts = [];
    if (val && (val.__ktPair || (typeof val === "object" && !Array.isArray(val) && !val.__ktInstance && "first" in val && "second" in val && !("third" in val)))) parts = [val.first, val.second];
    else if (val && (val.__ktTriple || (typeof val === "object" && !Array.isArray(val) && !val.__ktInstance && "first" in val && "second" in val && "third" in val))) parts = [val.first, val.second, val.third];
    else if (val && val.__ktMapEntry) parts = [val.key, val.value];
    else if (Array.isArray(val)) parts = val;
    else if (val && val.__ktInstance && val.__class.dataFields) {
      parts = val.__class.dataFields.map(function (f) { return val.fields[f]; });
    } else if (val && val.__ktInstance) {
      for (var k = 0; k < names.length; k++) {
        var compFn = tryReadInstanceMember(val, "component" + (k + 1));
        parts.push(compFn.found && typeof compFn.value === "function" ? compFn.value(buildArgs([])) : undefined);
      }
    }
    for (var i = 0; i < names.length; i++) {
      if (names[i] !== "_") {
        scope.vars[names[i]] = parts[i];
        scope.consts[names[i]] = !isMutable;
      }
    }
  }

  function registerExtension(typeKey, fnName, fn) {
    if (!extensions[typeKey]) extensions[typeKey] = {};
    extensions[typeKey][fnName] = fn;
  }

  function lookupExtension(obj, name) {
    var tag = typeTagOf(obj);
    if (extensions[tag] && extensions[tag][name]) return extensions[tag][name];
    if (extensions["Any"] && extensions["Any"][name]) return extensions["Any"][name];
    return null;
  }

  function initClassMembers(cls, members, declScope) {
    for (var i = 0; i < members.length; i++) {
      var m = members[i];
      if (m.kind === "method") {
        if (m.fn.receiver) {
          registerExtension(m.fn.receiver, m.fn.name, makeKotlinFunction(m.fn, declScope));
        } else {
          cls.methods[m.fn.name] = makeKotlinFunction(m.fn, declScope);
        }
      } else if (m.kind === "prop") {
        cls.props.push(m.prop);
        (function (prop) {
          if (prop.getter) {
            cls.getters[prop.name] = function (inst) {
              var gs = newScope(declScope, inst);
              if (prop.getter.expr) return evalExpr(prop.getter.expr, gs);
              var r = evalStmts(prop.getter.body || [], gs, false);
              return r && r.__signal === "return" ? r.value : undefined;
            };
          }
          if (prop.setter) {
            cls.setters[prop.name] = function (inst, newVal) {
              var ss = newScope(declScope, inst);
              ss.vars[prop.setter.param] = newVal;
              ss.vars["field"] = inst.fields[prop.name];
              var res = evalStmts(prop.setter.body || [], ss, false);
              inst.fields[prop.name] = ss.vars["field"];
              return res;
            };
          }
        })(m.prop);
      } else if (m.kind === "init") {
        cls.inits.push(m.body);
      } else if (m.kind === "constructor") {
        cls.secondaryConstructors.push(m);
      } else if (m.kind === "companion") {
        var compObj = buildObjectInstance(m.obj, declScope);
        cls.companion = compObj;
      } else if (m.kind === "nested") {
        var nestedVal = evalDecl(m.decl, declScope);
        cls.nested[m.decl.name] = nestedVal;
      }
    }
  }

  function buildObjectInstance(objNode, declScope) {
    var objCls = {
      name: objNode.name,
      isData: false,
      isObject: true,
      superClass: null,
      interfaces: [],
      methods: {},
      getters: {},
      setters: {},
      props: [],
      inits: [],
      secondaryConstructors: [],
      nested: {},
      companion: null,
      declScope: declScope
    };
    (objNode.supers || []).forEach(function (s) {
      if (classes[s.name]) {
        if (!classes[s.name].isInterface && !objCls.superClass) objCls.superClass = classes[s.name];
        else objCls.interfaces.push(s.name);
      }
    });
    initClassMembers(objCls, objNode.members || [], declScope);
    var inst = instantiateClass(objCls, buildArgs([]));
    return inst;
  }

  function instantiateClass(cls, argsObj) {
    if (cls.isInterface || cls.isAbstract) {
      throw ktErr("Cannot instantiate " + (cls.isInterface ? "interface " : "abstract class ") + cls.name);
    }
    var inst = { __ktInstance: true, __class: cls, fields: {} };

    function runInitChain(c, cArgs) {
      var ctorScope = newScope(c.declScope, inst);
      if (c.primaryParams && c.primaryParams.length) {
        bindParams(c.primaryParams, cArgs, ctorScope, c.declScope);
        c.primaryParams.forEach(function (p) {
          if (p.isVal || p.isVar) inst.fields[p.name] = ctorScope.vars[p.name];
        });
      }
      // Run superclass constructor if present
      var superEntry = (c.supers || []).find(function (s) {
        return classes[s.name] && !classes[s.name].isInterface && s.args !== null;
      });
      if (c.superClass) {
        var superArgs = superEntry ? evalCallArgs(superEntry.args, ctorScope) : buildArgs([]);
        runInitChain(c.superClass, superArgs);
      }
      // Initialize properties and init blocks in declaration order
      for (var pi = 0; pi < c.props.length; pi++) {
        var pr = c.props[pi];
        if (!pr.getter) {
          inst.fields[pr.name] = pr.init ? evalExpr(pr.init, ctorScope) : undefined;
        }
      }
      for (var ii = 0; ii < c.inits.length; ii++) {
        evalStmts(c.inits[ii], newScope(ctorScope, inst), false);
      }
    }

    runInitChain(cls, argsObj);

    // Wire custom toString if class overrides it
    var toStr = tryReadInstanceMember(inst, "toString");
    if (toStr.found && typeof toStr.value === "function") {
      inst.__syncToString = function () { return toStr.value(buildArgs([])); };
    }

    // Wire data class copy / equals / toString helpers
    if (cls.isData) {
      if (!cls.methods.copy) {
        cls.methods.copy = function (cArgs, selfInst) {
          var newFields = {};
          cls.dataFields.forEach(function (df) {
            newFields[df] = Object.prototype.hasOwnProperty.call(cArgs.named, df) ? cArgs.named[df] : selfInst.fields[df];
          });
          var copyArgs = cls.primaryParams.map(function (p) { return newFields[p.name]; });
          return instantiateClass(cls, buildArgs(copyArgs));
        };
      }
      if (!cls.methods.equals) {
        cls.methods.equals = function (eArgs, selfInst) {
          return deepEqual(selfInst, eArgs.pos[0]);
        };
      }
    }
    return inst;
  }

  function makeClassConstructor(cls) {
    var fn = function (argsObj) {
      return instantiateClass(cls, buildArgs(argsObj));
    };
    fn.__ktClass = cls;
    return fn;
  }

  function evalDecl(node, scope) {
    if (node.type === "classDecl") {
      var cls = {
        name: node.name,
        isInterface: node.isInterface,
        isData: node.isData,
        isSealed: node.isSealed,
        isAbstract: node.isAbstract,
        primaryParams: node.primaryParams,
        dataFields: node.isData ? node.primaryParams.filter(function (p) { return p.isVal || p.isVar; }).map(function (p) { return p.name; }) : [],
        supers: node.supers,
        superClass: null,
        interfaces: [],
        methods: {},
        getters: {},
        setters: {},
        props: [],
        inits: [],
        secondaryConstructors: [],
        nested: {},
        companion: null,
        declScope: scope
      };
      (node.supers || []).forEach(function (s) {
        var baseName = s.name.indexOf(".") !== -1 ? s.name.split(".").pop() : s.name;
        var base = classes[s.name] || classes[baseName];
        if (base) {
          if (base.isInterface) cls.interfaces.push(base.name);
          else if (!cls.superClass) cls.superClass = base;
        }
      });
      classes[node.name] = cls;
      // Inherit default interface methods not overridden
      cls.interfaces.forEach(function (iname) {
        var icls = classes[iname];
        if (icls) {
          Object.keys(icls.methods).forEach(function (mn) {
            if (!cls.methods[mn]) cls.methods[mn] = icls.methods[mn];
          });
        }
      });
      initClassMembers(cls, node.members || [], scope);
      var ctor = makeClassConstructor(cls);
      scope.vars[node.name] = ctor;
      scope.consts[node.name] = true;
      return ctor;
    }
    if (node.type === "enumDecl") {
      var enumCls = {
        name: node.name,
        isEnum: true,
        isData: false,
        primaryParams: node.primaryParams,
        supers: node.supers,
        superClass: null,
        interfaces: [],
        methods: {},
        getters: {},
        setters: {},
        props: [],
        inits: [],
        secondaryConstructors: [],
        nested: {},
        companion: null,
        declScope: scope
      };
      initClassMembers(enumCls, node.members || [], scope);
      var enumValues = [];
      var enumObj = {
        __ktEnumType: true,
        name: node.name,
        entries: enumValues,
        values: function () { return enumValues.slice(); },
        valueOf: function (argsObj) {
          var target = buildArgs(argsObj).pos[0];
          var found = enumValues.find(function (ev) { return ev.name === target; });
          if (!found) throw ktErr("No enum constant " + node.name + "." + target, "IllegalArgumentException");
          return found;
        }
      };
      node.entries.forEach(function (ent, idx) {
        var inst = instantiateClass(enumCls, evalCallArgs(ent.args, scope));
        inst.__ktEnum = true;
        inst.enumName = node.name;
        inst.name = ent.name;
        inst.ordinal = idx;
        inst.fields.name = ent.name;
        inst.fields.ordinal = idx;
        enumValues.push(inst);
        enumObj[ent.name] = inst;
      });
      classes[node.name] = enumCls;
      scope.vars[node.name] = enumObj;
      scope.consts[node.name] = true;
      return enumObj;
    }
    if (node.type === "objectDecl") {
      var objInst = buildObjectInstance(node, scope);
      scope.vars[node.name] = objInst;
      scope.consts[node.name] = true;
      return objInst;
    }
    return null;
  }

  // ---- Built-in methods on primitive / collection values ----
  function callBuiltinMethod(obj, name, argsObj, scope) {
    var args = argsObj.pos;
    // Member methods on class instances take precedence over extension / scope functions
    if (obj && obj.__ktInstance) {
      var memInst = tryReadInstanceMember(obj, name);
      if (memInst.found && typeof memInst.value === "function") return memInst.value(argsObj);
    }

    // Universal scope functions
    if (name === "let") return invokeCallable(args[0], [obj]);
    if (name === "also") { invokeCallable(args[0], [obj]); return obj; }
    if (name === "apply" && typeof args[0] === "function") { invokeCallable(args[0], [obj], obj); return obj; }
    if (name === "run" && typeof args[0] === "function") return invokeCallable(args[0], [obj], obj);
    if (name === "takeIf") return invokeCallable(args[0], [obj]) ? obj : null;
    if (name === "takeUnless") return !invokeCallable(args[0], [obj]) ? obj : null;
    if (name === "toString") return fmtVal(obj);
    if (name === "equals") return deepEqual(obj, args[0]);
    if (name === "to") return makePair(obj, args[0]);

    // Check user-defined extension functions first
    var ext = lookupExtension(obj, name);
    if (ext) return invokeCallable(ext, argsObj, obj);

    // String
    if (typeof obj === "string") {
      if (name === "uppercase") return obj.toUpperCase();
      if (name === "lowercase") return obj.toLowerCase();
      if (name === "trim") return obj.trim();
      if (name === "trimStart") return obj.replace(/^\s+/, "");
      if (name === "trimEnd") return obj.replace(/\s+$/, "");
      if (name === "trimIndent") {
        var lines = obj.replace(/^\r?\n/, "").replace(/\r?\n[ \t]*$/, "").split("\n");
        var minIndent = Infinity;
        lines.forEach(function (l) {
          if (l.trim().length > 0) {
            var m = /^[ \t]*/.exec(l);
            if (m && m[0].length < minIndent) minIndent = m[0].length;
          }
        });
        if (!isFinite(minIndent)) minIndent = 0;
        return lines.map(function (l) { return l.slice(minIndent); }).join("\n");
      }
      if (name === "isEmpty") return obj.length === 0;
      if (name === "isNotEmpty") return obj.length > 0;
      if (name === "isBlank") return obj.trim().length === 0;
      if (name === "isNotBlank") return obj.trim().length > 0;
      if (name === "split") return obj.split(args[0]);
      if (name === "replace") return obj.split(args[0]).join(args[1]);
      if (name === "contains") return obj.indexOf(args[0]) !== -1;
      if (name === "startsWith") return obj.indexOf(args[0]) === 0;
      if (name === "endsWith") return obj.slice(obj.length - String(args[0]).length) === String(args[0]);
      if (name === "substring") return args.length >= 2 ? obj.slice(args[0], args[1]) : obj.slice(args[0]);
      if (name === "indexOf") return obj.indexOf(args[0], args[1] || 0);
      if (name === "reversed") return obj.split("").reverse().join("");
      if (name === "repeat") return obj.repeat(args[0]);
      if (name === "padStart") return obj.padStart(args[0], args[1] || " ");
      if (name === "padEnd") return obj.padEnd(args[0], args[1] || " ");
      if (name === "lines") return obj.split(/\r?\n/);
      if (name === "take") return obj.slice(0, args[0]);
      if (name === "drop") return obj.slice(args[0]);
      if (name === "first") { if (!obj.length) throw ktErr("Char sequence is empty"); return obj.charAt(0); }
      if (name === "last") { if (!obj.length) throw ktErr("Char sequence is empty"); return obj.charAt(obj.length - 1); }
      if (name === "toInt") {
        if (!/^[+-]?\d+$/.test(obj.trim())) throw ktErr("For input string: " + obj, "NumberFormatException");
        return parseInt(obj.trim(), 10);
      }
      if (name === "toIntOrNull") {
        return /^[+-]?\d+$/.test(obj.trim()) ? parseInt(obj.trim(), 10) : null;
      }
      if (name === "toDouble") {
        var dv = Number(obj.trim());
        if (obj.trim() === "" || isNaN(dv)) throw ktErr("For input string: " + obj, "NumberFormatException");
        return dv;
      }
      if (name === "toDoubleOrNull") {
        var dv2 = Number(obj.trim());
        return obj.trim() !== "" && !isNaN(dv2) ? dv2 : null;
      }
      if (name === "toList") return obj.split("");
      if (name === "any") return obj.split("").some(function (c) { return !!invokeCallable(args[0], [c]); });
      if (name === "all") return obj.split("").every(function (c) { return !!invokeCallable(args[0], [c]); });
      if (name === "count") return args[0] ? obj.split("").filter(function (c) { return !!invokeCallable(args[0], [c]); }).length : obj.length;
      if (name === "filter") return obj.split("").filter(function (c) { return !!invokeCallable(args[0], [c]); }).join("");
      if (name === "map") return obj.split("").map(function (c) { return invokeCallable(args[0], [c]); });
    }

    // Number
    if (typeof obj === "number") {
      if (name === "toInt") return Math.trunc(obj);
      if (name === "toDouble" || name === "toFloat") return Number(obj);
      if (name === "toLong") return Math.trunc(obj);
      if (name === "coerceIn") {
        var lo = args[0], hi = args[1];
        return Math.min(Math.max(obj, lo), hi);
      }
      if (name === "coerceAtLeast") return Math.max(obj, args[0]);
      if (name === "coerceAtMost") return Math.min(obj, args[0]);
    }

    // Range
    if (obj && obj.__ktRange) {
      var rArr = expandRange(obj);
      return callBuiltinMethod(rArr, name, argsObj, scope);
    }

    // Set
    if (obj && obj.__ktSet) {
      if (name === "contains") return obj.items.some(function (x) { return deepEqual(x, args[0]); });
      if (name === "isEmpty") return obj.items.length === 0;
      if (name === "isNotEmpty") return obj.items.length > 0;
      if (name === "add") {
        if (obj.items.some(function (x) { return deepEqual(x, args[0]); })) return false;
        obj.items.push(args[0]);
        return true;
      }
      if (name === "remove") {
        var idx = obj.items.findIndex(function (x) { return deepEqual(x, args[0]); });
        if (idx === -1) return false;
        obj.items.splice(idx, 1);
        return true;
      }
      if (name === "clear") { obj.items.length = 0; return undefined; }
      if (name === "toList" || name === "toMutableList") return obj.items.slice();
      if (name === "toSet") return makeSet(obj.items, false);
      if (name === "toMutableSet") return makeSet(obj.items, true);
      if (name === "union") return makeSet(obj.items.concat(args[0] && args[0].__ktSet ? args[0].items : args[0]), false);
      if (name === "intersect") {
        var other = args[0] && args[0].__ktSet ? args[0].items : args[0];
        return makeSet(obj.items.filter(function (x) { return other.some(function (y) { return deepEqual(x, y); }); }), false);
      }
      return callBuiltinMethod(obj.items, name, argsObj, scope);
    }

    // Map
    if (obj && obj.__ktMap) {
      if (name === "isEmpty") return obj.entries.length === 0;
      if (name === "isNotEmpty") return obj.entries.length > 0;
      if (name === "containsKey") return obj.entries.some(function (e) { return deepEqual(e[0], args[0]); });
      if (name === "containsValue") return obj.entries.some(function (e) { return deepEqual(e[1], args[0]); });
      if (name === "getOrDefault") {
        var f = obj.entries.find(function (e) { return deepEqual(e[0], args[0]); });
        return f ? f[1] : args[1];
      }
      if (name === "getOrElse") {
        var f2 = obj.entries.find(function (e) { return deepEqual(e[0], args[0]); });
        return f2 ? f2[1] : invokeCallable(args[1], []);
      }
      if (name === "getOrPut") {
        var f3 = obj.entries.find(function (e) { return deepEqual(e[0], args[0]); });
        if (f3) return f3[1];
        var nv = invokeCallable(args[1], []);
        obj.entries.push([args[0], nv]);
        return nv;
      }
      if (name === "put") {
        var idxM = obj.entries.findIndex(function (e) { return deepEqual(e[0], args[0]); });
        if (idxM >= 0) { var prev = obj.entries[idxM][1]; obj.entries[idxM][1] = args[1]; return prev; }
        obj.entries.push([args[0], args[1]]);
        return null;
      }
      if (name === "remove") {
        var idxR = obj.entries.findIndex(function (e) { return deepEqual(e[0], args[0]); });
        if (idxR === -1) return null;
        var removed = obj.entries[idxR][1];
        obj.entries.splice(idxR, 1);
        return removed;
      }
      if (name === "clear") { obj.entries.length = 0; return undefined; }
      if (name === "forEach") {
        obj.entries.forEach(function (e) { invokeCallable(args[0], [{ __ktMapEntry: true, key: e[0], value: e[1] }]); });
        return undefined;
      }
      if (name === "map") {
        return obj.entries.map(function (e) { return invokeCallable(args[0], [{ __ktMapEntry: true, key: e[0], value: e[1] }]); });
      }
      if (name === "mapValues") {
        return makeMap(obj.entries.map(function (e) { return [e[0], invokeCallable(args[0], [{ __ktMapEntry: true, key: e[0], value: e[1] }])]; }), false);
      }
      if (name === "filter") {
        return makeMap(obj.entries.filter(function (e) { return !!invokeCallable(args[0], [{ __ktMapEntry: true, key: e[0], value: e[1] }]); }), false);
      }
      if (name === "filterKeys") {
        return makeMap(obj.entries.filter(function (e) { return !!invokeCallable(args[0], [e[0]]); }), false);
      }
      if (name === "filterValues") {
        return makeMap(obj.entries.filter(function (e) { return !!invokeCallable(args[0], [e[1]]); }), false);
      }
      if (name === "toMap") return makeMap(obj.entries, false);
      if (name === "toMutableMap") return makeMap(obj.entries, true);
      if (name === "toList") return obj.entries.map(function (e) { return makePair(e[0], e[1]); });
    }

    // Result (runCatching)
    if (obj && obj.__ktResult) {
      if (name === "getOrNull") return obj.ok ? obj.value : null;
      if (name === "exceptionOrNull") return obj.ok ? null : obj.error;
      if (name === "getOrThrow") {
        if (obj.ok) return obj.value;
        throw obj.rawError || ktErr(fmtVal(obj.error));
      }
      if (name === "getOrDefault") return obj.ok ? obj.value : args[0];
      if (name === "getOrElse") return obj.ok ? obj.value : invokeCallable(args[0], [obj.error]);
      if (name === "onSuccess") { if (obj.ok) invokeCallable(args[0], [obj.value]); return obj; }
      if (name === "onFailure") { if (!obj.ok) invokeCallable(args[0], [obj.error]); return obj; }
      if (name === "map") { return obj.ok ? { __ktResult: true, ok: true, value: invokeCallable(args[0], [obj.value]) } : obj; }
      if (name === "fold") { return obj.ok ? invokeCallable(args[0], [obj.value]) : invokeCallable(args[1], [obj.error]); }
    }

    // List / Array
    if (Array.isArray(obj)) {
      if (name === "isEmpty") return obj.length === 0;
      if (name === "isNotEmpty") return obj.length > 0;
      if (name === "first") {
        if (args[0]) {
          var ff = obj.find(function (x) { return !!invokeCallable(args[0], [x]); });
          if (ff === undefined && !obj.some(function (x) { return !!invokeCallable(args[0], [x]); })) throw ktErr("Collection contains no element matching the predicate.", "NoSuchElementException");
          return ff;
        }
        if (!obj.length) throw ktErr("List is empty.", "NoSuchElementException");
        return obj[0];
      }
      if (name === "firstOrNull" || name === "find") {
        if (args[0]) {
          for (var fi = 0; fi < obj.length; fi++) if (invokeCallable(args[0], [obj[fi]])) return obj[fi];
          return null;
        }
        return obj.length ? obj[0] : null;
      }
      if (name === "last") {
        if (!obj.length) throw ktErr("List is empty.", "NoSuchElementException");
        return obj[obj.length - 1];
      }
      if (name === "lastOrNull") return obj.length ? obj[obj.length - 1] : null;
      if (name === "getOrNull") return (args[0] >= 0 && args[0] < obj.length) ? obj[args[0]] : null;
      if (name === "getOrElse") return (args[0] >= 0 && args[0] < obj.length) ? obj[args[0]] : invokeCallable(args[1], [args[0]]);
      if (name === "contains") return obj.some(function (x) { return deepEqual(x, args[0]); });
      if (name === "indexOf") return obj.findIndex(function (x) { return deepEqual(x, args[0]); });
      if (name === "add") {
        if (args.length >= 2 && typeof args[0] === "number") { obj.splice(args[0], 0, args[1]); return true; }
        obj.push(args[0]); return true;
      }
      if (name === "addAll") {
        var extra = args[0] && args[0].__ktSet ? args[0].items : args[0];
        extra.forEach(function (x) { obj.push(x); });
        return true;
      }
      if (name === "remove") {
        var ri = obj.findIndex(function (x) { return deepEqual(x, args[0]); });
        if (ri === -1) return false;
        obj.splice(ri, 1);
        return true;
      }
      if (name === "removeAt") { return obj.splice(args[0], 1)[0]; }
      if (name === "clear") { obj.length = 0; return undefined; }
      if (name === "map") return obj.map(function (x) { return invokeCallable(args[0], [x]); });
      if (name === "mapIndexed") return obj.map(function (x, i) { return invokeCallable(args[0], [i, x]); });
      if (name === "mapNotNull") {
        var mn = [];
        obj.forEach(function (x) { var r = invokeCallable(args[0], [x]); if (!isNullish(r)) mn.push(r); });
        return mn;
      }
      if (name === "filter") return obj.filter(function (x) { return !!invokeCallable(args[0], [x]); });
      if (name === "filterIndexed") return obj.filter(function (x, i) { return !!invokeCallable(args[0], [i, x]); });
      if (name === "filterNotNull") return obj.filter(function (x) { return !isNullish(x); });
      if (name === "forEach") { obj.forEach(function (x) { invokeCallable(args[0], [x]); }); return undefined; }
      if (name === "forEachIndexed") { obj.forEach(function (x, i) { invokeCallable(args[0], [i, x]); }); return undefined; }
      if (name === "reduce") {
        if (!obj.length) throw ktErr("Empty collection can't be reduced.");
        var acc = obj[0];
        for (var rdi = 1; rdi < obj.length; rdi++) acc = invokeCallable(args[0], [acc, obj[rdi]]);
        return acc;
      }
      if (name === "fold") {
        var acc2 = args[0];
        for (var fli = 0; fli < obj.length; fli++) acc2 = invokeCallable(args[1], [acc2, obj[fli]]);
        return acc2;
      }
      if (name === "any") return args[0] ? obj.some(function (x) { return !!invokeCallable(args[0], [x]); }) : obj.length > 0;
      if (name === "all") return obj.every(function (x) { return !!invokeCallable(args[0], [x]); });
      if (name === "none") return args[0] ? !obj.some(function (x) { return !!invokeCallable(args[0], [x]); }) : obj.length === 0;
      if (name === "count") return args[0] ? obj.filter(function (x) { return !!invokeCallable(args[0], [x]); }).length : obj.length;
      if (name === "sorted") return obj.slice().sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
      if (name === "sortedDescending") return obj.slice().sort(function (a, b) { return a > b ? -1 : a < b ? 1 : 0; });
      if (name === "sortedBy") {
        return obj.slice().sort(function (a, b) {
          var ka = invokeCallable(args[0], [a]), kb = invokeCallable(args[0], [b]);
          return ka < kb ? -1 : ka > kb ? 1 : 0;
        });
      }
      if (name === "sortedByDescending") {
        return obj.slice().sort(function (a, b) {
          var ka = invokeCallable(args[0], [a]), kb = invokeCallable(args[0], [b]);
          return ka > kb ? -1 : ka < kb ? 1 : 0;
        });
      }
      if (name === "reversed") return obj.slice().reverse();
      if (name === "distinct") return makeSet(obj, false).items;
      if (name === "distinctBy") {
        var seenKeys = [], dout = [];
        obj.forEach(function (x) {
          var k = invokeCallable(args[0], [x]);
          if (!seenKeys.some(function (sk) { return deepEqual(sk, k); })) { seenKeys.push(k); dout.push(x); }
        });
        return dout;
      }
      if (name === "take") return obj.slice(0, args[0]);
      if (name === "drop") return obj.slice(args[0]);
      if (name === "chunked") {
        var sz = args[0], ch = [];
        for (var ci = 0; ci < obj.length; ci += sz) ch.push(obj.slice(ci, ci + sz));
        return ch;
      }
      if (name === "zip") {
        var o2 = args[0], zlen = Math.min(obj.length, o2.length), zout = [];
        for (var zi = 0; zi < zlen; zi++) zout.push(makePair(obj[zi], o2[zi]));
        return zout;
      }
      if (name === "flatMap") {
        var fm = [];
        obj.forEach(function (x) {
          var sub = invokeCallable(args[0], [x]);
          (sub && sub.__ktSet ? sub.items : sub).forEach(function (y) { fm.push(y); });
        });
        return fm;
      }
      if (name === "flatten") {
        var fl = [];
        obj.forEach(function (x) { (Array.isArray(x) ? x : []).forEach(function (y) { fl.push(y); }); });
        return fl;
      }
      if (name === "groupBy") {
        var gp = [];
        obj.forEach(function (x) {
          var k = invokeCallable(args[0], [x]);
          var found = gp.find(function (e) { return deepEqual(e[0], k); });
          if (found) found[1].push(x);
          else gp.push([k, [x]]);
        });
        return makeMap(gp, false);
      }
      if (name === "associateBy") {
        return makeMap(obj.map(function (x) { return [invokeCallable(args[0], [x]), x]; }), false);
      }
      if (name === "associateWith") {
        return makeMap(obj.map(function (x) { return [x, invokeCallable(args[0], [x])]; }), false);
      }
      if (name === "partition") {
        var yes = [], no = [];
        obj.forEach(function (x) { if (invokeCallable(args[0], [x])) yes.push(x); else no.push(x); });
        return makePair(yes, no);
      }
      if (name === "sum") return obj.reduce(function (a, b) { return a + b; }, 0);
      if (name === "sumOf") return obj.reduce(function (a, x) { return a + invokeCallable(args[0], [x]); }, 0);
      if (name === "average") return obj.length ? obj.reduce(function (a, b) { return a + b; }, 0) / obj.length : NaN;
      if (name === "maxOrNull") return obj.length ? obj.reduce(function (a, b) { return b > a ? b : a; }) : null;
      if (name === "minOrNull") return obj.length ? obj.reduce(function (a, b) { return b < a ? b : a; }) : null;
      if (name === "joinToString") {
        var sep = Object.prototype.hasOwnProperty.call(argsObj.named, "separator") ? argsObj.named.separator : (args[0] !== undefined && typeof args[0] === "string" ? args[0] : ", ");
        var prefix = Object.prototype.hasOwnProperty.call(argsObj.named, "prefix") ? argsObj.named.prefix : (typeof args[1] === "string" ? args[1] : "");
        var postfix = Object.prototype.hasOwnProperty.call(argsObj.named, "postfix") ? argsObj.named.postfix : (typeof args[2] === "string" ? args[2] : "");
        var tr = Object.prototype.hasOwnProperty.call(argsObj.named, "transform") ? argsObj.named.transform : (typeof args[args.length - 1] === "function" ? args[args.length - 1] : null);
        return prefix + obj.map(function (x) { return tr ? String(invokeCallable(tr, [x])) : fmtVal(x); }).join(sep) + postfix;
      }
      if (name === "withIndex") {
        return obj.map(function (x, i) { return { __ktMapEntry: true, index: i, value: x, __ktPair: true, first: i, second: x }; });
      }
      if (name === "toList" || name === "toMutableList") return obj.slice();
      if (name === "toSet") return makeSet(obj, false);
      if (name === "toMutableSet") return makeSet(obj, true);
      if (name === "plus") return obj.concat(Array.isArray(args[0]) ? args[0] : [args[0]]);
      if (name === "minus") return obj.filter(function (x) { return !deepEqual(x, args[0]); });
    }

    // Class / Object instance methods
    if (obj && obj.__ktInstance) {
      var mem = tryReadInstanceMember(obj, name);
      if (mem.found && typeof mem.value === "function") return mem.value(argsObj);
      if (obj.__class.companion) {
        var cm = tryReadInstanceMember(obj.__class.companion, name);
        if (cm.found && typeof cm.value === "function") return cm.value(argsObj);
      }
    }

    // Nested classes / Companion / EnumType static methods
    if (typeof obj === "function" && obj.__ktClass) {
      if (obj.__ktClass.nested && Object.prototype.hasOwnProperty.call(obj.__ktClass.nested, name)) {
        return invokeCallable(obj.__ktClass.nested[name], argsObj);
      }
      if (obj.__ktClass.companion) {
        var compMem = tryReadInstanceMember(obj.__ktClass.companion, name);
        if (compMem.found && typeof compMem.value === "function") return compMem.value(argsObj);
      }
    }
    if (obj && obj.__ktEnumType && typeof obj[name] === "function") {
      return obj[name](argsObj);
    }

    throw ktErr("Method '" + name + "' not found on " + typeTagOf(obj));
  }

  function readProperty(obj, name) {
    if (isNullish(obj)) throw ktErr("NullPointerException reading property '" + name + "'", "NullPointerException");
    if (typeof obj === "string") {
      if (name === "length") return obj.length;
      if (name === "indices") return makeRange(0, obj.length - 1, 1);
      if (name === "lastIndex") return obj.length - 1;
    }
    if (Array.isArray(obj)) {
      if (name === "size") return obj.length;
      if (name === "indices") return makeRange(0, obj.length - 1, 1);
      if (name === "lastIndex") return obj.length - 1;
    }
    if (obj && obj.__ktSet && name === "size") return obj.items.length;
    if (obj && obj.__ktMap) {
      if (name === "size") return obj.entries.length;
      if (name === "keys") return makeSet(obj.entries.map(function (e) { return e[0]; }), false);
      if (name === "values") return obj.entries.map(function (e) { return e[1]; });
      if (name === "entries") return makeSet(obj.entries.map(function (e) { return { __ktMapEntry: true, key: e[0], value: e[1] }; }), false);
    }
    if (obj && obj.__ktMapEntry) {
      if (name === "key") return obj.key;
      if (name === "value") return obj.value;
      if (name === "index") return obj.index;
    }
    if (obj && (obj.__ktPair || (typeof obj === "object" && !Array.isArray(obj) && !obj.__ktInstance && "first" in obj && "second" in obj && !("third" in obj)))) {
      if (name === "first") return obj.first;
      if (name === "second") return obj.second;
    }
    if (obj && (obj.__ktTriple || (typeof obj === "object" && !Array.isArray(obj) && !obj.__ktInstance && "first" in obj && "second" in obj && "third" in obj))) {
      if (name === "first") return obj.first;
      if (name === "second") return obj.second;
      if (name === "third") return obj.third;
    }
    if (obj && obj.__ktResult) {
      if (name === "isSuccess") return obj.ok;
      if (name === "isFailure") return !obj.ok;
    }
    if (obj && obj.__ktError) {
      if (name === "message") return obj.message;
    }
    if (obj && obj.__ktEnum) {
      if (name === "name") return obj.name;
      if (name === "ordinal") return obj.ordinal;
    }
    if (obj && obj.__ktEnumType) {
      if (name === "entries") return obj.entries.slice();
      if (Object.prototype.hasOwnProperty.call(obj, name)) return obj[name];
    }
    if (typeof obj === "function" && obj.__ktClass) {
      if (obj.__ktClass.nested && Object.prototype.hasOwnProperty.call(obj.__ktClass.nested, name)) {
        return obj.__ktClass.nested[name];
      }
      if (obj.__ktClass.companion) {
        var cm = tryReadInstanceMember(obj.__ktClass.companion, name);
        if (cm.found) return cm.value;
      }
    }
    if (obj && obj.__ktInstance) {
      var m = tryReadInstanceMember(obj, name);
      if (m.found) return m.value;
      if (obj.__class.nested && Object.prototype.hasOwnProperty.call(obj.__class.nested, name)) {
        return obj.__class.nested[name];
      }
    }
    throw ktErr("Property '" + name + "' not found on " + typeTagOf(obj));
  }

  // ---- Built-in globals ----
  function installBuiltins() {
    globalScope.vars["println"] = function (argsObj) {
      var a = buildArgs(argsObj).pos;
      emitPrint(a.length ? fmtVal(a[0]) : "", true);
    };
    globalScope.vars["print"] = function (argsObj) {
      var a = buildArgs(argsObj).pos;
      emitPrint(a.length ? fmtVal(a[0]) : "", false);
    };
    globalScope.vars["listOf"] = function (argsObj) { return buildArgs(argsObj).pos.slice(); };
    globalScope.vars["mutableListOf"] = function (argsObj) { return buildArgs(argsObj).pos.slice(); };
    globalScope.vars["emptyList"] = function () { return []; };
    globalScope.vars["arrayOf"] = function (argsObj) { return buildArgs(argsObj).pos.slice(); };
    globalScope.vars["intArrayOf"] = function (argsObj) { return buildArgs(argsObj).pos.slice(); };
    globalScope.vars["doubleArrayOf"] = function (argsObj) { return buildArgs(argsObj).pos.slice(); };
    globalScope.vars["booleanArrayOf"] = function (argsObj) { return buildArgs(argsObj).pos.slice(); };
    globalScope.vars["setOf"] = function (argsObj) { return makeSet(buildArgs(argsObj).pos, false); };
    globalScope.vars["mutableSetOf"] = function (argsObj) { return makeSet(buildArgs(argsObj).pos, true); };
    globalScope.vars["emptySet"] = function () { return makeSet([], false); };
    globalScope.vars["mapOf"] = function (argsObj) { return makeMap(buildArgs(argsObj).pos, false); };
    globalScope.vars["mutableMapOf"] = function (argsObj) { return makeMap(buildArgs(argsObj).pos, true); };
    globalScope.vars["emptyMap"] = function () { return makeMap([], false); };
    globalScope.vars["Pair"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      return makePair(p[0], p[1]);
    };
    globalScope.vars["Triple"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      return makeTriple(p[0], p[1], p[2]);
    };
    globalScope.vars["repeat"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      var times = p[0], action = p[1];
      for (var i = 0; i < times; i++) {
        tick();
        invokeCallable(action, [i]);
      }
    };
    globalScope.vars["require"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      if (!p[0]) {
        var msg = typeof p[1] === "function" ? fmtVal(invokeCallable(p[1], [])) : "Failed requirement.";
        throw ktErr(msg, "IllegalArgumentException");
      }
    };
    globalScope.vars["check"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      if (!p[0]) {
        var msg = typeof p[1] === "function" ? fmtVal(invokeCallable(p[1], [])) : "Check failed.";
        throw ktErr(msg, "IllegalStateException");
      }
    };
    globalScope.vars["error"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      throw ktErr(fmtVal(p[0]), "IllegalStateException");
    };
    globalScope.vars["runCatching"] = function (argsObj) {
      var block = buildArgs(argsObj).pos[0];
      try {
        var val = invokeCallable(block, []);
        return { __ktResult: true, ok: true, value: val };
      } catch (e) {
        var ktE = e && e.__ktError ? e : { __ktError: true, typeName: (e && e.__ktType) || "Exception", message: (e && e.message) || String(e) };
        return { __ktResult: true, ok: false, error: ktE, rawError: e };
      }
    };
    globalScope.vars["with"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      return invokeCallable(p[1], [p[0]], p[0]);
    };
    globalScope.vars["run"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      return invokeCallable(p[0], []);
    };
    globalScope.vars["maxOf"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      return Math.max.apply(null, p);
    };
    globalScope.vars["minOf"] = function (argsObj) {
      var p = buildArgs(argsObj).pos;
      return Math.min.apply(null, p);
    };
    globalScope.vars["abs"] = function (argsObj) { return Math.abs(buildArgs(argsObj).pos[0]); };

    // Built-in Exception classes (supports subclassing e.g. class AppError(msg: String) : Exception(msg))
    ["Exception", "RuntimeException", "IllegalArgumentException", "IllegalStateException", "NoSuchElementException", "IndexOutOfBoundsException", "NumberFormatException"].forEach(function (exName) {
      var exCls = {
        name: exName,
        isInterface: false,
        isData: false,
        isOpen: true,
        primaryParams: [{ name: "message", isVal: true, isVar: false, isVararg: false, def: { type: "lit", value: null } }],
        supers: exName === "Exception" ? [] : [{ name: "Exception", args: [] }],
        superClass: exName === "Exception" ? null : classes["Exception"],
        interfaces: [],
        methods: {},
        getters: {},
        setters: {},
        props: [],
        inits: [],
        secondaryConstructors: [],
        nested: {},
        companion: null,
        declScope: globalScope
      };
      classes[exName] = exCls;
      globalScope.vars[exName] = makeClassConstructor(exCls);
    });

    // External builtins if provided
    Object.keys(externalBuiltins).forEach(function (k) {
      globalScope.vars[k] = externalBuiltins[k];
    });
  }

  // ---- Evaluator ----
  function evalExpr(node, scope) {
    tick();
    if (!node) return undefined;
    if (node.type === "lit") return node.value;
    if (node.type === "istr") {
      var s = "";
      for (var i = 0; i < node.parts.length; i++) {
        var pt = node.parts[i];
        if (pt.type === "str") s += pt.value;
        else {
          var sub = parseTokens(pt.tokens).expr();
          s += fmtVal(evalExpr(sub, scope));
        }
      }
      return s;
    }
    if (node.type === "id") return readVar(scope, node.name);
    if (node.type === "fnRef") return readVar(scope, node.name);
    if (node.type === "this") {
      var th = resolveThis(scope);
      if (!th) throw ktErr("'this' is not defined in this context");
      return th;
    }
    if (node.type === "super") {
      var th2 = resolveThis(scope);
      if (!th2 || !th2.__class.superClass) throw ktErr("No superclass available");
      return { __ktSuperProxy: true, inst: th2, cls: th2.__class.superClass };
    }
    if (node.type === "lambda") return makeLambdaFn(node, scope);
    if (node.type === "notNull") {
      var nv = evalExpr(node.expr, scope);
      if (isNullish(nv)) throw ktErr("NullPointerException", "NullPointerException");
      return nv;
    }
    if (node.type === "elvis") {
      var lv = evalExpr(node.left, scope);
      return isNullish(lv) ? evalExpr(node.right, scope) : lv;
    }
    if (node.type === "typeCheck") {
      var tv = evalExpr(node.expr, scope);
      var ok = isTypeMatch(tv, node.typeName) || (node.nullable && isNullish(tv));
      return node.neg ? !ok : ok;
    }
    if (node.type === "cast") {
      var cv = evalExpr(node.expr, scope);
      var okC = isTypeMatch(cv, node.typeName);
      if (okC) return cv;
      if (node.safe) return null;
      throw ktErr("ClassCastException: cannot cast to " + node.typeName);
    }
    if (node.type === "inCheck") {
      var iv = evalExpr(node.expr, scope);
      var cont = evalExpr(node.container, scope);
      var inside = false;
      if (cont && cont.__ktRange) {
        inside = cont.step > 0
          ? (iv >= cont.start && iv <= cont.end && (iv - cont.start) % cont.step === 0)
          : (iv <= cont.start && iv >= cont.end && (cont.start - iv) % Math.abs(cont.step) === 0);
      } else if (Array.isArray(cont)) {
        inside = cont.some(function (x) { return deepEqual(x, iv); });
      } else if (cont && cont.__ktSet) {
        inside = cont.items.some(function (x) { return deepEqual(x, iv); });
      } else if (cont && cont.__ktMap) {
        inside = cont.entries.some(function (e) { return deepEqual(e[0], iv); });
      } else if (typeof cont === "string") {
        inside = cont.indexOf(String(iv)) !== -1;
      }
      return node.neg ? !inside : inside;
    }
    if (node.type === "range") {
      var rs = evalExpr(node.left, scope), re = evalExpr(node.right, scope);
      return makeRange(rs, node.inclusive ? re : re - 1, 1);
    }
    if (node.type === "infix") {
      var il = evalExpr(node.left, scope), ir = evalExpr(node.right, scope);
      if (node.op === "to") return makePair(il, ir);
      if (node.op === "until") return makeRange(il, ir - 1, 1);
      if (node.op === "downTo") return makeRange(il, ir, -1);
      if (node.op === "step") {
        if (!il || !il.__ktRange) throw ktErr("'step' requires a range");
        return makeRange(il.start, il.end, il.step < 0 ? -Math.abs(ir) : Math.abs(ir));
      }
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
      if (node.op === "===") return l === r;
      if (node.op === "!==") return l !== r;
      if (node.op === "==") return deepEqual(l, r);
      if (node.op === "!=") return !deepEqual(l, r);
      if (node.op === "<") return l < r;
      if (node.op === "<=") return l <= r;
      if (node.op === ">") return l > r;
      if (node.op === ">=") return l >= r;
      if (node.op === "+") {
        if (Array.isArray(l)) return l.concat(Array.isArray(r) ? r : [r]);
        if (l && l.__ktSet) return makeSet(l.items.concat(r && r.__ktSet ? r.items : [r]), false);
        if (l && l.__ktMap && r && r.__ktPair) return makeMap(l.entries.concat([[r.first, r.second]]), false);
        return l + r;
      }
      if (node.op === "-") {
        if (Array.isArray(l)) return l.filter(function (x) { return !deepEqual(x, r); });
        return l - r;
      }
      if (node.op === "*") return l * r;
      if (node.op === "/") {
        if (r === 0) throw ktErr("Division by zero");
        if (typeof l === "number" && typeof r === "number" && Number.isInteger(l) && Number.isInteger(r)) {
          // Check if either operand literal was explicitly floating point (e.g. 2.0)
          var lFloat = node.left.type === "lit" && node.left.isInt === false;
          var rFloat = node.right.type === "lit" && node.right.isInt === false;
          if (!lFloat && !rFloat) return Math.trunc(l / r);
        }
        return l / r;
      }
      if (node.op === "%") return l % r;
    }
    if (node.type === "member") {
      var mo = evalExpr(node.obj, scope);
      if (node.safe && isNullish(mo)) return null;
      if (mo && mo.__ktSuperProxy) {
        var sm = mo.cls.methods[node.name];
        if (!sm) throw ktErr("Super method '" + node.name + "' not found");
        return bindMethod(mo.inst, sm);
      }
      return readProperty(mo, node.name);
    }
    if (node.type === "index") {
      var io = evalExpr(node.obj, scope);
      var ii = evalExpr(node.index, scope);
      if (io && io.__ktMap) {
        var found = io.entries.find(function (e) { return deepEqual(e[0], ii); });
        return found ? found[1] : null;
      }
      if (Array.isArray(io) || typeof io === "string") return io[ii];
      throw ktErr("Cannot index " + typeTagOf(io));
    }
    if (node.type === "call") {
      // Method call: obj.method(...) or obj?.method(...)
      if (node.callee.type === "member") {
        var recv = evalExpr(node.callee.obj, scope);
        if (node.callee.safe && isNullish(recv)) return null;
        var mArgs = evalCallArgs(node.args, scope);
        if (recv && recv.__ktSuperProxy) {
          var sm2 = recv.cls.methods[node.callee.name];
          if (!sm2) throw ktErr("Super method '" + node.callee.name + "' not found");
          return sm2(mArgs, recv.inst);
        }
        return callBuiltinMethod(recv, node.callee.name, mArgs, scope);
      }
      // Bare call: check if inside 'this' scope first (method or extension), else variable/function
      var cArgs = evalCallArgs(node.args, scope);
      if (node.callee.type === "id") {
        var thObj = resolveThis(scope);
        if (thObj && thObj.__ktInstance) {
          var tm = tryReadInstanceMember(thObj, node.callee.name);
          if (tm.found && typeof tm.value === "function") return tm.value(cArgs);
        }
        if (thObj !== null && thObj !== undefined) {
          // If inside apply/run/with on a primitive or collection, allow calling its methods bare!
          try {
            return callBuiltinMethod(thObj, node.callee.name, cArgs, scope);
          } catch (ignored) {}
        }
      }
      var fn = evalExpr(node.callee, scope);
      return invokeCallable(fn, cArgs);
    }
    if (node.type === "assign") {
      var rhs = evalExpr(node.value, scope);
      var opFn = function (cur) {
        if (node.op === "=") return rhs;
        if (node.op === "+=") return Array.isArray(cur) ? (cur.push(rhs), cur) : cur + rhs;
        if (node.op === "-=") return cur - rhs;
        if (node.op === "*=") return cur * rhs;
        if (node.op === "/=") return (Number.isInteger(cur) && Number.isInteger(rhs)) ? Math.trunc(cur / rhs) : cur / rhs;
        if (node.op === "%=") return cur % rhs;
      };
      return applyMutate(node.target, scope, opFn, false);
    }
    if (node.type === "returnExpr") {
      throw { __signal: "return", value: node.expr ? evalExpr(node.expr, scope) : undefined };
    }
    if (node.type === "throwExpr") {
      var tev = evalExpr(node.expr, scope);
      if (tev && tev.__ktError) throw tev;
      if (tev && tev.__ktInstance) {
        tev.__ktError = true;
        tev.typeName = tev.__class.name;
        tev.message = tev.fields.message !== undefined ? tev.fields.message : fmtVal(tev);
        throw tev;
      }
      throw ktErr(fmtVal(tev));
    }
    if (node.type === "ifExpr") {
      if (evalExpr(node.cond, scope)) return evalBlockExpr(node.thenB, newScope(scope));
      if (node.elseB) return evalBlockExpr(node.elseB, newScope(scope));
      return undefined;
    }
    if (node.type === "whenExpr") {
      var hasSubj = node.subject !== null;
      var subj = hasSubj ? evalExpr(node.subject, scope) : null;
      for (var wi = 0; wi < node.arms.length; wi++) {
        var arm = node.arms[wi];
        if (arm.isElse) return evalBlockExpr(arm.body, newScope(scope));
        var matched = false;
        for (var ci = 0; ci < arm.conds.length; ci++) {
          var cd = arm.conds[ci];
          if (!hasSubj) {
            if (cd.kind === "val" && evalExpr(cd.expr, scope)) { matched = true; break; }
          } else {
            if (cd.kind === "val") {
              if (deepEqual(subj, evalExpr(cd.expr, scope))) { matched = true; break; }
            } else if (cd.kind === "in") {
              var rg = evalExpr(cd.expr, scope);
              var inHit = false;
              if (rg && rg.__ktRange) inHit = subj >= rg.start && subj <= rg.end;
              else if (Array.isArray(rg)) inHit = rg.some(function (x) { return deepEqual(x, subj); });
              else if (rg && rg.__ktSet) inHit = rg.items.some(function (x) { return deepEqual(x, subj); });
              if (cd.neg ? !inHit : inHit) { matched = true; break; }
            } else if (cd.kind === "is") {
              var isHit = isTypeMatch(subj, cd.typeName);
              if (cd.neg ? !isHit : isHit) { matched = true; break; }
            }
          }
        }
        if (matched) return evalBlockExpr(arm.body, newScope(scope));
      }
      return undefined;
    }
    if (node.type === "tryExpr") {
      var outVal = undefined;
      try {
        outVal = evalBlockExpr(node.tryB, newScope(scope));
      } catch (err) {
        if (err && err.__signal) throw err;
        var ktErrObj = err && err.__ktError ? err : { __ktError: true, typeName: (err && err.__ktType) || "Exception", message: (err && err.message) || String(err) };
        var handled = false;
        for (var chi = 0; chi < node.catches.length; chi++) {
          var ct = node.catches[chi];
          if (isTypeMatch(ktErrObj, ct.errType)) {
            var cs = newScope(scope);
            cs.vars[ct.errVar] = ktErrObj;
            outVal = evalBlockExpr(ct.block, cs);
            handled = true;
            break;
          }
        }
        if (!handled) throw err;
      } finally {
        if (node.finallyB) evalStmts(node.finallyB, newScope(scope), false);
      }
      return outVal;
    }
    return undefined;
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
      if (!tryWriteInstanceMember(obj, target.name, nextM)) {
        throw ktErr("Property '" + target.name + "' cannot be reassigned");
      }
      return returnOld ? curM : nextM;
    }
    if (target.type === "index") {
      var io = evalExpr(target.obj, scope);
      var idx = evalExpr(target.index, scope);
      if (io && io.__ktMap) {
        var found = io.entries.find(function (e) { return deepEqual(e[0], idx); });
        var curV = found ? found[1] : undefined;
        var nextV = fn(curV);
        if (found) found[1] = nextV;
        else io.entries.push([idx, nextV]);
        return returnOld ? curV : nextV;
      }
      if (Array.isArray(io)) {
        var curA = io[idx];
        var nextA = fn(curA);
        io[idx] = nextA;
        return returnOld ? curA : nextA;
      }
    }
    throw ktErr("Invalid assignment target");
  }

  function evalBlockExpr(stmts, scope) {
    var lastVal = undefined;
    for (var i = 0; i < stmts.length; i++) {
      if (i === stmts.length - 1 && stmts[i].type === "exprStmt") {
        lastVal = evalExpr(stmts[i].expr, scope);
      } else {
        var res = evalStmt(stmts[i], scope);
        if (res && res.__signal) throw res;
      }
    }
    return lastVal;
  }

  function evalStmts(stmts, scope, bubbleThrows) {
    for (var i = 0; i < stmts.length; i++) {
      var r = evalStmt(stmts[i], scope);
      if (r && r.__signal) return r;
    }
    return null;
  }

  function evalStmt(st, scope) {
    tick();
    if (!st || st.type === "noop") return null;
    if (st.type === "classDecl" || st.type === "enumDecl" || st.type === "objectDecl") {
      evalDecl(st, scope);
      return null;
    }
    if (st.type === "funcDecl") {
      var fn = makeKotlinFunction(st, scope);
      if (st.receiver) registerExtension(st.receiver, st.name, fn);
      else { scope.vars[st.name] = fn; scope.consts[st.name] = true; }
      return null;
    }
    if (st.type === "varDecl") {
      var v = st.init ? evalExpr(st.init, scope) : undefined;
      scope.vars[st.name] = v;
      scope.consts[st.name] = !st.isMutable;
      return null;
    }
    if (st.type === "destructureDecl") {
      var dv = evalExpr(st.init, scope);
      assignDestructure(scope, st.names, dv, st.isMutable);
      return null;
    }
    if (st.type === "exprStmt") {
      try {
        evalExpr(st.expr, scope);
      } catch (sig) {
        if (sig && sig.__signal) return sig;
        throw sig;
      }
      return null;
    }
    if (st.type === "return") {
      return { __signal: "return", value: st.expr ? evalExpr(st.expr, scope) : undefined };
    }
    if (st.type === "break") return { __signal: "break" };
    if (st.type === "continue") return { __signal: "continue" };
    if (st.type === "throw") {
      var tv = evalExpr(st.expr, scope);
      if (tv && tv.__ktError) throw tv;
      if (tv && tv.__ktInstance) {
        tv.__ktError = true;
        tv.typeName = tv.__class.name;
        tv.message = tv.fields.message !== undefined ? tv.fields.message : fmtVal(tv);
        throw tv;
      }
      throw ktErr(fmtVal(tv));
    }
    if (st.type === "for") {
      var itVal = evalExpr(st.iter, scope);
      var arr = [];
      if (itVal && itVal.__ktRange) arr = expandRange(itVal);
      else if (itVal && itVal.__ktSet) arr = itVal.items.slice();
      else if (itVal && itVal.__ktMap) arr = itVal.entries.map(function (e) { return { __ktMapEntry: true, key: e[0], value: e[1] }; });
      else if (typeof itVal === "string") arr = itVal.split("");
      else arr = Array.from(itVal || []);
      for (var k = 0; k < arr.length; k++) {
        tick();
        var ls = newScope(scope);
        var el = arr[k];
        if (st.pat.tuple) assignDestructure(ls, st.pat.tuple, el, false);
        else if (st.pat.name !== "_") { ls.vars[st.pat.name] = el; ls.consts[st.pat.name] = true; }
        var fr = evalStmts(st.body, ls, false);
        if (fr && fr.__signal === "return") return fr;
        if (fr && fr.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "while") {
      while (evalExpr(st.cond, scope)) {
        tick();
        var wr = evalStmts(st.body, newScope(scope), false);
        if (wr && wr.__signal === "return") return wr;
        if (wr && wr.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "doWhile") {
      do {
        tick();
        var dr = evalStmts(st.body, newScope(scope), false);
        if (dr && dr.__signal === "return") return dr;
        if (dr && dr.__signal === "break") break;
      } while (evalExpr(st.cond, scope));
      return null;
    }
    return null;
  }

  installBuiltins();

  return {
    run: async function () {
      var ordered = inputFiles.filter(function (f) { return /\.kt$/.test(f.name) && f.name !== "main.kt"; });
      var entry = inputFiles.find(function (f) { return f.name === "main.kt"; }) || inputFiles[0] || { name: "main.kt", content: source || "" };
      if (ordered.indexOf(entry) === -1) ordered.push(entry);
      for (var i = 0; i < ordered.length; i++) {
        var stmts = parseTokens(tokenize(ordered[i].content)).topLevel();
        // Hoist top-level classes/enums/objects/functions before running statements
        for (var d = 0; d < stmts.length; d++) {
          if (stmts[d].type === "classDecl" || stmts[d].type === "enumDecl" || stmts[d].type === "objectDecl" || stmts[d].type === "funcDecl") {
            evalStmt(stmts[d], globalScope);
          }
        }
        for (var s = 0; s < stmts.length; s++) {
          if (stmts[s].type !== "classDecl" && stmts[s].type !== "enumDecl" && stmts[s].type !== "objectDecl" && stmts[s].type !== "funcDecl") {
            evalStmt(stmts[s], globalScope);
          }
        }
      }
      if (typeof globalScope.vars["main"] === "function") {
        globalScope.vars["main"](buildArgs([[]]));
      }
      flushPrint();
      return globalScope;
    }
  };
}
`;

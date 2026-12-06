/**
 * Shared Dart 3 lexer, recursive-descent AST parser, and async-capable VM interpreter.
 * Used by both Dart console lessons (dartHarness.ts) and Flutter widget lessons (flutterHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside DART_ENGINE_SOURCE.
 */
export const DART_ENGINE_SOURCE = String.raw`
function __cq_dart_engine(inputFiles, source, hostEnv) {
  hostEnv = hostEnv || {};
  var onPrint = hostEnv.onPrint || function () {};
  var externalBuiltins = hostEnv.builtins || {};

  function dartErr(msg) { return new Error(msg); }

  function fmtVal(v, seen) {
    if (v === null || v === undefined) return "null";
    if (typeof v === "boolean" || typeof v === "number" || typeof v === "string") return String(v);
    if (v && v.__dartRecord) {
      var parts = v.pos.map(function (x) { return fmtVal(x, seen); });
      Object.keys(v.named).forEach(function (k) { parts.push(k + ": " + fmtVal(v.named[k], seen)); });
      return "(" + parts.join(", ") + ")";
    }
    if (v && v.__dartSet) {
      return "{" + Array.from(v.items).map(function (x) { return fmtVal(x, seen); }).join(", ") + "}";
    }
    if (v && v.__dartMap) {
      var mp = [];
      v.entries.forEach(function (val, k) { mp.push(fmtVal(k, seen) + ": " + fmtVal(val, seen)); });
      return "{" + mp.join(", ") + "}";
    }
    if (Array.isArray(v)) {
      return "[" + v.map(function (x) { return fmtVal(x, seen); }).join(", ") + "]";
    }
    if (v && v.__dartInstance) {
      if (v.__class.methods && v.__class.methods.toString) {
        try {
          var custom = v.__syncToString && v.__syncToString();
          if (typeof custom === "string") return custom;
        } catch (e) {}
      }
      return "Instance of '" + v.__class.name + "'";
    }
    if (v && v.__dartEnum) return v.enumName + "." + v.name;
    return String(v);
  }

  function makeMap(pairs) {
    var m = new Map();
    if (pairs) pairs.forEach(function (kv) { m.set(kv[0], kv[1]); });
    return { __dartMap: true, entries: m };
  }
  function makeSet(arr) {
    return { __dartSet: true, items: new Set(arr || []) };
  }

  var KEYWORDS = {
    "abstract":1,"as":1,"assert":1,"async":1,"await":1,"base":1,"break":1,"case":1,"catch":1,
    "class":1,"const":1,"continue":1,"covariant":1,"default":1,"deferred":1,"do":1,"dynamic":1,
    "else":1,"enum":1,"export":1,"extends":1,"extension":1,"external":1,"factory":1,"false":1,
    "final":1,"finally":1,"for":1,"Function":1,"get":1,"hide":1,"if":1,"implements":1,"import":1,
    "in":1,"interface":1,"is":1,"late":1,"library":1,"mixin":1,"new":1,"null":1,"on":1,
    "operator":1,"part":1,"required":1,"rethrow":1,"return":1,"sealed":1,"set":1,"show":1,
    "static":1,"super":1,"switch":1,"sync":1,"this":1,"throw":1,"true":1,"try":1,"typedef":1,
    "var":1,"void":1,"when":1,"while":1,"with":1,"yield":1
  };

  // ---- Lexer (supports raw strings, triple-quoted strings, and $ / $ + expr interpolation) ----
  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length, line = 1;

    function scanString(quote, triple, raw) {
      var parts = [];
      var cur = "";
      while (i < len) {
        if (triple) {
          if (src.slice(i, i + 3) === quote + quote + quote) {
            i += 3;
            parts.push({ type: "str", value: cur });
            return parts;
          }
        } else {
          if (src.charAt(i) === quote) {
            i++;
            parts.push({ type: "str", value: cur });
            return parts;
          }
          if (src.charAt(i) === "\n") throw dartErr("Unterminated string on line " + line);
        }
        var c = src.charAt(i);
        if (c === "\n") line++;
        if (!raw && c === "\\" && i + 1 < len) {
          var nx = src.charAt(i + 1);
          i += 2;
          cur += nx === "n" ? "\n" : nx === "t" ? "\t" : nx === "r" ? "\r" : nx === "$" ? "$" : nx === "\\" ? "\\" : nx;
          continue;
        }
        if (!raw && c === "$" && i + 1 < len) {
          if (src.charAt(i + 1) === "{") {
            parts.push({ type: "str", value: cur }); cur = "";
            i += 2;
            var d = 1, exprSrc = "";
            while (i < len && d > 0) {
              var ec = src.charAt(i++);
              if (ec === "{") d++;
              else if (ec === "}") { d--; if (d === 0) break; }
              exprSrc += ec;
            }
            parts.push({ type: "expr", tokens: tokenize(exprSrc) });
            continue;
          }
          var vm = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i + 1));
          if (vm) {
            parts.push({ type: "str", value: cur }); cur = "";
            parts.push({ type: "expr", tokens: [{ type: "ID", value: vm[0], line: line }] });
            i += 1 + vm[0].length;
            continue;
          }
        }
        cur += c;
        i++;
      }
      throw dartErr("Unterminated string literal");
    }

    while (i < len) {
      var ch = src.charAt(i);
      if (ch === "\n") { line++; i++; continue; }
      if (/\s/.test(ch)) { i++; continue; }
      if (src.slice(i, i + 2) === "//") { while (i < len && src.charAt(i) !== "\n") i++; continue; }
      if (src.slice(i, i + 2) === "/*") {
        var ce = src.indexOf("*/", i + 2);
        var chunk = src.slice(i, ce === -1 ? len : ce + 2);
        for (var ci = 0; ci < chunk.length; ci++) if (chunk.charAt(ci) === "\n") line++;
        i = ce === -1 ? len : ce + 2;
        continue;
      }
      if (ch === "@") {
        // Skip metadata annotations like @override
        i++;
        while (i < len && /[A-Za-z0-9_.]/.test(src.charAt(i))) i++;
        if (src.charAt(i) === "(") {
          var ad = 1; i++;
          while (i < len && ad > 0) { if (src.charAt(i) === "(") ad++; else if (src.charAt(i) === ")") ad--; i++; }
        }
        continue;
      }
      if (ch === "r" && (src.charAt(i + 1) === "'" || src.charAt(i + 1) === '"')) {
        var rq = src.charAt(i + 1);
        var rTriple = src.slice(i + 1, i + 4) === rq + rq + rq;
        i += rTriple ? 4 : 2;
        tokens.push({ type: "ISTR", parts: scanString(rq, rTriple, true), line: line });
        continue;
      }
      if (ch === "'" || ch === '"') {
        var isTriple = src.slice(i, i + 3) === ch + ch + ch;
        i += isTriple ? 3 : 1;
        var sp = scanString(ch, isTriple, false);
        if (sp.length === 1 && sp[0].type === "str") tokens.push({ type: "STR", value: sp[0].value, line: line });
        else tokens.push({ type: "ISTR", parts: sp, line: line });
        continue;
      }
      if (/[0-9]/.test(ch)) {
        var nm = /^(?:0x[0-9a-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)/.exec(src.slice(i));
        var rawNum = nm[0].replace(/_/g, "");
        tokens.push({ type: "NUM", value: Number(rawNum), line: line });
        i += nm[0].length;
        continue;
      }
      var three = src.slice(i, i + 3);
      if (three === "..." || three === "..?" || three === "??=" || three === "~/=") {
        tokens.push({ type: "SYM", value: three, line: line });
        i += 3; continue;
      }
      var two = src.slice(i, i + 2);
      if (["==", "!=", "<=", ">=", "&&", "||", "??", "?.", "?[", "..", "=>", "~/", "++", "--", "+=", "-=", "*=", "/=", "%="].indexOf(two) !== -1) {
        tokens.push({ type: "SYM", value: two, line: line });
        i += 2; continue;
      }
      if ("{}()[];:,.+-*/%<>=!&|?^~".indexOf(ch) !== -1) {
        tokens.push({ type: "SYM", value: ch, line: line });
        i++; continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        var im = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i));
        var word = im[0];
        if (word === "async" && src.charAt(i + 5) === "*") { tokens.push({ type: "KW", value: "async*", line: line }); i += 6; continue; }
        tokens.push({ type: KEYWORDS[word] ? "KW" : "ID", value: word, line: line });
        i += word.length; continue;
      }
      throw dartErr("Unexpected character '" + ch + "' on line " + line);
    }
    return tokens;
  }

  // ---- Parser ----
  function parseTokens(tokens) {
    var pos = 0;
    function peek(off) { return tokens[pos + (off || 0)] || null; }
    function isSym(v, off) { var t = peek(off); return !!(t && t.type === "SYM" && t.value === v); }
    function isKw(v, off) { var t = peek(off); return !!(t && t.type === "KW" && t.value === v); }
    function expect(type, val) {
      var t = peek();
      if (!t || (type && t.type !== type) || (val !== undefined && t.value !== val)) {
        throw dartErr("Expected " + (val || type) + (t ? " near '" + t.value + "' line " + t.line : " at end of file"));
      }
      return tokens[pos++];
    }

    function looksLikeTypeArg(startIdx) {
      var idx = startIdx;
      if (!tokens[idx] || tokens[idx].value !== "<") return -1;
      idx++;
      var depth = 1;
      while (idx < tokens.length && depth > 0) {
        var tk = tokens[idx++];
        if (tk.value === "<") depth++;
        else if (tk.value === ">") depth--;
        else if (tk.type === "SYM" && (tk.value === "," || tk.value === "?" || tk.value === "." || tk.value === "(" || tk.value === ")")) {}
        else if (tk.type === "ID" || (tk.type === "KW" && (tk.value === "void" || tk.value === "dynamic" || tk.value === "Function"))) {}
        else return -1;
      }
      return depth === 0 ? idx : -1;
    }

    function skipType(allowRecord) {
      if (isKw("void") || isKw("dynamic")) { pos++; return; }
      if (isSym("(") && allowRecord) {
        var d = 1; pos++;
        while (pos < tokens.length && d > 0) {
          if (isSym("(")) d++; else if (isSym(")")) d--;
          pos++;
        }
        if (isSym("?")) pos++;
        return;
      }
      var t = peek();
      if (!t || (t.type !== "ID" && t.value !== "Function")) return;
      pos++;
      if (isSym(".") && peek(1) && peek(1).type === "ID") { pos += 2; }
      if (isSym("<")) {
        var endG = looksLikeTypeArg(pos);
        if (endG !== -1) pos = endG;
      }
      if (isKw("Function")) {
        pos++;
        if (isSym("(")) {
          var pd = 1; pos++;
          while (pos < tokens.length && pd > 0) { if (isSym("(")) pd++; else if (isSym(")")) pd--; pos++; }
        }
      }
      if (isSym("?")) pos++;
    }

    // Check if current position starts a typed variable declaration like final int x =, String? name =, List<int> nums =
    function isTypedDeclStart() {
      var save = pos;
      try {
        while (isKw("late") || isKw("final") || isKw("const")) {
          if (isKw("final") || isKw("const") || isKw("var")) return true;
          pos++;
        }
        if (isKw("var") || isKw("void") || isKw("dynamic")) return true;
        var t = peek();
        if (!t || t.type !== "ID") return false;
        skipType(false);
        var after = peek();
        return !!(after && after.type === "ID");
      } finally {
        pos = save;
      }
    }

    function isFuncDeclStart(allowAbstract) {
      var save = pos;
      function afterParamsIsBody(pIdx) {
        if (!tokens[pIdx] || tokens[pIdx].value !== "(") return false;
        var d = 1, k = pIdx + 1;
        while (k < tokens.length && d > 0) {
          if (tokens[k].value === "(") d++;
          else if (tokens[k].value === ")") d--;
          k++;
        }
        if (d !== 0) return false;
        if (tokens[k] && tokens[k].type === "KW" && (tokens[k].value === "async" || tokens[k].value === "async*" || tokens[k].value === "sync")) k++;
        if (tokens[k] && tokens[k].value === "*") k++;
        var nxt = tokens[k];
        return !!(nxt && (nxt.value === "{" || nxt.value === "=>" || (allowAbstract && nxt.value === ";")));
      }
      try {
        if (isKw("external") || isKw("static")) pos++;
        if (isKw("Future") || isKw("void") || isKw("dynamic") || isKw("var") || isKw("Stream") || (peek() && peek().type === "ID")) {
          if (peek() && peek().type === "ID" && isSym("(", 1)) return afterParamsIsBody(pos + 1);
          skipType(true);
          if (peek() && peek().type === "ID" && isSym("(", 1)) return afterParamsIsBody(pos + 1);
          // Generic function foo<T>(...)
          if (peek() && peek().type === "ID" && peek(1) && peek(1).value === "<") {
            var end = looksLikeTypeArg(pos + 1);
            if (end !== -1 && tokens[end] && tokens[end].value === "(") return afterParamsIsBody(end);
          }
        }
        return false;
      } finally {
        pos = save;
      }
    }

    function parseParamList() {
      expect("SYM", "(");
      var params = [];
      var mode = "pos"; // "pos" | "opt" | "named"
      while (pos < tokens.length && !isSym(")")) {
        if (isSym("[")) { mode = "opt"; pos++; continue; }
        if (isSym("]")) { mode = "pos"; pos++; if (isSym(",")) pos++; continue; }
        if (isSym("{")) { mode = "named"; pos++; continue; }
        if (isSym("}")) { mode = "pos"; pos++; if (isSym(",")) pos++; continue; }
        var req = false;
        if (isKw("required")) { req = true; pos++; }
        if (isKw("covariant")) pos++;
        // Skip type if followed by this/super/id
        var save = pos;
        if (isKw("void") || isKw("dynamic") || isKw("Function") || (peek() && peek().type === "ID")) {
          skipType(true);
          if (!(isKw("this") || isKw("super") || (peek() && peek().type === "ID"))) pos = save;
        }
        var bindField = false, bindSuper = false;
        if (isKw("this") && isSym(".", 1)) { bindField = true; pos += 2; }
        else if (isKw("super") && isSym(".", 1)) { bindSuper = true; pos += 2; }
        var name = expect("ID").value;
        if (isSym("(")) {
          // inline function type parameter e.g. int fn(int a)
          var d = 1; pos++;
          while (pos < tokens.length && d > 0) { if (isSym("(")) d++; else if (isSym(")")) d--; pos++; }
        }
        var def = null;
        if (isSym("=") || isSym(":")) { pos++; def = parseExpr(); }
        params.push({ name: name, mode: mode, required: req, bindField: bindField, bindSuper: bindSuper, def: def });
        if (isSym(",")) pos++;
      }
      expect("SYM", ")");
      return params;
    }

    function parseFuncBody(allowRedirect, noArrowSemi) {
      var isAsync = false, isStar = false;
      if (isKw("async")) { isAsync = true; pos++; if (isSym("*")) { isStar = true; pos++; } }
      else if (isKw("async*")) { isAsync = true; isStar = true; pos++; }
      else if (isKw("sync")) { pos++; if (isSym("*")) { isStar = true; pos++; } }

      if (isSym("=>")) {
        pos++;
        var expr = parseExpr();
        if (!noArrowSemi) expect("SYM", ";");
        return { isAsync: isAsync, isStar: isStar, expr: expr, stmts: null };
      }
      if (isSym("{")) {
        return { isAsync: isAsync, isStar: isStar, expr: null, stmts: parseBlock() };
      }
      if (allowRedirect && isSym(";")) {
        pos++;
        return { isAsync: isAsync, isStar: isStar, expr: null, stmts: [] };
      }
      throw dartErr("Expected function body");
    }

    function parseTopLevel() {
      var decls = [];
      while (pos < tokens.length) {
        if (isKw("import") || isKw("export") || isKw("part") || isKw("library")) {
          var impWords = [];
          while (pos < tokens.length && !isSym(";")) impWords.push(tokens[pos++]);
          if (isSym(";")) pos++;
          if (impWords[0] && impWords[0].value === "import" && impWords[1] && impWords[1].type === "STR") {
            decls.push({ type: "import", uri: impWords[1].value });
          }
          continue;
        }
        if (isKw("typedef")) { while (pos < tokens.length && !isSym(";")) pos++; if (isSym(";")) pos++; continue; }
        if (isKw("abstract") || isKw("base") || isKw("interface") || isKw("sealed") || isKw("final") && isKw("class", 1) || isKw("class") || isKw("mixin")) {
          decls.push(parseClass());
          continue;
        }
        if (isKw("enum")) { decls.push(parseEnum()); continue; }
        if (isKw("extension")) { decls.push(parseExtension()); continue; }
        if (isFuncDeclStart(true)) { decls.push(parseFuncDecl(false)); continue; }
        decls.push(parseVarDecl());
      }
      return decls;
    }

    function parseClass() {
      var isMixin = false;
      while (isKw("abstract") || isKw("base") || isKw("interface") || isKw("sealed") || isKw("final") && isKw("class", 1)) pos++;
      if (isKw("mixin")) { isMixin = true; pos++; if (isKw("class")) pos++; }
      else expect("KW", "class");
      var name = expect("ID").value;
      if (isSym("<")) { var e = looksLikeTypeArg(pos); if (e !== -1) pos = e; }
      var superName = null;
      var mixins = [], ifaces = [];
      if (isKw("extends")) { pos++; superName = expect("ID").value; if (isSym("<")) { var e1 = looksLikeTypeArg(pos); if (e1 !== -1) pos = e1; } }
      if (isKw("on")) { pos++; expect("ID"); }
      if (isKw("with")) {
        pos++;
        do { if (isSym(",")) pos++; mixins.push(expect("ID").value); if (isSym("<")) { var e2 = looksLikeTypeArg(pos); if (e2 !== -1) pos = e2; } } while (isSym(","));
      }
      if (isKw("implements")) {
        pos++;
        do { if (isSym(",")) pos++; ifaces.push(expect("ID").value); if (isSym("<")) { var e3 = looksLikeTypeArg(pos); if (e3 !== -1) pos = e3; } } while (isSym(","));
      }
      expect("SYM", "{");
      var members = parseClassMembers(name);
      expect("SYM", "}");
      return { type: "class", name: name, superName: superName, mixins: mixins, ifaces: ifaces, isMixin: isMixin, members: members };
    }

    function parseClassMembers(className) {
      var fields = [], methods = [], ctors = [];
      while (pos < tokens.length && !isSym("}")) {
        var isStatic = false, isFactory = false, isConst = false;
        while (isKw("static") || isKw("external") || isKw("covariant")) {
          if (isKw("static")) isStatic = true;
          pos++;
        }
        if (isKw("const") && ((peek(1) && peek(1).value === className))) { isConst = true; pos++; }
        if (isKw("factory")) { isFactory = true; pos++; }

        // Constructor: ClassName(...) or ClassName.named(...)
        if (peek() && peek().type === "ID" && peek().value === className && (isSym("(", 1) || isSym(".", 1))) {
          pos++;
          var ctorName = "";
          if (isSym(".")) { pos++; ctorName = expect("ID").value; }
          var cParams = parseParamList();
          var inits = [];
          var superArgs = null;
          if (isSym(":")) {
            pos++;
            while (pos < tokens.length && !isSym("{") && !isSym(";") && !isSym("=>")) {
              if (isKw("super")) {
                pos++;
                var sName = "";
                if (isSym(".")) { pos++; sName = expect("ID").value; }
                superArgs = { name: sName, args: parseCallArgs() };
              } else if (isKw("this") && isSym(".", 1)) {
                pos += 2;
                var fName = expect("ID").value;
                expect("SYM", "=");
                inits.push({ field: fName, expr: parseExpr() });
              } else if (peek() && peek().type === "ID" && isSym("=", 1)) {
                var fName2 = tokens[pos++].value; pos++;
                inits.push({ field: fName2, expr: parseExpr() });
              } else {
                parseExpr();
              }
              if (isSym(",")) pos++;
            }
          }
          var body = isSym("{") || isSym("=>") || isSym(";") ? parseFuncBody(true) : { stmts: [] };
          ctors.push({ name: ctorName, params: cParams, inits: inits, superArgs: superArgs, body: body, isFactory: isFactory, isConst: isConst });
          continue;
        }

        // Getter / Setter
        var saveG = pos;
        if (!isKw("get") && !isKw("set")) skipType(true);
        if (isKw("get") && peek(1) && peek(1).type === "ID") {
          pos++;
          var gName = expect("ID").value;
          var gBody = parseFuncBody(true);
          methods.push({ name: gName, kind: "get", isStatic: isStatic, params: [], body: gBody });
          continue;
        }
        if (isKw("set") && peek(1) && peek(1).type === "ID") {
          pos++;
          var sName2 = expect("ID").value;
          var sParams = parseParamList();
          var sBody = parseFuncBody(true);
          methods.push({ name: sName2, kind: "set", isStatic: isStatic, params: sParams, body: sBody });
          continue;
        }
        pos = saveG;

        // Method vs Field
        if (isFuncDeclStart(true)) {
          var m = parseFuncDecl(true);
          m.isStatic = isStatic;
          methods.push(m);
        } else {
          var vd = parseVarDecl();
          vd.isStatic = isStatic;
          fields.push(vd);
        }
      }
      return { fields: fields, methods: methods, ctors: ctors };
    }

    function parseEnum() {
      expect("KW", "enum");
      var name = expect("ID").value;
      if (isKw("with")) { pos++; expect("ID"); }
      if (isKw("implements")) { pos++; expect("ID"); }
      expect("SYM", "{");
      var entries = [];
      while (pos < tokens.length && !isSym(";") && !isSym("}")) {
        var eName = expect("ID").value;
        var eArgs = isSym("(") ? parseCallArgs() : [];
        entries.push({ name: eName, args: eArgs });
        if (isSym(",")) pos++;
      }
      var members = { fields: [], methods: [], ctors: [] };
      if (isSym(";")) { pos++; members = parseClassMembers(name); }
      expect("SYM", "}");
      return { type: "enum", name: name, entries: entries, members: members };
    }

    function parseExtension() {
      expect("KW", "extension");
      var extName = (peek() && peek().type === "ID") ? tokens[pos++].value : null;
      expect("KW", "on");
      var onType = expect("ID").value;
      if (isSym("<")) { var e = looksLikeTypeArg(pos); if (e !== -1) pos = e; }
      expect("SYM", "{");
      var members = parseClassMembers(extName || "__ext");
      expect("SYM", "}");
      return { type: "extension", name: extName, onType: onType, members: members };
    }

    function parseFuncDecl(allowAbstract) {
      if (isKw("external")) pos++;
      var save = pos;
      if (peek() && peek().type === "ID" && isSym("(", 1)) {
        // Untyped return func foo(...)
      } else {
        skipType(true);
        if (!peek() || peek().type !== "ID") pos = save;
      }
      var name = expect("ID").value;
      if (isSym("<")) { var e = looksLikeTypeArg(pos); if (e !== -1) pos = e; }
      var params = parseParamList();
      var body = parseFuncBody(allowAbstract);
      return { type: "func", name: name, kind: "method", params: params, body: body };
    }

    function parseVarDecl(noSemi) {
      var isFinal = false, isConst = false;
      while (isKw("late") || isKw("final") || isKw("const") || isKw("var")) {
        if (isKw("final")) isFinal = true;
        if (isKw("const")) isConst = true;
        pos++;
      }
      var save = pos;
      skipType(true);
      if (!peek() || peek().type !== "ID") pos = save;
      var items = [];
      do {
        if (isSym(",")) pos++;
        var name = expect("ID").value;
        var init = null;
        if (isSym("=")) { pos++; init = parseExpr(); }
        items.push({ name: name, init: init });
      } while (isSym(","));
      if (!noSemi && isSym(";")) pos++;
      return { type: "varDecl", isFinal: isFinal || isConst, items: items };
    }

    function parseBlock() {
      expect("SYM", "{");
      var stmts = [];
      while (pos < tokens.length && !isSym("}")) stmts.push(parseStmt());
      expect("SYM", "}");
      return stmts;
    }

    function parseStmt() {
      if (isSym("{")) return { type: "block", stmts: parseBlock() };
      if (isKw("if")) return parseIf();
      if (isKw("for")) return parseFor();
      if (isKw("while")) { pos++; expect("SYM", "("); var c = parseExpr(); expect("SYM", ")"); return { type: "while", cond: c, body: parseStmt() }; }
      if (isKw("do")) { pos++; var b = parseStmt(); expect("KW", "while"); expect("SYM", "("); var c2 = parseExpr(); expect("SYM", ")"); expect("SYM", ";"); return { type: "dowhile", body: b, cond: c2 }; }
      if (isKw("switch")) return parseSwitch();
      if (isKw("try")) return parseTry();
      if (isKw("return")) { pos++; var v = isSym(";") ? null : parseExpr(); if (isSym(";")) pos++; return { type: "return", expr: v }; }
      if (isKw("yield")) { pos++; var yv = parseExpr(); expect("SYM", ";"); return { type: "yield", expr: yv }; }
      if (isKw("throw")) { pos++; var tv = parseExpr(); if (isSym(";")) pos++; return { type: "throw", expr: tv }; }
      if (isKw("rethrow")) { pos++; expect("SYM", ";"); return { type: "rethrow" }; }
      if (isKw("break")) { pos++; expect("SYM", ";"); return { type: "break" }; }
      if (isKw("continue")) { pos++; expect("SYM", ";"); return { type: "continue" }; }
      if (isKw("assert")) { pos++; expect("SYM", "("); var ac = parseExpr(); if (isSym(",")) { pos++; parseExpr(); } expect("SYM", ")"); expect("SYM", ";"); return { type: "assert", cond: ac }; }
      if (isFuncDeclStart()) return parseFuncDecl(false);
      if (isTypedDeclStart()) return parseVarDecl(false);
      var ex = parseExpr();
      if (isSym(";")) pos++;
      return { type: "exprStmt", expr: ex };
    }

    function parseIf() {
      expect("KW", "if");
      expect("SYM", "(");
      var cond = parseExpr();
      var casePattern = null;
      if (isKw("case")) { pos++; casePattern = parsePattern(); if (isKw("when")) { pos++; /* optional guard */ parseExpr(); } }
      expect("SYM", ")");
      var thenS = parseStmt();
      var elseS = null;
      if (isKw("else")) { pos++; elseS = parseStmt(); }
      return { type: "if", cond: cond, casePattern: casePattern, thenS: thenS, elseS: elseS };
    }

    function parseFor() {
      expect("KW", "for");
      expect("SYM", "(");
      var isForIn = false;
      var save = pos;
      if (isKw("var") || isKw("final") || (peek() && peek().type === "ID")) {
        if (isKw("var") || isKw("final")) pos++;
        else { skipType(false); if (!peek() || peek().type !== "ID") pos = save; }
        if (peek() && peek().type === "ID" && isKw("in", 1)) isForIn = true;
      }
      pos = save;
      if (isForIn) {
        if (isKw("var") || isKw("final")) pos++;
        else skipType(false);
        var varName = expect("ID").value;
        expect("KW", "in");
        var iter = parseExpr();
        expect("SYM", ")");
        return { type: "forIn", varName: varName, iter: iter, body: parseStmt(), isAwait: false };
      }
      var init = null;
      if (!isSym(";")) init = isTypedDeclStart() ? parseVarDecl(false) : parseStmt();
      else pos++;
      var cond = isSym(";") ? null : parseExpr();
      if (isSym(";")) pos++;
      var upd = isSym(")") ? [] : [parseExpr()];
      while (isSym(",")) { pos++; upd.push(parseExpr()); }
      expect("SYM", ")");
      return { type: "for", init: init, cond: cond, upd: upd, body: parseStmt() };
    }

    function parsePattern() {
      var tk = peek();
      if (isSym("_") || (tk && tk.type === "ID" && tk.value === "_")) { pos++; return { kind: "wildcard" }; }
      if (isKw("var") || isKw("final")) { pos++; return { kind: "bind", name: expect("ID").value }; }
      return { kind: "value", expr: parsePrimary() };
    }

    function parseSwitch() {
      expect("KW", "switch");
      expect("SYM", "(");
      var target = parseExpr();
      expect("SYM", ")");
      expect("SYM", "{");
      var cases = [];
      while (pos < tokens.length && !isSym("}")) {
        if (isKw("case")) {
          pos++;
          var pat = parseExpr();
          var guard = null;
          if (isKw("when")) { pos++; guard = parseExpr(); }
          expect("SYM", ":");
          var stmts = [];
          while (pos < tokens.length && !isKw("case") && !isKw("default") && !isSym("}")) stmts.push(parseStmt());
          cases.push({ isDefault: false, pat: pat, guard: guard, stmts: stmts });
        } else if (isKw("default")) {
          pos++; expect("SYM", ":");
          var dStmts = [];
          while (pos < tokens.length && !isKw("case") && !isKw("default") && !isSym("}")) dStmts.push(parseStmt());
          cases.push({ isDefault: true, stmts: dStmts });
        } else pos++;
      }
      expect("SYM", "}");
      return { type: "switch", target: target, cases: cases };
    }

    function parseTry() {
      expect("KW", "try");
      var tryB = parseBlock();
      var catches = [];
      while (isKw("on") || isKw("catch")) {
        var onType = null;
        if (isKw("on")) { pos++; onType = expect("ID").value; }
        var errVar = null, stackVar = null;
        if (isKw("catch")) {
          pos++; expect("SYM", "(");
          errVar = expect("ID").value;
          if (isSym(",")) { pos++; stackVar = expect("ID").value; }
          expect("SYM", ")");
        }
        catches.push({ onType: onType, errVar: errVar, stackVar: stackVar, block: parseBlock() });
      }
      var finallyB = null;
      if (isKw("finally")) { pos++; finallyB = parseBlock(); }
      return { type: "try", tryB: tryB, catches: catches, finallyB: finallyB };
    }

    function parseExpr() { return parseAssign(); }

    function parseAssign() {
      var left = parseConditional();
      var ops = ["=", "+=", "-=", "*=", "/=", "~/=", "%=", "??="];
      if (peek() && peek().type === "SYM" && ops.indexOf(peek().value) !== -1) {
        var op = tokens[pos++].value;
        return { type: "assign", op: op, left: left, right: parseAssign() };
      }
      return left;
    }

    function parseConditional() {
      var c = parseCascade();
      if (isSym("?")) {
        pos++;
        var t = parseExpr();
        expect("SYM", ":");
        var f = parseExpr();
        return { type: "cond", cond: c, t: t, f: f };
      }
      return c;
    }

    function parseCascade() {
      var base = parseNullCoal();
      if (!isSym("..")) return base;
      var steps = [];
      while (isSym("..")) {
        pos++;
        var prop = expect("ID").value;
        if (isSym("(")) steps.push({ kind: "call", name: prop, args: parseCallArgs() });
        else if (isSym("=")) { pos++; steps.push({ kind: "set", name: prop, expr: parseNullCoal() }); }
        else steps.push({ kind: "get", name: prop });
      }
      return { type: "cascade", base: base, steps: steps };
    }

    function parseNullCoal() {
      var left = parseOr();
      while (isSym("??")) { pos++; left = { type: "bin", op: "??", left: left, right: parseOr() }; }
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
      var left = parseRel();
      while (isSym("==") || isSym("!=")) { var op = tokens[pos++].value; left = { type: "bin", op: op, left: left, right: parseRel() }; }
      return left;
    }
    function parseRel() {
      var left = parseAdd();
      while (isSym("<") || isSym("<=") || isSym(">") || isSym(">=") || isKw("is") || isKw("as")) {
        if (isKw("is")) {
          pos++;
          var neg = false;
          if (isSym("!")) { neg = true; pos++; }
          var tn = expect("ID").value;
          if (isSym("<")) { var e = looksLikeTypeArg(pos); if (e !== -1) pos = e; }
          left = { type: "isType", expr: left, typeName: tn, neg: neg };
        } else if (isKw("as")) {
          pos++; skipType(true);
        } else {
          var op = tokens[pos++].value;
          left = { type: "bin", op: op, left: left, right: parseAdd() };
        }
      }
      return left;
    }
    function parseAdd() {
      var left = parseMul();
      while (isSym("+") || isSym("-")) { var op = tokens[pos++].value; left = { type: "bin", op: op, left: left, right: parseMul() }; }
      return left;
    }
    function parseMul() {
      var left = parseUnary();
      while (isSym("*") || isSym("/") || isSym("~/") || isSym("%")) { var op = tokens[pos++].value; left = { type: "bin", op: op, left: left, right: parseUnary() }; }
      return left;
    }
    function parseUnary() {
      if (isKw("await")) { pos++; return { type: "await", expr: parseUnary() }; }
      if (isSym("!") || isSym("-") || isSym("++") || isSym("--")) {
        var op = tokens[pos++].value;
        return { type: "unary", op: op, expr: parseUnary() };
      }
      return parsePostfix(parsePrimary());
    }

    function parseCallArgs() {
      expect("SYM", "(");
      var args = [];
      while (pos < tokens.length && !isSym(")")) {
        if (peek() && peek().type === "ID" && isSym(":", 1)) {
          var label = tokens[pos++].value; pos++;
          args.push({ name: label, expr: parseExpr() });
        } else {
          args.push({ name: null, expr: parseExpr() });
        }
        if (isSym(",")) pos++;
      }
      expect("SYM", ")");
      return args;
    }

    function parsePostfix(base) {
      while (pos < tokens.length) {
        if (isSym("<")) {
          var endG = looksLikeTypeArg(pos);
          if (endG !== -1 && tokens[endG] && tokens[endG].value === "(") { pos = endG; continue; }
        }
        if (isSym("(")) {
          base = { type: "call", callee: base, args: parseCallArgs() };
          continue;
        }
        if (isSym(".") || isSym("?.")) {
          var opt = tokens[pos++].value === "?.";
          var prop = expect("ID").value;
          if (isSym("<")) { var eg = looksLikeTypeArg(pos); if (eg !== -1) pos = eg; }
          if (isSym("(")) {
            base = { type: "methodCall", obj: base, name: prop, args: parseCallArgs(), optional: opt };
          } else {
            base = { type: "member", obj: base, name: prop, optional: opt };
          }
          continue;
        }
        if (isSym("[") || isSym("?[")) {
          var optIdx = tokens[pos++].value === "?[";
          var idx = parseExpr();
          expect("SYM", "]");
          base = { type: "index", obj: base, idx: idx, optional: optIdx };
          continue;
        }
        if (isSym("!")) { pos++; base = { type: "nonNull", expr: base }; continue; }
        if (isSym("++") || isSym("--")) { base = { type: "postInc", op: tokens[pos++].value, expr: base }; continue; }
        break;
      }
      return base;
    }

    function looksLikeClosure() {
      var save = pos;
      try {
        if (!isSym("(")) return false;
        var d = 1; pos++;
        while (pos < tokens.length && d > 0) { if (isSym("(")) d++; else if (isSym(")")) d--; pos++; }
        if (isKw("async")) pos++;
        return isSym("=>") || isSym("{");
      } finally {
        pos = save;
      }
    }

    function parseCollectionElement() {
      if (isSym("...") || isSym("..?")) {
        var optS = tokens[pos++].value === "..?";
        return { kind: "spread", opt: optS, expr: parseExpr() };
      }
      if (isKw("if")) {
        pos++; expect("SYM", "("); var c = parseExpr(); expect("SYM", ")");
        var t = parseCollectionElement();
        var e = isKw("else") ? (pos++, parseCollectionElement()) : null;
        return { kind: "if", cond: c, t: t, e: e };
      }
      if (isKw("for")) {
        pos++; expect("SYM", "(");
        if (isKw("var") || isKw("final")) pos++;
        var vn = expect("ID").value;
        expect("KW", "in");
        var it = parseExpr();
        expect("SYM", ")");
        return { kind: "forIn", varName: vn, iter: it, el: parseCollectionElement() };
      }
      var k = parseExpr();
      if (isSym(":")) { pos++; return { kind: "mapEntry", key: k, val: parseExpr() }; }
      return { kind: "item", expr: k };
    }

    function parsePrimary() {
      var t = peek();
      if (!t) throw dartErr("Unexpected end of input");
      if (isKw("new") || isKw("const")) {
        var nx = peek(1);
        if (nx && nx.type === "ID") pos++; // optional new/const before constructor/collection
      }
      t = peek();
      if (t.type === "NUM") { pos++; return { type: "lit", value: t.value }; }
      if (t.type === "STR") { pos++; return { type: "lit", value: t.value }; }
      if (t.type === "ISTR") { pos++; return { type: "istr", parts: t.parts.map(function (p) { return p.type === "str" ? p : { type: "expr", ast: parseTokens(p.tokens).singleExpr(), tokens: p.tokens }; }) }; }
      if (isKw("true")) { pos++; return { type: "lit", value: true }; }
      if (isKw("false")) { pos++; return { type: "lit", value: false }; }
      if (isKw("null")) { pos++; return { type: "lit", value: null }; }
      if (isKw("this")) { pos++; return { type: "this" }; }
      if (isKw("super")) { pos++; return { type: "super" }; }

      if (isKw("switch")) {
        // Dart 3 switch expression: switch (target) { pat => val, ... }
        pos++; expect("SYM", "("); var st = parseExpr(); expect("SYM", ")"); expect("SYM", "{");
        var arms = [];
        while (pos < tokens.length && !isSym("}")) {
          var pat = isSym("_") || (peek() && peek().value === "_") ? (pos++, { wildcard: true }) : { wildcard: false, expr: parseExpr() };
          expect("SYM", "=>");
          var resE = parseExpr();
          arms.push({ pat: pat, expr: resE });
          if (isSym(",")) pos++;
        }
        expect("SYM", "}");
        return { type: "switchExpr", target: st, arms: arms };
      }

      if (isSym("<")) {
        var eg = looksLikeTypeArg(pos);
        if (eg !== -1) pos = eg;
      }

      if (isSym("[")) {
        pos++;
        var els = [];
        while (pos < tokens.length && !isSym("]")) { els.push(parseCollectionElement()); if (isSym(",")) pos++; }
        expect("SYM", "]");
        return { type: "listLit", els: els };
      }

      if (isSym("{")) {
        pos++;
        var mEls = [];
        while (pos < tokens.length && !isSym("}")) { mEls.push(parseCollectionElement()); if (isSym(",")) pos++; }
        expect("SYM", "}");
        return { type: "mapOrSet", els: mEls };
      }

      if (looksLikeClosure()) {
        var cParams = parseParamList();
        var cBody = parseFuncBody(false, true);
        return { type: "closure", params: cParams, body: cBody };
      }

      if (isSym("(")) {
        pos++;
        if (isSym(")")) { pos++; return { type: "record", fields: [] }; }
        var fields = [];
        while (pos < tokens.length && !isSym(")")) {
          if (peek() && peek().type === "ID" && isSym(":", 1)) {
            var fn = tokens[pos++].value; pos++;
            fields.push({ name: fn, expr: parseExpr() });
          } else {
            fields.push({ name: null, expr: parseExpr() });
          }
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        if (fields.length === 1 && !fields[0].name) return fields[0].expr;
        return { type: "record", fields: fields };
      }

      if (t.type === "ID") { pos++; return { type: "id", name: t.value }; }
      throw dartErr("Unexpected token '" + t.value + "' on line " + t.line);
    }

    // Special helper: parseTokens might be called on interpolation expression tokens
    if (tokens.length && tokens.every(function (x) { return x.type !== "KW" || x.value !== "class"; })) {
      // Top-level vs single expr handled cleanly by caller
    }
    return { topLevel: parseTopLevel, singleExpr: function () { return parseExpr(); } };
  }

  function parseProgram(src) {
    return parseTokens(tokenize(src)).topLevel();
  }
  function parseSingleExpr(tokens) {
    return parseTokens(tokens).singleExpr();
  }

  // ---- Interpreter / Evaluator ----
  var globalScope = {};
  var classes = {};
  var enums = {};
  var extensions = [];
  var streamCtrl = null; // active async* collector if any
  var steps = 0;
  var MAX_STEPS = 25000;

  // Builtins
  globalScope.print = function (v) { onPrint(fmtVal(v)); };
  globalScope.identical = function (a, b) { return a === b; };
  globalScope.int = { parse: function (s) { var n = parseInt(s, 10); if (isNaN(n)) throw dartErr("FormatException: Invalid int " + s); return n; }, tryParse: function (s) { var n = parseInt(s, 10); return isNaN(n) ? null : n; } };
  globalScope.double = { parse: function (s) { var n = parseFloat(s); if (isNaN(n)) throw dartErr("FormatException: Invalid double " + s); return n; }, tryParse: function (s) { var n = parseFloat(s); return isNaN(n) ? null : n; } };
  globalScope.String = { fromCharCode: function (c) { return String.fromCharCode(c); } };
  globalScope.Duration = function (_pos, named) {
    var ms = 0;
    if (named) {
      ms += (named.days || 0) * 86400000 + (named.hours || 0) * 3600000 + (named.minutes || 0) * 60000 + (named.seconds || 0) * 1000 + (named.milliseconds || 0);
    }
    return { __dartDuration: true, inMilliseconds: ms, inSeconds: Math.floor(ms / 1000) };
  };
  globalScope.Duration.__hostNamed = true;
  globalScope.Future = {
    value: function (v) { return Promise.resolve(v); },
    error: function (e) { return Promise.reject(e); },
    delayed: function (_dur, fn) { return typeof fn === "function" ? Promise.resolve().then(function () { return fn(); }) : Promise.resolve(); },
    wait: function (list) { return Promise.all(list); },
  };
  globalScope.Stream = {
    fromIterable: function (arr) { return { __dartStream: true, items: Array.from(arr) }; },
    value: function (v) { return { __dartStream: true, items: [v] }; },
  };
  globalScope.jsonEncode = function (v) {
    function unwrap(x) {
      if (x && x.__dartMap) { var o = {}; x.entries.forEach(function (val, k) { o[k] = unwrap(val); }); return o; }
      if (Array.isArray(x)) return x.map(unwrap);
      return x;
    }
    return JSON.stringify(unwrap(v));
  };
  globalScope.jsonDecode = function (s) {
    function wrap(x) {
      if (Array.isArray(x)) return x.map(wrap);
      if (x && typeof x === "object") { var m = new Map(); Object.keys(x).forEach(function (k) { m.set(k, wrap(x[k])); }); return { __dartMap: true, entries: m }; }
      return x;
    }
    return wrap(JSON.parse(s));
  };
  globalScope.DateTime = {
    now: function () { return { year: 2026, month: 12, day: 6, hour: 12, minute: 0, toIso8601String: function () { return "2026-12-06T12:00:00.000"; } }; },
    parse: function (s) { var d = new Date(s); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), toIso8601String: function () { return d.toISOString(); } }; }
  };
  globalScope.RegExp = function (pat) {
    var rx = new RegExp(pat);
    return {
      hasMatch: function (s) { return rx.test(String(s)); },
      firstMatch: function (s) { var m = rx.exec(String(s)); return m ? { group: function (i) { return m[i]; } } : null; },
      allMatches: function (s) { var g = new RegExp(pat, "g"); var out = []; var m; while ((m = g.exec(String(s))) !== null) out.push({ group: function (idx) { return m[idx]; } }); return out; }
    };
  };
  Object.keys(externalBuiltins).forEach(function (k) { globalScope[k] = externalBuiltins[k]; });

  function newScope(parent) { return { parent: parent, vars: {} }; }
  function findThis(scope) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, "this")) return cur.vars["this"];
      cur = cur.parent;
    }
    return null;
  }
  function getVar(scope, name) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) return cur.vars[name];
      cur = cur.parent;
    }
    var th = findThis(scope);
    if (th && th.__dartInstance) {
      if (Object.prototype.hasOwnProperty.call(th.fields, name)) return th.fields[name];
      if (th.__class.allMethods && th.__class.allMethods[name]) return makeCallable(th.__class.allMethods[name], th.__class.scope, th);
    }
    if (Object.prototype.hasOwnProperty.call(globalScope, name)) return globalScope[name];
    if (classes[name]) return classes[name];
    if (enums[name]) return enums[name];
    throw dartErr("Undefined name '" + name + "'");
  }
  function setVar(scope, name, val) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) { cur.vars[name] = val; return val; }
      cur = cur.parent;
    }
    var th = findThis(scope);
    if (th && th.__dartInstance && Object.prototype.hasOwnProperty.call(th.fields, name)) {
      th.fields[name] = val;
      return val;
    }
    if (Object.prototype.hasOwnProperty.call(globalScope, name)) { globalScope[name] = val; return val; }
    scope.vars[name] = val;
    return val;
  }

  function makeCallable(fnDef, closureScope, ownerThis) {
    var fn = function () {
      var rawArgs = Array.prototype.slice.call(arguments);
      var posVals = [];
      var namedVals = {};
      if (rawArgs.length && rawArgs[0] && rawArgs[0].__dartCallArgs) {
        posVals = rawArgs[0].pos;
        namedVals = rawArgs[0].named;
      } else {
        posVals = rawArgs;
      }
      var fnScope = newScope(closureScope);
      if (ownerThis !== undefined) fnScope.vars["this"] = ownerThis;
      return bindAndRun(fnDef, posVals, namedVals, fnScope, ownerThis);
    };
    fn.__dartFn = true;
    return fn;
  }

  async function bindAndRun(fnDef, posVals, namedVals, fnScope, ownerThis) {
    var pi = 0;
    for (var i = 0; i < fnDef.params.length; i++) {
      var p = fnDef.params[i];
      var val;
      if (p.mode === "named") {
        if (Object.prototype.hasOwnProperty.call(namedVals, p.name)) val = namedVals[p.name];
        else if (p.def) val = await evalExpr(p.def, fnScope);
        else if (p.required) throw dartErr("Missing required named parameter '" + p.name + "'");
        else val = null;
      } else {
        if (pi < posVals.length) val = posVals[pi++];
        else if (p.def) val = await evalExpr(p.def, fnScope);
        else val = null;
      }
      if (p.bindField && ownerThis && ownerThis.__dartInstance) {
        ownerThis.fields[p.name] = val;
      }
      fnScope.vars[p.name] = val;
    }

    if (fnDef.body.isStar) {
      var collected = [];
      var prevCtrl = streamCtrl;
      streamCtrl = collected;
      try { await evalStmts(fnDef.body.stmts || [], fnScope); }
      finally { streamCtrl = prevCtrl; }
      return { __dartStream: true, items: collected };
    }
    if (fnDef.body.expr) {
      return await evalExpr(fnDef.body.expr, fnScope);
    }
    var res = await evalStmts(fnDef.body.stmts || [], fnScope);
    if (res && res.__signal === "return") return res.value;
    return undefined;
  }

  function resolveClassHierarchy(cls) {
    if (cls.__resolved) return cls;
    cls.__resolved = true;
    cls.allMethods = Object.assign({}, cls.methods);
    cls.allGetters = Object.assign({}, cls.getters);
    cls.allSetters = Object.assign({}, cls.setters);
    cls.allFields = cls.fields.slice();
    if (cls.mixins) {
      cls.mixins.forEach(function (mn) {
        var mc = classes[mn];
        if (mc) {
          resolveClassHierarchy(mc);
          Object.assign(cls.allMethods, mc.allMethods);
          Object.assign(cls.allGetters, mc.allGetters);
          Object.assign(cls.allSetters, mc.allSetters);
        }
      });
    }
    if (cls.superName && classes[cls.superName]) {
      var sup = classes[cls.superName];
      if (sup.__hostClass) {
        cls.__hostSuper = sup;
      } else {
        resolveClassHierarchy(sup);
        cls.allMethods = Object.assign({}, sup.allMethods, cls.allMethods);
        cls.allGetters = Object.assign({}, sup.allGetters, cls.allGetters);
        cls.allSetters = Object.assign({}, sup.allSetters, cls.allSetters);
        cls.allFields = sup.allFields.concat(cls.allFields);
      }
    }
    return cls;
  }

  async function instantiateClass(cls, ctorName, posVals, namedVals) {
    if (cls.__hostClass) return cls.construct(ctorName, posVals, namedVals);
    resolveClassHierarchy(cls);
    var ctor = cls.ctors[ctorName || ""];
    if (ctor && ctor.isFactory) {
      var fScope = newScope(cls.scope);
      return await bindAndRun(ctor, posVals, namedVals, fScope, undefined);
    }
    var inst = { __dartInstance: true, __class: cls, fields: {}, hostProps: {} };
    // Initialize fields
    for (var fi = 0; fi < cls.allFields.length; fi++) {
      var vd = cls.allFields[fi];
      for (var ii = 0; ii < vd.items.length; ii++) {
        var it = vd.items[ii];
        inst.fields[it.name] = it.init ? await evalExpr(it.init, cls.scope) : null;
      }
    }
    if (ctor) {
      var cScope = newScope(cls.scope);
      cScope.vars["this"] = inst;
      // bind params first
      var pi = 0;
      for (var pIdx = 0; pIdx < ctor.params.length; pIdx++) {
        var p = ctor.params[pIdx];
        var pv;
        if (p.mode === "named") {
          pv = Object.prototype.hasOwnProperty.call(namedVals, p.name) ? namedVals[p.name] : (p.def ? await evalExpr(p.def, cScope) : null);
          if (p.required && !Object.prototype.hasOwnProperty.call(namedVals, p.name) && pv === null) throw dartErr("Missing required parameter '" + p.name + "' in " + cls.name);
        } else {
          pv = pi < posVals.length ? posVals[pi++] : (p.def ? await evalExpr(p.def, cScope) : null);
        }
        if (p.bindField) inst.fields[p.name] = pv;
        if (p.bindSuper) inst.hostProps[p.name] = pv;
        cScope.vars[p.name] = pv;
      }
      for (var ini = 0; ini < ctor.inits.length; ini++) {
        inst.fields[ctor.inits[ini].field] = await evalExpr(ctor.inits[ini].expr, cScope);
      }
      if (ctor.body && (ctor.body.stmts || ctor.body.expr)) {
        await evalStmts(ctor.body.stmts || [], cScope);
      }
    }
    // Prepare sync helper if user defined toString()
    if (cls.allMethods.toString) {
      inst.__syncToString = function () { return cls.name; };
    }
    return inst;
  }

  async function callMember(obj, name, posVals, namedVals) {
    if (obj && obj.__dartClass) {
      if (name in obj.statics) {
        var st = obj.statics[name];
        if (typeof st === "function") return await st({ __dartCallArgs: true, pos: posVals, named: namedVals });
        return st;
      }
      return await instantiateClass(obj, name, posVals, namedVals);
    }
    if (obj && obj.__dartHostStatic) {
      return await obj[name]({ __dartCallArgs: true, pos: posVals, named: namedVals });
    }
    if (obj && obj.__dartInstance) {
      var m = obj.__class.allMethods[name];
      if (m) {
        var fnScope = newScope(obj.__class.scope);
        fnScope.vars["this"] = obj;
        if (obj.__class.superName && classes[obj.__class.superName]) fnScope.vars["super"] = { __dartSuper: true, inst: obj, cls: classes[obj.__class.superName] };
        return await bindAndRun(m, posVals, namedVals, fnScope, obj);
      }
      if (obj.fields[name] && typeof obj.fields[name] === "function") {
        return await obj.fields[name].apply(null, posVals);
      }
      if (obj.__class.__hostSuper && typeof obj.__class.__hostSuper.invoke === "function") {
        return await obj.__class.__hostSuper.invoke(obj, name, posVals, namedVals);
      }
      if (typeof obj.hostInvoke === "function") return await obj.hostInvoke(name, posVals, namedVals);
      throw dartErr("NoSuchMethodError: Class '" + obj.__class.name + "' has no method '" + name + "'");
    }
    if (obj && obj.__dartSuper) {
      var sm = obj.cls.allMethods && obj.cls.allMethods[name];
      if (sm) {
        var sScope = newScope(obj.cls.scope);
        sScope.vars["this"] = obj.inst;
        return await bindAndRun(sm, posVals, namedVals, sScope, obj.inst);
      }
    }
    if (typeof obj === "string") {
      if (name === "toUpperCase") return obj.toUpperCase();
      if (name === "toLowerCase") return obj.toLowerCase();
      if (name === "trim") return obj.trim();
      if (name === "contains") return obj.indexOf(String(posVals[0])) !== -1;
      if (name === "startsWith") return obj.indexOf(String(posVals[0])) === 0;
      if (name === "endsWith") { var suf = String(posVals[0]); return obj.slice(-suf.length) === suf; }
      if (name === "split") return obj.split(String(posVals[0]));
      if (name === "replaceAll") return obj.split(String(posVals[0])).join(String(posVals[1]));
      if (name === "substring") return posVals.length > 1 ? obj.slice(posVals[0], posVals[1]) : obj.slice(posVals[0]);
      if (name === "padLeft") return obj.padStart(posVals[0], posVals[1] || " ");
      if (name === "padRight") return obj.padEnd(posVals[0], posVals[1] || " ");
      if (name === "indexOf") return obj.indexOf(posVals[0], posVals[1] || 0);
    }
    if (typeof obj === "number") {
      if (name === "toStringAsFixed") return obj.toFixed(posVals[0]);
      if (name === "toInt") return Math.trunc(obj);
      if (name === "toDouble") return obj;
      if (name === "round") return Math.round(obj);
      if (name === "floor") return Math.floor(obj);
      if (name === "ceil") return Math.ceil(obj);
      if (name === "abs") return Math.abs(obj);
      if (name === "clamp") return Math.min(Math.max(obj, posVals[0]), posVals[1]);
    }
    if (Array.isArray(obj)) {
      if (name === "add") { obj.push(posVals[0]); return; }
      if (name === "addAll") { Array.prototype.push.apply(obj, Array.from(posVals[0])); return; }
      if (name === "remove") { var ri = obj.indexOf(posVals[0]); if (ri !== -1) { obj.splice(ri, 1); return true; } return false; }
      if (name === "removeAt") return obj.splice(posVals[0], 1)[0];
      if (name === "removeWhere") {
        var rw = posVals[0];
        for (var k = obj.length - 1; k >= 0; k--) if (await rw(obj[k])) obj.splice(k, 1);
        return;
      }
      if (name === "clear") { obj.length = 0; return; }
      if (name === "contains") return obj.indexOf(posVals[0]) !== -1;
      if (name === "indexOf") return obj.indexOf(posVals[0]);
      if (name === "join") return obj.map(function (x) { return fmtVal(x); }).join(posVals[0] !== undefined ? posVals[0] : "");
      if (name === "sort") {
        var cmp = posVals[0];
        if (cmp) {
          var pairs = [];
          for (var i = 0; i < obj.length; i++) pairs.push(obj[i]);
          // Async comparator fallback via insertion sort
          for (var a = 1; a < obj.length; a++) {
            var cur = obj[a], b = a - 1;
            while (b >= 0 && (await cmp(obj[b], cur)) > 0) { obj[b + 1] = obj[b]; b--; }
            obj[b + 1] = cur;
          }
        } else obj.sort(function (x, y) { return x < y ? -1 : x > y ? 1 : 0; });
        return;
      }
      if (name === "map") {
        var mRes = [];
        for (var mi = 0; mi < obj.length; mi++) mRes.push(await posVals[0](obj[mi]));
        return mRes;
      }
      if (name === "where") {
        var wRes = [];
        for (var wi = 0; wi < obj.length; wi++) if (await posVals[0](obj[wi])) wRes.push(obj[wi]);
        return wRes;
      }
      if (name === "forEach") {
        for (var fei = 0; fei < obj.length; fei++) await posVals[0](obj[fei]);
        return;
      }
      if (name === "any") {
        for (var ai = 0; ai < obj.length; ai++) if (await posVals[0](obj[ai])) return true;
        return false;
      }
      if (name === "every") {
        for (var ei = 0; ei < obj.length; ei++) if (!(await posVals[0](obj[ei]))) return false;
        return true;
      }
      if (name === "fold") {
        var acc = posVals[0];
        for (var fli = 0; fli < obj.length; fli++) acc = await posVals[1](acc, obj[fli]);
        return acc;
      }
      if (name === "reduce") {
        var acc2 = obj[0];
        for (var rdi = 1; rdi < obj.length; rdi++) acc2 = await posVals[0](acc2, obj[rdi]);
        return acc2;
      }
      if (name === "firstWhere") {
        for (var fwi = 0; fwi < obj.length; fwi++) if (await posVals[0](obj[fwi])) return obj[fwi];
        if (namedVals.orElse) return await namedVals.orElse();
        throw dartErr("StateError: No element");
      }
      if (name === "take") return obj.slice(0, posVals[0]);
      if (name === "skip") return obj.slice(posVals[0]);
      if (name === "toList") return obj.slice();
      if (name === "toSet") return makeSet(obj);
      if (name === "sublist") return obj.slice(posVals[0], posVals[1]);
    }
    if (obj && obj.__dartSet) {
      if (name === "add") return obj.items.add(posVals[0]), true;
      if (name === "remove") return obj.items.delete(posVals[0]);
      if (name === "contains") return obj.items.has(posVals[0]);
      if (name === "toList") return Array.from(obj.items);
      if (name === "union") { var u = new Set(obj.items); Array.from(posVals[0].items || posVals[0]).forEach(function (x) { u.add(x); }); return makeSet(u); }
      if (name === "intersection") { var os = posVals[0].items || new Set(posVals[0]); return makeSet(Array.from(obj.items).filter(function (x) { return os.has(x); })); }
    }
    if (obj && obj.__dartMap) {
      if (name === "containsKey") return obj.entries.has(posVals[0]);
      if (name === "containsValue") { var found = false; obj.entries.forEach(function (v) { if (v === posVals[0]) found = true; }); return found; }
      if (name === "remove") { var rv = obj.entries.get(posVals[0]); obj.entries.delete(posVals[0]); return rv !== undefined ? rv : null; }
      if (name === "putIfAbsent") { if (!obj.entries.has(posVals[0])) obj.entries.set(posVals[0], await posVals[1]()); return obj.entries.get(posVals[0]); }
      if (name === "forEach") {
        var ks = Array.from(obj.entries.keys());
        for (var ki = 0; ki < ks.length; ki++) await posVals[0](ks[ki], obj.entries.get(ks[ki]));
        return;
      }
    }
    if (name === "toString") return fmtVal(obj);

    // Check Dart extensions!
    for (var exi = 0; exi < extensions.length; exi++) {
      var ex = extensions[exi];
      var matchType = (ex.onType === "String" && typeof obj === "string") ||
        (ex.onType === "int" && typeof obj === "number") ||
        (ex.onType === "double" && typeof obj === "number") ||
        (ex.onType === "List" && Array.isArray(obj)) ||
        (obj && obj.__dartInstance && obj.__class.name === ex.onType);
      if (matchType && ex.methods[name]) {
        var es = newScope(ex.scope);
        es.vars["this"] = obj;
        return await bindAndRun(ex.methods[name], posVals, namedVals, es, obj);
      }
    }

    if (obj && typeof obj[name] === "function") return await obj[name].apply(obj, posVals);
    throw dartErr("NoSuchMethodError: method '" + name + "' not found on " + fmtVal(obj));
  }

  async function readMember(obj, name) {
    if (obj && obj.__dartEnumType) {
      if (name === "values") return obj.valuesList;
      if (name in obj.values) return obj.values[name];
    }
    if (obj && obj.__dartClass) {
      if (name in obj.statics) return obj.statics[name];
    }
    if (obj && obj.__dartEnum) {
      if (name === "name") return obj.name;
      if (name === "index") return obj.index;
      if (obj.fields && name in obj.fields) return obj.fields[name];
    }
    if (obj && obj.__dartInstance) {
      if (obj.__class.allGetters[name]) {
        var gs = newScope(obj.__class.scope);
        gs.vars["this"] = obj;
        return await bindAndRun(obj.__class.allGetters[name], [], {}, gs, obj);
      }
      if (Object.prototype.hasOwnProperty.call(obj.fields, name)) return obj.fields[name];
      if (obj.__class.allMethods[name]) return makeCallable(obj.__class.allMethods[name], obj.__class.scope, obj);
    }
    if (obj && obj.__dartRecord) {
      var pm = /^\$(\d+)$/.exec(name);
      if (pm) return obj.pos[Number(pm[1]) - 1];
      if (Object.prototype.hasOwnProperty.call(obj.named, name)) return obj.named[name];
    }
    if (typeof obj === "string") {
      if (name === "length") return obj.length;
      if (name === "isEmpty") return obj.length === 0;
      if (name === "isNotEmpty") return obj.length > 0;
    }
    if (typeof obj === "number") {
      if (name === "isEven") return obj % 2 === 0;
      if (name === "isOdd") return Math.abs(obj % 2) === 1;
      if (name === "isNegative") return obj < 0;
    }
    if (Array.isArray(obj)) {
      if (name === "length") return obj.length;
      if (name === "isEmpty") return obj.length === 0;
      if (name === "isNotEmpty") return obj.length > 0;
      if (name === "first") return obj[0];
      if (name === "last") return obj[obj.length - 1];
      if (name === "reversed") return obj.slice().reverse();
    }
    if (obj && obj.__dartSet) {
      if (name === "length") return obj.items.size;
      if (name === "isEmpty") return obj.items.size === 0;
      if (name === "isNotEmpty") return obj.items.size > 0;
    }
    if (obj && obj.__dartMap) {
      if (name === "length") return obj.entries.size;
      if (name === "isEmpty") return obj.entries.size === 0;
      if (name === "isNotEmpty") return obj.entries.size > 0;
      if (name === "keys") return Array.from(obj.entries.keys());
      if (name === "values") return Array.from(obj.entries.values());
    }
    // Extensions getter check
    for (var exi = 0; exi < extensions.length; exi++) {
      var ex = extensions[exi];
      var matchType = (ex.onType === "String" && typeof obj === "string") || (ex.onType === "int" && typeof obj === "number") || (ex.onType === "List" && Array.isArray(obj));
      if (matchType && ex.getters[name]) {
        var es = newScope(ex.scope); es.vars["this"] = obj;
        return await bindAndRun(ex.getters[name], [], {}, es, obj);
      }
    }
    if (obj && typeof obj === "object" && name in obj) return obj[name];
    return undefined;
  }

  async function evalExpr(node, scope) {
    if (!node) return null;
    if (++steps > MAX_STEPS) throw dartErr("Maximum execution steps exceeded");
    if (node.type === "lit") return node.value;
    if (node.type === "this") return getVar(scope, "this");
    if (node.type === "id") return getVar(scope, node.name);
    if (node.type === "istr") {
      var s = "";
      for (var i = 0; i < node.parts.length; i++) {
        var p = node.parts[i];
        if (p.type === "str") s += p.value;
        else {
          var ast = p.ast || parseSingleExpr(p.tokens);
          s += fmtVal(await evalExpr(ast, scope));
        }
      }
      return s;
    }
    if (node.type === "closure") {
      return makeCallable({ params: node.params, body: node.body }, scope);
    }
    if (node.type === "await") {
      return await evalExpr(node.expr, scope);
    }
    if (node.type === "nonNull") {
      var nn = await evalExpr(node.expr, scope);
      if (nn === null || nn === undefined) throw dartErr("Null check operator used on a null value");
      return nn;
    }
    if (node.type === "unary") {
      if (node.op === "++" || node.op === "--") {
        var curU = await evalExpr(node.expr, scope);
        var nextU = node.op === "++" ? curU + 1 : curU - 1;
        await assignTarget(node.expr, nextU, scope);
        return nextU;
      }
      var uv = await evalExpr(node.expr, scope);
      return node.op === "!" ? !uv : -uv;
    }
    if (node.type === "postInc") {
      var curP = await evalExpr(node.expr, scope);
      var nextP = node.op === "++" ? curP + 1 : curP - 1;
      await assignTarget(node.expr, nextP, scope);
      return curP;
    }
    if (node.type === "isType") {
      var iv = await evalExpr(node.expr, scope);
      var ok = node.typeName === "String" ? typeof iv === "string"
        : node.typeName === "int" ? Number.isInteger(iv)
        : node.typeName === "double" || node.typeName === "num" ? typeof iv === "number"
        : node.typeName === "bool" ? typeof iv === "boolean"
        : node.typeName === "List" ? Array.isArray(iv)
        : node.typeName === "Map" ? !!(iv && iv.__dartMap)
        : !!(iv && iv.__dartInstance && (iv.__class.name === node.typeName || iv.__class.superName === node.typeName || (iv.__class.ifaces && iv.__class.ifaces.indexOf(node.typeName) !== -1)));
      return node.neg ? !ok : ok;
    }
    if (node.type === "bin") {
      if (node.op === "??") { var lq = await evalExpr(node.left, scope); return (lq !== null && lq !== undefined) ? lq : await evalExpr(node.right, scope); }
      if (node.op === "&&") return (await evalExpr(node.left, scope)) && (await evalExpr(node.right, scope));
      if (node.op === "||") return (await evalExpr(node.left, scope)) || (await evalExpr(node.right, scope));
      var l = await evalExpr(node.left, scope);
      var r = await evalExpr(node.right, scope);
      if (node.op === "+") return l + r;
      if (node.op === "-") return l - r;
      if (node.op === "*") return typeof l === "string" ? l.repeat(r) : l * r;
      if (node.op === "/") return l / r;
      if (node.op === "~/") return Math.trunc(l / r);
      if (node.op === "%") return l % r;
      if (node.op === "==") return l === r;
      if (node.op === "!=") return l !== r;
      if (node.op === "<") return l < r;
      if (node.op === "<=") return l <= r;
      if (node.op === ">") return l > r;
      if (node.op === ">=") return l >= r;
    }
    if (node.type === "cond") {
      return (await evalExpr(node.cond, scope)) ? await evalExpr(node.t, scope) : await evalExpr(node.f, scope);
    }
    if (node.type === "assign") {
      if (node.op === "??=") {
        var curQ = await evalExpr(node.left, scope);
        if (curQ !== null && curQ !== undefined) return curQ;
        var rhsQ = await evalExpr(node.right, scope);
        return await assignTarget(node.left, rhsQ, scope);
      }
      var rhs = await evalExpr(node.right, scope);
      if (node.op === "=") return await assignTarget(node.left, rhs, scope);
      var curA = await evalExpr(node.left, scope);
      var nv = node.op === "+=" ? curA + rhs : node.op === "-=" ? curA - rhs : node.op === "*=" ? curA * rhs : node.op === "/=" ? curA / rhs : node.op === "~/=" ? Math.trunc(curA / rhs) : curA % rhs;
      return await assignTarget(node.left, nv, scope);
    }
    if (node.type === "listLit") {
      var list = [];
      await evalCollection(node.els, scope, function (item) { list.push(item); });
      return list;
    }
    if (node.type === "mapOrSet") {
      var hasMapEntry = node.els.some(function (e) { return e.kind === "mapEntry"; });
      if (hasMapEntry || !node.els.length) {
        var mp = makeMap();
        await evalCollection(node.els, scope, function (val, key) { mp.entries.set(key, val); });
        return mp;
      }
      var st = makeSet();
      await evalCollection(node.els, scope, function (item) { st.items.add(item); });
      return st;
    }
    if (node.type === "record") {
      var posR = [], namedR = {};
      for (var ri = 0; ri < node.fields.length; ri++) {
        var rf = node.fields[ri];
        var rv = await evalExpr(rf.expr, scope);
        if (rf.name) namedR[rf.name] = rv;
        else posR.push(rv);
      }
      return { __dartRecord: true, pos: posR, named: namedR };
    }
    if (node.type === "switchExpr") {
      var sv = await evalExpr(node.target, scope);
      for (var si = 0; si < node.arms.length; si++) {
        var arm = node.arms[si];
        if (arm.pat.wildcard || (await evalExpr(arm.pat.expr, scope)) === sv) return await evalExpr(arm.expr, scope);
      }
      throw dartErr("Match error in switch expression");
    }
    if (node.type === "cascade") {
      var target = await evalExpr(node.base, scope);
      for (var ci = 0; ci < node.steps.length; ci++) {
        var stp = node.steps[ci];
        if (stp.kind === "call") {
          var argsC = await evalCallArgs(stp.args, scope);
          await callMember(target, stp.name, argsC.pos, argsC.named);
        } else if (stp.kind === "set") {
          var v = await evalExpr(stp.expr, scope);
          if (target && target.__dartInstance) target.fields[stp.name] = v;
        } else {
          await readMember(target, stp.name);
        }
      }
      return target;
    }
    if (node.type === "member") {
      var mo = await evalExpr(node.obj, scope);
      if (node.optional && (mo === null || mo === undefined)) return null;
      return await readMember(mo, node.name);
    }
    if (node.type === "index") {
      var io = await evalExpr(node.obj, scope);
      if (node.optional && (io === null || io === undefined)) return null;
      var ix = await evalExpr(node.idx, scope);
      if (io && io.__dartMap) return io.entries.has(ix) ? io.entries.get(ix) : null;
      return io[ix];
    }
    if (node.type === "call") {
      var callee = await evalExpr(node.callee, scope);
      var ca = await evalCallArgs(node.args, scope);
      if (callee && callee.__dartClass) return await instantiateClass(callee, "", ca.pos, ca.named);
      if (typeof callee === "function") {
        if (callee.__dartFn) return await callee({ __dartCallArgs: true, pos: ca.pos, named: ca.named });
        if (callee.__hostNamed) return await callee(ca.pos, ca.named);
        return await callee.apply(null, ca.pos);
      }
      throw dartErr("Not a callable expression");
    }
    if (node.type === "methodCall") {
      var mObj = await evalExpr(node.obj, scope);
      if (node.optional && (mObj === null || mObj === undefined)) return null;
      var ma = await evalCallArgs(node.args, scope);
      return await callMember(mObj, node.name, ma.pos, ma.named);
    }
    return null;
  }

  async function evalCallArgs(args, scope) {
    var pos = [], named = {};
    for (var i = 0; i < args.length; i++) {
      var v = await evalExpr(args[i].expr, scope);
      if (args[i].name) named[args[i].name] = v;
      else pos.push(v);
    }
    return { pos: pos, named: named };
  }

  async function evalCollection(els, scope, emit) {
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.kind === "item") { emit(await evalExpr(el.expr, scope)); }
      else if (el.kind === "mapEntry") { emit(await evalExpr(el.val, scope), await evalExpr(el.key, scope)); }
      else if (el.kind === "spread") {
        var sv = await evalExpr(el.expr, scope);
        if (sv === null || sv === undefined) { if (!el.opt) throw dartErr("Null spread"); continue; }
        if (sv.__dartMap) sv.entries.forEach(function (v, k) { emit(v, k); });
        else Array.from(sv.__dartSet ? sv.items : sv).forEach(function (x) { emit(x); });
      } else if (el.kind === "if") {
        if (await evalExpr(el.cond, scope)) await evalCollection([el.t], scope, emit);
        else if (el.e) await evalCollection([el.e], scope, emit);
      } else if (el.kind === "forIn") {
        var itVal = await evalExpr(el.iter, scope);
        var items = Array.from(itVal.__dartSet ? itVal.items : itVal);
        var ls = newScope(scope);
        for (var k = 0; k < items.length; k++) { ls.vars[el.varName] = items[k]; await evalCollection([el.el], ls, emit); }
      }
    }
  }

  async function assignTarget(target, val, scope) {
    if (target.type === "id") { setVar(scope, target.name, val); return val; }
    if (target.type === "member") {
      var o = await evalExpr(target.obj, scope);
      if (o && o.__dartInstance) {
        if (o.__class.allSetters[target.name]) {
          var ss = newScope(o.__class.scope); ss.vars["this"] = o;
          await bindAndRun(o.__class.allSetters[target.name], [val], {}, ss, o);
          return val;
        }
        o.fields[target.name] = val;
        return val;
      }
    }
    if (target.type === "index") {
      var io = await evalExpr(target.obj, scope);
      var ix = await evalExpr(target.idx, scope);
      if (io && io.__dartMap) io.entries.set(ix, val);
      else io[ix] = val;
      return val;
    }
    return val;
  }

  async function evalStmts(stmts, scope) {
    for (var i = 0; i < stmts.length; i++) {
      var r = await evalStmt(stmts[i], scope);
      if (r && r.__signal) return r;
    }
    return null;
  }

  async function evalStmt(st, scope) {
    if (!st) return null;
    if (++steps > MAX_STEPS) throw dartErr("Maximum execution steps exceeded");
    if (st.type === "block") return await evalStmts(st.stmts, newScope(scope));
    if (st.type === "func") { scope.vars[st.name] = makeCallable(st, scope); return null; }
    if (st.type === "varDecl") {
      for (var i = 0; i < st.items.length; i++) {
        var it = st.items[i];
        scope.vars[it.name] = it.init ? await evalExpr(it.init, scope) : null;
      }
      return null;
    }
    if (st.type === "exprStmt") { await evalExpr(st.expr, scope); return null; }
    if (st.type === "return") return { __signal: "return", value: st.expr ? await evalExpr(st.expr, scope) : undefined };
    if (st.type === "break") return { __signal: "break" };
    if (st.type === "continue") return { __signal: "continue" };
    if (st.type === "yield") {
      var yv = await evalExpr(st.expr, scope);
      if (streamCtrl) streamCtrl.push(yv);
      return null;
    }
    if (st.type === "throw") { throw await evalExpr(st.expr, scope); }
    if (st.type === "assert") { if (!(await evalExpr(st.cond, scope))) throw dartErr("AssertionError"); return null; }
    if (st.type === "if") {
      var cv = await evalExpr(st.cond, scope);
      var ok = false;
      var bodyScope = newScope(scope);
      if (st.casePattern) {
        if (st.casePattern.kind === "bind") { bodyScope.vars[st.casePattern.name] = cv; ok = cv !== null && cv !== undefined; }
        else if (st.casePattern.kind === "value") ok = cv === (await evalExpr(st.casePattern.expr, scope));
        else ok = true;
      } else ok = !!cv;
      if (ok) return await evalStmt(st.thenS, bodyScope);
      if (st.elseS) return await evalStmt(st.elseS, newScope(scope));
      return null;
    }
    if (st.type === "for") {
      var fScope = newScope(scope);
      if (st.init) await evalStmt(st.init, fScope);
      while (!st.cond || (await evalExpr(st.cond, fScope))) {
        var r = await evalStmt(st.body, newScope(fScope));
        if (r && r.__signal === "return") return r;
        if (r && r.__signal === "break") break;
        for (var u = 0; u < st.upd.length; u++) await evalExpr(st.upd[u], fScope);
      }
      return null;
    }
    if (st.type === "forIn") {
      var itVal = await evalExpr(st.iter, scope);
      var items = Array.from(itVal && itVal.__dartStream ? itVal.items : itVal && itVal.__dartSet ? itVal.items : itVal);
      for (var k = 0; k < items.length; k++) {
        var ls = newScope(scope);
        ls.vars[st.varName] = items[k];
        var r2 = await evalStmt(st.body, ls);
        if (r2 && r2.__signal === "return") return r2;
        if (r2 && r2.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "while") {
      while (await evalExpr(st.cond, scope)) {
        var r3 = await evalStmt(st.body, newScope(scope));
        if (r3 && r3.__signal === "return") return r3;
        if (r3 && r3.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "dowhile") {
      do {
        var r4 = await evalStmt(st.body, newScope(scope));
        if (r4 && r4.__signal === "return") return r4;
        if (r4 && r4.__signal === "break") break;
      } while (await evalExpr(st.cond, scope));
      return null;
    }
    if (st.type === "switch") {
      var tv = await evalExpr(st.target, scope);
      var defArm = null;
      for (var si = 0; si < st.cases.length; si++) {
        var c = st.cases[si];
        if (c.isDefault) { defArm = c; continue; }
        var pv = await evalExpr(c.pat, scope);
        if (pv === tv) {
          var sr = await evalStmts(c.stmts, newScope(scope));
          if (sr && sr.__signal === "return") return sr;
          return null;
        }
      }
      if (defArm) {
        var dr = await evalStmts(defArm.stmts, newScope(scope));
        if (dr && dr.__signal === "return") return dr;
      }
      return null;
    }
    if (st.type === "try") {
      var finErr = null;
      try {
        var tr = await evalStmts(st.tryB, newScope(scope));
        if (tr && tr.__signal) return tr;
      } catch (err) {
        var handled = false;
        for (var ci = 0; ci < st.catches.length; ci++) {
          var ct = st.catches[ci];
          if (!ct.onType || (err && err.message && err.message.indexOf(ct.onType) !== -1) || ct.onType === "Exception" || ct.onType === "Object") {
            var cs = newScope(scope);
            if (ct.errVar) cs.vars[ct.errVar] = err && err.message ? err.message : String(err);
            if (ct.stackVar) cs.vars[ct.stackVar] = "StackTrace";
            var cr = await evalStmts(ct.block, cs);
            handled = true;
            if (cr && cr.__signal) return cr;
            break;
          }
        }
        if (!handled) finErr = err;
      } finally {
        if (st.finallyB) await evalStmts(st.finallyB, newScope(scope));
      }
      if (finErr) throw finErr;
      return null;
    }
    return null;
  }

  async function loadModuleFiles() {
    var rootScope = newScope(null);
    var fileMap = {};
    inputFiles.forEach(function (f) { fileMap[f.name] = f.content; });

    // Load all .dart files (non-entry library files first, then main entry file)
    var ordered = inputFiles.filter(function (f) { return /\.dart$/.test(f.name) && f.name !== "main.dart" && f.name !== "lib/main.dart"; });
    var entry = inputFiles.find(function (f) { return f.name === "lib/main.dart" || f.name === "main.dart"; }) || { name: "main.dart", content: source || "" };
    ordered.push(entry);

    for (var fi = 0; fi < ordered.length; fi++) {
      var decls = parseProgram(ordered[fi].content);
      for (var di = 0; di < decls.length; di++) {
        var d = decls[di];
        if (d.type === "import") continue;
        if (d.type === "class") {
          var methodsMap = {}, gettersMap = {}, settersMap = {}, ctorsMap = {}, staticsMap = {};
          var nonStaticFields = [];
          d.members.ctors.forEach(function (c) { ctorsMap[c.name] = c; });
          d.members.methods.forEach(function (m) {
            if (m.isStatic) {
              staticsMap[m.name] = makeCallable(m, rootScope);
            } else if (m.kind === "get") gettersMap[m.name] = m;
            else if (m.kind === "set") settersMap[m.name] = m;
            else methodsMap[m.name] = m;
          });
          for (var ffi = 0; ffi < d.members.fields.length; ffi++) {
            var fv = d.members.fields[ffi];
            if (fv.isStatic) {
              for (var sfi = 0; sfi < fv.items.length; sfi++) {
                staticsMap[fv.items[sfi].name] = fv.items[sfi].init ? await evalExpr(fv.items[sfi].init, rootScope) : null;
              }
            } else nonStaticFields.push(fv);
          }
          classes[d.name] = {
            __dartClass: true, name: d.name, superName: d.superName, mixins: d.mixins, ifaces: d.ifaces,
            fields: nonStaticFields, methods: methodsMap, getters: gettersMap, setters: settersMap, ctors: ctorsMap, statics: staticsMap, scope: rootScope
          };
        } else if (d.type === "enum") {
          var eVals = {}, eList = [];
          var ctorE = d.members.ctors[0] || null;
          for (var ei = 0; ei < d.entries.length; ei++) {
            var ent = d.entries[ei];
            var eFields = {};
            if (ctorE && ent.args.length) {
              for (var ep = 0; ep < ctorE.params.length; ep++) {
                eFields[ctorE.params[ep].name] = ent.args[ep] ? await evalExpr(ent.args[ep].expr, rootScope) : null;
              }
            }
            var eObj = { __dartEnum: true, enumName: d.name, name: ent.name, index: ei, fields: eFields };
            eVals[ent.name] = eObj;
            eList.push(eObj);
          }
          enums[d.name] = { __dartEnumType: true, name: d.name, values: eVals, valuesList: eList };
        } else if (d.type === "extension") {
          var exM = {}, exG = {};
          d.members.methods.forEach(function (m) { if (m.kind === "get") exG[m.name] = m; else exM[m.name] = m; });
          extensions.push({ name: d.name, onType: d.onType, methods: exM, getters: exG, scope: rootScope });
        } else if (d.type === "func") {
          rootScope.vars[d.name] = makeCallable(d, rootScope);
        } else if (d.type === "varDecl") {
          for (var vi = 0; vi < d.items.length; vi++) {
            var it = d.items[vi];
            rootScope.vars[it.name] = it.init ? await evalExpr(it.init, rootScope) : null;
          }
        }
      }
    }
    return rootScope;
  }

  return {
    registerClass: function (name, def) { classes[name] = def; },
    registerGlobal: function (name, val) { globalScope[name] = val; },
    fmtVal: fmtVal,
    callMember: callMember,
    run: async function () {
      var scope = await loadModuleFiles();
      if (typeof scope.vars.main === "function") await scope.vars.main();
      return scope;
    },
  };
}
`;

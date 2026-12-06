/**
 * Shared Swift 5/6 lexer, parser, and interpreter.
 * Used by both Swift console lessons (swiftHarness.ts) and SwiftUI lessons (swiftuiHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside SWIFT_ENGINE_SOURCE.
 */
export const SWIFT_ENGINE_SOURCE = String.raw`
function __cq_swift_engine(inputFiles, source, hostEnv) {
  hostEnv = hostEnv || {};
  var onPrint = hostEnv.onPrint || function () {};
  var externalBuiltins = hostEnv.builtins || {};
  var onStateMutated = hostEnv.onStateMutated || function () {};

  function swiftErr(msg) { return new Error(msg); }

  function fmtVal(v) {
    if (v === null || v === undefined) return "nil";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "number" || typeof v === "string") return String(v);
    if (v && v.__swiftTuple) {
      return "(" + v.items.map(function (it) { return (it.label ? it.label + ": " : "") + fmtVal(it.value); }).join(", ") + ")";
    }
    if (v && v.__swiftSet) {
      return "[" + Array.from(v.items).map(fmtVal).join(", ") + "]";
    }
    if (v && v.__swiftDict) {
      var dp = [];
      v.entries.forEach(function (val, k) { dp.push(JSON.stringify(String(k)) + ": " + fmtVal(val)); });
      return "[" + (dp.length ? dp.join(", ") : ":") + "]";
    }
    if (Array.isArray(v)) return "[" + v.map(fmtVal).join(", ") + "]";
    if (v && v.__swiftEnumCase) {
      if (v.associated && v.associated.length) return v.caseName + "(" + v.associated.map(fmtVal).join(", ") + ")";
      return v.caseName;
    }
    if (v && v.__swiftInstance) {
      var fp = [];
      Object.keys(v.fields).forEach(function (k) { fp.push(k + ": " + fmtVal(v.fields[k])); });
      return v.__type.name + "(" + fp.join(", ") + ")";
    }
    if (v && v.__swiftRange) return v.start + (v.inclusive ? "..." : "..<") + v.end;
    return String(v);
  }

  function makeDict(pairs) {
    var m = new Map();
    if (pairs) pairs.forEach(function (kv) { m.set(kv[0], kv[1]); });
    return { __swiftDict: true, entries: m };
  }
  function makeSet(arr) { return { __swiftSet: true, items: new Set(arr || []) }; }

  var KEYWORDS = {
    "import":1,"let":1,"var":1,"func":1,"return":1,"if":1,"else":1,"guard":1,"switch":1,
    "case":1,"default":1,"for":1,"in":1,"while":1,"repeat":1,"break":1,"continue":1,
    "struct":1,"class":1,"enum":1,"protocol":1,"extension":1,"init":1,"mutating":1,
    "static":1,"override":1,"private":1,"public":1,"internal":1,"fileprivate":1,"open":1,
    "true":1,"false":1,"nil":1,"self":1,"Self":1,"super":1,"try":1,"catch":1,"throw":1,
    "throws":1,"rethrows":1,"do":1,"defer":1,"as":1,"is":1,"async":1,"await":1,"where":1,"typealias":1,"inout":1
  };

  // ---- Lexer (supports multiline """, \(expr) interpolation, closed/half-open ranges) ----
  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length, line = 1;

    function scanString(triple) {
      var parts = [], cur = "";
      while (i < len) {
        if (triple) {
          if (src.slice(i, i + 3) === '"""') { i += 3; parts.push({ type: "str", value: cur }); return parts; }
        } else {
          if (src.charAt(i) === '"') { i++; parts.push({ type: "str", value: cur }); return parts; }
          if (src.charAt(i) === "\n") throw swiftErr("Unterminated string on line " + line);
        }
        var c = src.charAt(i);
        if (c === "\n") line++;
        if (c === "\\" && i + 1 < len) {
          var nx = src.charAt(i + 1);
          if (nx === "(") {
            parts.push({ type: "str", value: cur }); cur = "";
            i += 2;
            var d = 1, exprSrc = "";
            while (i < len && d > 0) {
              var ec = src.charAt(i++);
              if (ec === "(") d++;
              else if (ec === ")") { d--; if (d === 0) break; }
              exprSrc += ec;
            }
            parts.push({ type: "expr", tokens: tokenize(exprSrc) });
            continue;
          }
          i += 2;
          cur += nx === "n" ? "\n" : nx === "t" ? "\t" : nx === "r" ? "\r" : nx;
          continue;
        }
        cur += c;
        i++;
      }
      throw swiftErr("Unterminated string literal");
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
        var am = /^@[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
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
      if (/[0-9]/.test(ch)) {
        var nm = /^\d[\d_]*(?:\.\d[\d_]*)?/.exec(src.slice(i));
        // Avoid consuming dot in 1...5 or 1..<5
        var numStr = nm[0];
        if (src.slice(i + numStr.length, i + numStr.length + 2) === "..") {
          // Wait: regex might have consumed '.' if decimal? No, \.\d requires digit after dot, so 1...5 won't match decimal!
        }
        tokens.push({ type: "NUM", value: Number(numStr.replace(/_/g, "")), line: line });
        i += numStr.length;
        continue;
      }
      var three = src.slice(i, i + 3);
      if (three === "..." || three === "..<") {
        tokens.push({ type: "SYM", value: three, line: line });
        i += 3; continue;
      }
      var two = src.slice(i, i + 2);
      if (["==", "!=", "<=", ">=", "&&", "||", "??", "?.", "->", "+=", "-=", "*=", "/=", "%=", "\\."].indexOf(two) !== -1) {
        tokens.push({ type: "SYM", value: two, line: line });
        i += 2; continue;
      }
      if ("{}()[];:,.+-*/%<>=!&|?".indexOf(ch) !== -1) {
        tokens.push({ type: "SYM", value: ch, line: line });
        i++; continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        var im = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i));
        var word = im[0];
        tokens.push({ type: KEYWORDS[word] ? "KW" : "ID", value: word, line: line });
        i += word.length;
        continue;
      }
      throw swiftErr("Unexpected character '" + ch + "' on line " + line);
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
        throw swiftErr("Expected " + (val || type) + (t ? " near '" + t.value + "' line " + t.line : " at end of file"));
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
        else if (t.type === "ID" || t.value === "," || t.value === "?" || t.value === ":" || t.value === "[" || t.value === "]" || t.value === ".") {}
        else return -1;
      }
      return d === 0 ? idx : -1;
    }

    function skipTypeAnnotation() {
      if (isKw("some") || (peek() && peek().value === "some") || (peek() && peek().value === "any")) pos++;
      if (isSym("[")) { skipBalanced("[", "]"); }
      else if (isSym("(")) { skipBalanced("(", ")"); }
      else if (peek() && (peek().type === "ID" || peek().type === "KW")) {
        pos++;
        while (isSym(".") && peek(1)) { pos++; pos++; }
        if (isSym("<")) { var e = looksLikeGeneric(pos); if (e !== -1) pos = e; }
      }
      if (isSym("->")) { pos++; skipTypeAnnotation(); }
      if (isSym("?") || isSym("!")) pos++;
    }

    function parseParamList() {
      expect("SYM", "(");
      var params = [];
      while (pos < tokens.length && !isSym(")")) {
        var first = tokens[pos++].value;
        var extLabel = first, intName = first;
        if (peek() && (peek().type === "ID" || peek().value === "_")) {
          intName = tokens[pos++].value;
        }
        if (isSym(":")) { pos++; if (isKw("inout") || isAttr()) { if (isAttr()) pos++; if (isKw("inout")) pos++; } skipTypeAnnotation(); }
        var def = null;
        if (isSym("=")) { pos++; def = parseExpr(); }
        params.push({ label: extLabel === "_" ? null : extLabel, name: intName, def: def });
        if (isSym(",")) pos++;
      }
      expect("SYM", ")");
      return params;
    }

    function isAttr() { return peek() && peek().type === "ATTR"; }

    function collectLeadingAttrsAndMods() {
      var attrs = [], mods = {};
      while (pos < tokens.length) {
        if (isAttr()) {
          attrs.push(tokens[pos++].value);
          if (isSym("(")) skipBalanced("(", ")");
          continue;
        }
        var tk = peek();
        if (tk && tk.type === "KW" && ["public","private","internal","fileprivate","open","static","mutating","override","lazy"].indexOf(tk.value) !== -1) {
          mods[tk.value] = true;
          pos++;
          continue;
        }
        break;
      }
      return { attrs: attrs, mods: mods };
    }

    function parseTopLevel() {
      var stmts = [];
      while (pos < tokens.length) stmts.push(parseStmt());
      return stmts;
    }

    function parseBlock() {
      expect("SYM", "{");
      var stmts = [];
      while (pos < tokens.length && !isSym("}")) stmts.push(parseStmt());
      expect("SYM", "}");
      return stmts;
    }

    function parseStmt() {
      if (isKw("import")) { pos++; if (peek()) pos++; return { type: "noop" }; }
      if (isKw("typealias")) { while (pos < tokens.length && tokens[pos].line === tokens[pos - 1]?.line && !isSym("}")) pos++; return { type: "noop" }; }
      var meta = collectLeadingAttrsAndMods();
      if (isSym(";")) { pos++; return { type: "noop" }; }
      if (isKw("struct") || isKw("class")) return parseTypeDecl(isKw("class"), meta);
      if (isKw("enum")) return parseEnumDecl(meta);
      if (isKw("protocol")) return parseProtocolDecl();
      if (isKw("extension")) return parseExtensionDecl();
      if (isKw("func")) return parseFuncDecl(meta);
      if (isKw("init")) return parseInitDecl();
      if (isKw("let") || isKw("var")) return parseVarDecl(meta);
      if (isKw("if")) return parseIf();
      if (isKw("guard")) return parseGuard();
      if (isKw("switch")) return parseSwitch();
      if (isKw("for")) return parseFor();
      if (isKw("while")) return parseWhile();
      if (isKw("repeat")) return parseRepeat();
      if (isKw("do")) return parseDoCatch();
      if (isKw("defer")) { pos++; return { type: "defer", block: parseBlock() }; }
      if (isKw("return")) {
        var rLine = tokens[pos++].line;
        var hasExpr = peek() && !isSym("}") && peek().line === rLine;
        return { type: "return", expr: hasExpr ? parseExpr() : null };
      }
      if (isKw("throw")) { pos++; return { type: "throw", expr: parseExpr() }; }
      if (isKw("break")) { pos++; return { type: "break" }; }
      if (isKw("continue")) { pos++; return { type: "continue" }; }
      if (isKw("case") && isSym(":", 2)) { pos++; } // stray
      var ex = parseExpr();
      if (isSym(";")) pos++;
      return { type: "exprStmt", expr: ex };
    }

    function parseInheritanceList() {
      var sup = null;
      if (isSym(":")) {
        pos++;
        while (pos < tokens.length && !isSym("{")) {
          var tname = tokens[pos++].value;
          if (!sup) sup = tname;
          if (isSym("<")) { var e = looksLikeGeneric(pos); if (e !== -1) pos = e; }
          if (isSym(",")) pos++;
        }
      }
      return sup;
    }

    function parseTypeDecl(isClass, meta) {
      pos++; // struct/class
      var name = expect("ID").value;
      if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
      var firstSuper = parseInheritanceList();
      expect("SYM", "{");
      var members = parseTypeBody(name);
      expect("SYM", "}");
      return { type: "typeDecl", isClass: isClass, name: name, superName: firstSuper, members: members, attrs: meta.attrs };
    }

    function parseTypeBody(_name) {
      var props = [], methods = [], inits = [];
      while (pos < tokens.length && !isSym("}")) {
        var m = collectLeadingAttrsAndMods();
        if (isKw("func")) { methods.push(parseFuncDecl(m)); continue; }
        if (isKw("init")) { inits.push(parseInitDecl()); continue; }
        if (isKw("let") || isKw("var")) { props.push(parseVarDecl(m)); continue; }
        if (isKw("struct") || isKw("class") || isKw("enum")) { parseStmt(); continue; }
        pos++;
      }
      return { props: props, methods: methods, inits: inits };
    }

    function parseEnumDecl(meta) {
      pos++; // enum
      var name = expect("ID").value;
      var inherit = parseInheritanceList();
      expect("SYM", "{");
      var cases = [], methods = [], props = [];
      while (pos < tokens.length && !isSym("}")) {
        var m = collectLeadingAttrsAndMods();
        if (isKw("case")) {
          pos++;
          while (pos < tokens.length && !isSym("}") && peek().type === "ID") {
            var cn = tokens[pos++].value;
            var assoc = null, raw = null;
            if (isSym("(")) {
              pos++; assoc = [];
              while (pos < tokens.length && !isSym(")")) {
                if (peek() && peek().type === "ID" && isSym(":", 1)) {
                  var al = tokens[pos++].value; pos++;
                  skipTypeAnnotation();
                  assoc.push(al);
                } else { skipTypeAnnotation(); assoc.push(null); }
                if (isSym(",")) pos++;
              }
              expect("SYM", ")");
            }
            if (isSym("=")) { pos++; raw = parseExpr(); }
            cases.push({ name: cn, assoc: assoc, raw: raw });
            if (isSym(",")) pos++; else break;
          }
          continue;
        }
        if (isKw("func")) { methods.push(parseFuncDecl(m)); continue; }
        if (isKw("let") || isKw("var")) { props.push(parseVarDecl(m)); continue; }
        pos++;
      }
      expect("SYM", "}");
      return { type: "enumDecl", name: name, inherit: inherit, cases: cases, methods: methods, props: props, attrs: meta.attrs };
    }

    function parseProtocolDecl() {
      pos++;
      var name = expect("ID").value;
      if (isSym(":")) parseInheritanceList();
      skipBalanced("{", "}");
      return { type: "noop", name: name };
    }

    function parseExtensionDecl() {
      pos++;
      var name = expect("ID").value;
      if (isSym(":")) parseInheritanceList();
      expect("SYM", "{");
      var members = parseTypeBody(name);
      expect("SYM", "}");
      return { type: "extensionDecl", name: name, members: members };
    }

    function parseFuncDecl(meta) {
      pos++; // func
      var name = expect("ID").value;
      if (isSym("<")) { var eg = looksLikeGeneric(pos); if (eg !== -1) pos = eg; }
      var params = parseParamList();
      while (isKw("async") || isKw("throws")) pos++;
      if (isSym("->")) { pos++; skipTypeAnnotation(); }
      var block = isSym("{") ? parseBlock() : [];
      return { type: "func", name: name, params: params, block: block, isStatic: !!(meta && meta.mods.static) };
    }

    function parseInitDecl() {
      pos++;
      if (isSym("?")) pos++;
      var params = parseParamList();
      if (isKw("throws")) pos++;
      var block = isSym("{") ? parseBlock() : [];
      return { type: "init", params: params, block: block };
    }

    function parseVarDecl(meta) {
      var isLet = isKw("let");
      pos++;
      var name = expect("ID").value;
      if (isSym(":")) { pos++; skipTypeAnnotation(); }
      if (isSym("{")) {
        // Computed property or property observers { didSet / get / set }
        pos++;
        var getters = null, setters = null, isComputed = true;
        var implicitBody = [];
        while (pos < tokens.length && !isSym("}")) {
          if (peek() && peek().value === "get" && isSym("{", 1)) { pos++; getters = parseBlock(); isComputed = true; }
          else if (peek() && peek().value === "set" && (isSym("{", 1) || isSym("(", 1))) {
            pos++;
            if (isSym("(")) skipBalanced("(", ")");
            setters = parseBlock();
            isComputed = true;
          } else if (peek() && (peek().value === "didSet" || peek().value === "willSet")) {
            isComputed = false;
            pos++; parseBlock();
          } else {
            implicitBody.push(parseStmt());
          }
        }
        expect("SYM", "}");
        if (isComputed) {
          return { type: "computedVar", name: name, getter: getters || implicitBody, setter: setters };
        }
      }
      var init = null;
      if (isSym("=")) { pos++; init = parseExpr(); }
      return {
        type: "varDecl", isLet: isLet, name: name, init: init,
        isStatic: !!(meta && meta.mods.static),
        attrs: meta ? meta.attrs : []
      };
    }

    function parseConditions() {
      var conds = [];
      do {
        if (isSym(",")) pos++;
        if (isKw("let") || isKw("var")) {
          pos++;
          var bName = expect("ID").value;
          var bExpr = isSym("=") ? (pos++, parseExpr()) : { type: "id", name: bName };
          conds.push({ kind: "optBind", name: bName, expr: bExpr });
        } else {
          conds.push({ kind: "bool", expr: parseExpr() });
        }
      } while (isSym(","));
      return conds;
    }

    function parseIf() {
      pos++;
      var conds = parseConditions();
      var thenB = parseBlock();
      var elseB = null;
      if (isKw("else")) {
        pos++;
        elseB = isKw("if") ? [parseIf()] : parseBlock();
      }
      return { type: "if", conds: conds, thenB: thenB, elseB: elseB };
    }

    function parseGuard() {
      pos++;
      var conds = parseConditions();
      expect("KW", "else");
      var elseB = parseBlock();
      return { type: "guard", conds: conds, elseB: elseB };
    }

    function parseFor() {
      pos++;
      var pat;
      if (isSym("(")) {
        pos++;
        var tnames = [];
        while (pos < tokens.length && !isSym(")")) { tnames.push(tokens[pos++].value); if (isSym(",")) pos++; }
        expect("SYM", ")");
        pat = { tuple: tnames };
      } else {
        pat = { name: tokens[pos++].value };
      }
      expect("KW", "in");
      var iter = parseExpr();
      var whereClause = isKw("where") ? (pos++, parseExpr()) : null;
      var block = parseBlock();
      return { type: "for", pat: pat, iter: iter, where: whereClause, block: block };
    }

    function parseWhile() { pos++; var c = parseExpr(); return { type: "while", cond: c, block: parseBlock() }; }
    function parseRepeat() { pos++; var b = parseBlock(); expect("KW", "while"); return { type: "repeat", block: b, cond: parseExpr() }; }

    function parseSwitch() {
      pos++;
      var target = parseExpr();
      expect("SYM", "{");
      var arms = [];
      while (pos < tokens.length && !isSym("}")) {
        if (isKw("case")) {
          pos++;
          var pats = [];
          do {
            if (isSym(",")) pos++;
            if (isSym(".") && peek(1)) {
              pos++;
              var cname = expect("ID").value;
              var bindVars = null;
              if (isSym("(")) {
                pos++; bindVars = [];
                while (pos < tokens.length && !isSym(")")) {
                  if (isKw("let") || isKw("var")) pos++;
                  bindVars.push(expect("ID").value);
                  if (isSym(",")) pos++;
                }
                expect("SYM", ")");
              }
              pats.push({ enumCase: cname, bindVars: bindVars });
            } else {
              pats.push({ expr: parseExpr() });
            }
          } while (isSym(","));
          expect("SYM", ":");
          var body = [];
          while (pos < tokens.length && !isKw("case") && !isKw("default") && !isSym("}")) body.push(parseStmt());
          arms.push({ isDefault: false, pats: pats, body: body });
        } else if (isKw("default")) {
          pos++; expect("SYM", ":");
          var dBody = [];
          while (pos < tokens.length && !isKw("case") && !isKw("default") && !isSym("}")) dBody.push(parseStmt());
          arms.push({ isDefault: true, body: dBody });
        } else pos++;
      }
      expect("SYM", "}");
      return { type: "switch", target: target, arms: arms };
    }

    function parseDoCatch() {
      pos++;
      var doB = parseBlock();
      var catches = [];
      while (isKw("catch")) {
        pos++;
        var cname = "error";
        if (!isSym("{") && peek() && peek().type === "ID") cname = tokens[pos++].value;
        catches.push({ errVar: cname, block: parseBlock() });
      }
      return { type: "doCatch", doB: doB, catches: catches };
    }

    function parseExpr() { return parseAssign(); }
    function parseAssign() {
      var left = parseTernary();
      var ops = ["=", "+=", "-=", "*=", "/=", "%="];
      if (peek() && peek().type === "SYM" && ops.indexOf(peek().value) !== -1) {
        var op = tokens[pos++].value;
        return { type: "assign", op: op, left: left, right: parseAssign() };
      }
      return left;
    }
    function parseTernary() {
      var c = parseNilCoal();
      if (isSym("?")) { pos++; var t = parseExpr(); expect("SYM", ":"); return { type: "cond", cond: c, t: t, f: parseTernary() }; }
      return c;
    }
    function parseNilCoal() {
      var l = parseOr();
      while (isSym("??")) { pos++; l = { type: "bin", op: "??", left: l, right: parseOr() }; }
      return l;
    }
    function parseOr() { var l = parseAnd(); while (isSym("||")) { pos++; l = { type: "bin", op: "||", left: l, right: parseAnd() }; } return l; }
    function parseAnd() { var l = parseEq(); while (isSym("&&")) { pos++; l = { type: "bin", op: "&&", left: l, right: parseEq() }; } return l; }
    function parseEq() { var l = parseRel(); while (isSym("==") || isSym("!=")) { var op = tokens[pos++].value; l = { type: "bin", op: op, left: l, right: parseRel() }; } return l; }
    function parseRel() {
      var l = parseRange();
      while (isSym("<") || isSym("<=") || isSym(">") || isSym(">=") || isKw("is") || isKw("as")) {
        if (isKw("is")) { pos++; var tn = expect("ID").value; l = { type: "isType", expr: l, typeName: tn }; }
        else if (isKw("as")) { pos++; if (isSym("?") || isSym("!")) pos++; skipTypeAnnotation(); }
        else { var op = tokens[pos++].value; l = { type: "bin", op: op, left: l, right: parseRange() }; }
      }
      return l;
    }
    function parseRange() {
      var l = parseAdd();
      if (isSym("...") || isSym("..<")) {
        var op = tokens[pos++].value;
        return { type: "range", left: l, right: parseAdd(), inclusive: op === "..." };
      }
      return l;
    }
    function parseAdd() { var l = parseMul(); while (isSym("+") || isSym("-")) { var op = tokens[pos++].value; l = { type: "bin", op: op, left: l, right: parseMul() }; } return l; }
    function parseMul() { var l = parseUnary(); while (isSym("*") || isSym("/") || isSym("%")) { var op = tokens[pos++].value; l = { type: "bin", op: op, left: l, right: parseUnary() }; } return l; }
    function parseUnary() {
      if (isKw("try")) { pos++; var optTry = isSym("?") ? (pos++, "opt") : isSym("!") ? (pos++, "force") : "normal"; return { type: "tryExpr", mode: optTry, expr: parseUnary() }; }
      if (isKw("await")) { pos++; return { type: "await", expr: parseUnary() }; }
      if (isSym("!") || isSym("-") || isSym("&")) { var op = tokens[pos++].value; return { type: "unary", op: op, expr: parseUnary() }; }
      return parsePostfix(parsePrimary());
    }

    function parseCallArgs() {
      expect("SYM", "(");
      var args = [];
      while (pos < tokens.length && !isSym(")")) {
        if (peek() && peek().type === "ID" && isSym(":", 1)) {
          var lb = tokens[pos++].value; pos++;
          args.push({ label: lb, expr: parseExpr() });
        } else {
          args.push({ label: null, expr: parseExpr() });
        }
        if (isSym(",")) pos++;
      }
      expect("SYM", ")");
      return args;
    }

    function parseTrailingClosures(baseArgs) {
      var args = baseArgs.slice();
      while (isSym("{")) {
        // Avoid treating { on next statement line for if/for blocks if baseArgs was empty
        var cl = parseClosure();
        args.push({ label: null, expr: cl });
        // Check labeled extra trailing closure e.g. label: { ... }
        while (peek() && peek().type === "ID" && isSym(":", 1) && isSym("{", 2)) {
          var lb = tokens[pos++].value; pos++;
          args.push({ label: lb, expr: parseClosure() });
        }
        break;
      }
      return args;
    }

    function canAcceptTrailingClosure(base) {
      if (!isSym("{")) return false;
      // Do not swallow if/for/while statement braces as trailing closures
      return false;
    }

    function parsePostfix(base) {
      while (pos < tokens.length) {
        if (isSym("(")) {
          var args = parseCallArgs();
          // Trailing closure right after foo(...) { ... }
          if (isSym("{")) args = parseTrailingClosures(args);
          base = { type: "call", callee: base, args: args };
          continue;
        }
        if (isSym("{") && peek(-1) && peek(-1).line === peek().line && (base.type === "id" || base.type === "member") && base.name !== "true" && base.name !== "false") {
          // Only attach trailing closure without parens when it is on same line and not in condition context
          if (!inConditionDepth) {
            var tc = parseTrailingClosures([]);
            base = { type: "call", callee: base, args: tc };
            continue;
          }
        }
        if (isSym(".") || isSym("?.")) {
          var opt = tokens[pos++].value === "?.";
          var prop = expect("ID").value;
          if (isSym("(")) {
            var margs = parseCallArgs();
            if (isSym("{")) margs = parseTrailingClosures(margs);
            base = { type: "methodCall", obj: base, name: prop, args: margs, optional: opt };
          } else if (isSym("{") && peek(-1).line === peek().line && !inConditionDepth) {
            var margs2 = parseTrailingClosures([]);
            base = { type: "methodCall", obj: base, name: prop, args: margs2, optional: opt };
          } else {
            base = { type: "member", obj: base, name: prop, optional: opt };
          }
          continue;
        }
        if (isSym("[")) {
          pos++;
          var idx = parseExpr();
          expect("SYM", "]");
          base = { type: "index", obj: base, idx: idx };
          continue;
        }
        if (isSym("!")) { pos++; base = { type: "forceUnwrap", expr: base }; continue; }
        break;
      }
      return base;
    }

    var inConditionDepth = 0;
    var origParseIf = parseIf;
    parseIf = function () {
      pos++;
      inConditionDepth++;
      var conds = parseConditions();
      inConditionDepth--;
      var thenB = parseBlock();
      var elseB = null;
      if (isKw("else")) { pos++; elseB = isKw("if") ? [parseIf()] : parseBlock(); }
      return { type: "if", conds: conds, thenB: thenB, elseB: elseB };
    };
    var origParseGuard = parseGuard;
    parseGuard = function () {
      pos++;
      inConditionDepth++;
      var conds = parseConditions();
      inConditionDepth--;
      expect("KW", "else");
      return { type: "guard", conds: conds, elseB: parseBlock() };
    };
    var origParseFor = parseFor;
    parseFor = function () {
      pos++;
      var pat;
      if (isSym("(")) {
        pos++; var tnames = [];
        while (pos < tokens.length && !isSym(")")) { tnames.push(tokens[pos++].value); if (isSym(",")) pos++; }
        expect("SYM", ")"); pat = { tuple: tnames };
      } else pat = { name: tokens[pos++].value };
      expect("KW", "in");
      inConditionDepth++;
      var iter = parseExpr();
      var w = isKw("where") ? (pos++, parseExpr()) : null;
      inConditionDepth--;
      return { type: "for", pat: pat, iter: iter, where: w, block: parseBlock() };
    };
    var origParseWhile = parseWhile;
    parseWhile = function () { pos++; inConditionDepth++; var c = parseExpr(); inConditionDepth--; return { type: "while", cond: c, block: parseBlock() }; };
    var origParseSwitch = parseSwitch;
    parseSwitch = function () {
      pos++;
      inConditionDepth++;
      var target = parseExpr();
      inConditionDepth--;
      expect("SYM", "{");
      var arms = [];
      while (pos < tokens.length && !isSym("}")) {
        if (isKw("case")) {
          pos++;
          var pats = [];
          do {
            if (isSym(",")) pos++;
            if (isSym(".") && peek(1)) {
              pos++; var cname = expect("ID").value; var bindVars = null;
              if (isSym("(")) {
                pos++; bindVars = [];
                while (pos < tokens.length && !isSym(")")) { if (isKw("let") || isKw("var")) pos++; bindVars.push(expect("ID").value); if (isSym(",")) pos++; }
                expect("SYM", ")");
              }
              pats.push({ enumCase: cname, bindVars: bindVars });
            } else pats.push({ expr: parseExpr() });
          } while (isSym(","));
          expect("SYM", ":");
          var body = [];
          while (pos < tokens.length && !isKw("case") && !isKw("default") && !isSym("}")) body.push(parseStmt());
          arms.push({ isDefault: false, pats: pats, body: body });
        } else if (isKw("default")) {
          pos++; expect("SYM", ":");
          var dBody = [];
          while (pos < tokens.length && !isKw("case") && !isKw("default") && !isSym("}")) dBody.push(parseStmt());
          arms.push({ isDefault: true, body: dBody });
        } else pos++;
      }
      expect("SYM", "}");
      return { type: "switch", target: target, arms: arms };
    };

    function parseClosure() {
      expect("SYM", "{");
      // Check for parameter header { a, b in ... } or { (x: Int) in ... }
      var params = [];
      var save = pos;
      var foundIn = false;
      var scan = pos, depth = 0;
      while (scan < tokens.length) {
        var tk = tokens[scan];
        if (tk.value === "{") depth++;
        else if (tk.value === "}") { if (depth === 0) break; depth--; }
        else if (depth === 0 && tk.type === "KW" && tk.value === "in") { foundIn = true; break; }
        else if (depth === 0 && tk.value === ";") break;
        scan++;
      }
      if (foundIn) {
        while (pos < scan) {
          if (isSym("(")) skipBalanced("(", ")");
          else if (peek() && (peek().type === "ID" || peek().value === "_")) {
            params.push(tokens[pos++].value);
            if (isSym(":")) { pos++; skipTypeAnnotation(); }
          } else pos++;
          if (isSym(",")) pos++;
        }
        expect("KW", "in");
      } else {
        pos = save;
      }
      var stmts = [];
      while (pos < tokens.length && !isSym("}")) stmts.push(parseStmt());
      expect("SYM", "}");
      return { type: "closure", params: params, stmts: stmts };
    }

    function parsePrimary() {
      var t = peek();
      if (!t) throw swiftErr("Unexpected end of input");
      if (t.type === "NUM" || t.type === "STR") { pos++; return { type: "lit", value: t.value }; }
      if (t.type === "ISTR") {
        pos++;
        return {
          type: "istr",
          parts: t.parts.map(function (p) {
            return p.type === "str" ? p : { type: "expr", ast: parseTokens(p.tokens).singleExpr() };
          })
        };
      }
      if (isKw("true")) { pos++; return { type: "lit", value: true }; }
      if (isKw("false")) { pos++; return { type: "lit", value: false }; }
      if (isKw("nil")) { pos++; return { type: "lit", value: null }; }
      if (isKw("self")) { pos++; return { type: "self" }; }
      if (isSym("\\.")) {
        pos++;
        var kp = [];
        while (peek() && peek().type === "ID") { kp.push(tokens[pos++].value); if (isSym(".")) pos++; else break; }
        return { type: "keyPath", path: kp };
      }
      if (isSym(".")) {
        pos++;
        var m = expect("ID").value;
        var args = isSym("(") ? parseCallArgs() : null;
        return { type: "implicitMember", name: m, args: args };
      }
      if (isSym("[")) {
        pos++;
        if (isSym(":")) { pos++; expect("SYM", "]"); return { type: "dictLit", entries: [] }; }
        if (isSym("]")) { pos++; return { type: "arrayLit", items: [] }; }
        var first = parseExpr();
        if (isSym(":")) {
          pos++;
          var entries = [{ key: first, val: parseExpr() }];
          while (isSym(",")) { pos++; if (isSym("]")) break; var k = parseExpr(); expect("SYM", ":"); entries.push({ key: k, val: parseExpr() }); }
          expect("SYM", "]");
          return { type: "dictLit", entries: entries };
        }
        var items = [first];
        while (isSym(",")) { pos++; if (isSym("]")) break; items.push(parseExpr()); }
        expect("SYM", "]");
        return { type: "arrayLit", items: items };
      }
      if (isSym("{")) return parseClosure();
      if (isSym("(")) {
        pos++;
        if (isSym(")")) { pos++; return { type: "tuple", items: [] }; }
        var tItems = [];
        while (pos < tokens.length && !isSym(")")) {
          var lb = null;
          if (peek() && peek().type === "ID" && isSym(":", 1)) { lb = tokens[pos++].value; pos++; }
          tItems.push({ label: lb, expr: parseExpr() });
          if (isSym(",")) pos++;
        }
        expect("SYM", ")");
        if (tItems.length === 1 && !tItems[0].label) return tItems[0].expr;
        return { type: "tuple", items: tItems };
      }
      if (t.type === "ID" || t.value === "Self") { pos++; return { type: "id", name: t.value }; }
      throw swiftErr("Unexpected token '" + t.value + "' on line " + t.line);
    }

    return { topLevel: parseTopLevel, singleExpr: function () { return parseExpr(); } };
  }

  // ---- Runtime ----
  var globalScope = { parent: null, vars: {} };
  var types = {};
  var enums = {};
  var extensions = {};
  var steps = 0;
  var MAX_STEPS = 25000;

  globalScope.vars.print = function (callArgs) {
    var pos = callArgs.__swiftArgs ? callArgs.pos : Array.prototype.slice.call(arguments);
    var named = callArgs.__swiftArgs ? callArgs.named : {};
    var sep = "separator" in named ? named.separator : " ";
    onPrint(pos.map(fmtVal).join(sep));
  };
  globalScope.vars.Int = function (ca) { return parseInt(ca.pos[0], 10); };
  globalScope.vars.Double = function (ca) { return Number(ca.pos[0]); };
  globalScope.vars.String = function (ca) {
    if ("describing" in ca.named) return fmtVal(ca.named.describing);
    return fmtVal(ca.pos[0]);
  };
  globalScope.vars.Bool = function (ca) { return Boolean(ca.pos[0]); };
  globalScope.vars.Set = function (ca) { return makeSet(ca.pos[0] || []); };
  globalScope.vars.abs = function (ca) { return Math.abs(ca.pos[0]); };
  globalScope.vars.min = function (ca) { return Math.min.apply(null, ca.pos); };
  globalScope.vars.max = function (ca) { return Math.max.apply(null, ca.pos); };
  globalScope.vars.zip = function (ca) {
    var a = ca.pos[0] || [], b = ca.pos[1] || [];
    var n = Math.min(a.length, b.length), out = [];
    for (var i = 0; i < n; i++) out.push({ __swiftTuple: true, items: [{ label: null, value: a[i] }, { label: null, value: b[i] }] });
    return out;
  };
  globalScope.vars.JSONEncoder = function () {
    return {
      encode: function (ca) {
        var val = ca && ca.__swiftArgs ? ca.pos[0] : ca;
        function plain(x) {
          if (x && x.__swiftInstance) { var o = {}; Object.keys(x.fields).forEach(function (k) { o[k] = plain(x.fields[k]); }); return o; }
          if (x && x.__swiftDict) { var d = {}; x.entries.forEach(function (v, k) { d[k] = plain(v); }); return d; }
          if (Array.isArray(x)) return x.map(plain);
          return x;
        }
        return JSON.stringify(plain(val));
      }
    };
  };
  globalScope.vars.JSONDecoder = function () {
    return {
      decode: async function (ca) {
        var tp = ca && ca.__swiftArgs ? ca.pos[0] : arguments[0];
        var data = ca && ca.__swiftArgs ? (ca.named.from !== undefined ? ca.named.from : ca.pos[1]) : arguments[1];
        var parsed = JSON.parse(String(data));
        if (tp && tp.__swiftType && parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return await instantiateType(tp, [], parsed);
        }
        return parsed;
      }
    };
  };
  Object.keys(externalBuiltins).forEach(function (k) { globalScope.vars[k] = externalBuiltins[k]; });

  function newScope(parent) { return { parent: parent, vars: {} }; }
  function getVar(scope, name) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) {
        var box = cur.vars[name];
        return box && box.__swiftStateCell ? box.get() : box;
      }
      cur = cur.parent;
    }
    if (types[name]) return types[name];
    if (enums[name]) return enums[name];
    // Inside instance method, check implicit self fields!
    var selfVal = findSelf(scope);
    if (selfVal && selfVal.__swiftInstance) {
      if (Object.prototype.hasOwnProperty.call(selfVal.fields, name)) {
        var sv = selfVal.fields[name];
        return sv && sv.__swiftStateCell ? sv.get() : sv;
      }
      if (selfVal.__type.methods[name]) return makeCallable(selfVal.__type.methods[name], selfVal.__type.scope, selfVal);
    }
    throw swiftErr("Cannot find '" + name + "' in scope");
  }
  function findSelf(scope) {
    var cur = scope;
    while (cur) { if (cur.vars.self) return cur.vars.self; cur = cur.parent; }
    return null;
  }

  function setVar(scope, name, val) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) {
        var box = cur.vars[name];
        if (box && box.__swiftStateCell) { box.set(val); onStateMutated(); return val; }
        cur.vars[name] = val; return val;
      }
      cur = cur.parent;
    }
    var selfVal = findSelf(scope);
    if (selfVal && selfVal.__swiftInstance && (name in selfVal.fields)) {
      var sv = selfVal.fields[name];
      if (sv && sv.__swiftStateCell) { sv.set(val); onStateMutated(); return val; }
      selfVal.fields[name] = val; return val;
    }
    scope.vars[name] = val;
    return val;
  }

  function copyValue(v) {
    if (v && v.__swiftInstance && !v.__type.isClass) {
      var nf = {};
      Object.keys(v.fields).forEach(function (k) { nf[k] = copyValue(v.fields[k]); });
      return { __swiftInstance: true, __type: v.__type, fields: nf };
    }
    if (Array.isArray(v)) return v.slice();
    return v;
  }

  function makeCallable(fnDef, closureScope, ownerSelf) {
    return async function (ca) {
      var pos = ca && ca.__swiftArgs ? ca.pos : Array.prototype.slice.call(arguments);
      var named = ca && ca.__swiftArgs ? ca.named : {};
      var fScope = newScope(closureScope);
      if (ownerSelf) fScope.vars.self = ownerSelf;
      var pi = 0;
      for (var i = 0; i < fnDef.params.length; i++) {
        var p = fnDef.params[i];
        var val;
        if (p.label && Object.prototype.hasOwnProperty.call(named, p.label)) val = named[p.label];
        else if (pi < pos.length) val = pos[pi++];
        else if (p.def) val = await evalExpr(p.def, fScope);
        else throw swiftErr("Missing argument for parameter '" + (p.label || p.name) + "'");
        fScope.vars[p.name] = copyValue(val);
      }
      var r = await evalStmts(fnDef.block, fScope, true);
      if (r && r.__signal === "return") return r.value;
      return r ? r.__implicitValue : undefined;
    };
  }

  async function instantiateType(tp, pos, named) {
    if (tp.__hostType) return await tp.construct(pos, named);
    var inst = { __swiftInstance: true, __type: tp, fields: {}, _stateKeys: [] };
    // Initialize stored properties & mark @State / @Binding slots
    for (var i = 0; i < tp.props.length; i++) {
      var pr = tp.props[i];
      if (pr.type !== "varDecl" || pr.isStatic) continue;
      if (pr.attrs && pr.attrs.indexOf("@State") !== -1) inst._stateKeys.push(pr.name);
      if (pr.init) inst.fields[pr.name] = await evalExpr(pr.init, tp.scope);
    }
    if (tp.inits && tp.inits.length) {
      var initFn = tp.inits[0];
      var iScope = newScope(tp.scope);
      iScope.vars.self = inst;
      var pi = 0;
      for (var j = 0; j < initFn.params.length; j++) {
        var p = initFn.params[j];
        var v = (p.label && p.label in named) ? named[p.label] : (pi < pos.length ? pos[pi++] : (p.def ? await evalExpr(p.def, iScope) : undefined));
        iScope.vars[p.name] = v;
      }
      await evalStmts(initFn.block, iScope, false);
    } else {
      // Memberwise initializer for structs
      var stored = tp.props.filter(function (p) { return p.type === "varDecl" && !p.isStatic; });
      var pi2 = 0;
      stored.forEach(function (sp) {
        if (sp.name in named) inst.fields[sp.name] = named[sp.name];
        else if (!(sp.name in inst.fields) && pi2 < pos.length) inst.fields[sp.name] = pos[pi2++];
      });
    }
    return inst;
  }

  async function callMember(obj, name, pos, named) {
    if (obj && obj.__swiftEnumType && name in obj.cases) {
      var ec = obj.cases[name];
      return typeof ec === "function" ? ec({ __swiftArgs: true, pos: pos, named: named }) : ec;
    }
    if (obj && obj.__swiftType && name in obj.statics) {
      return await obj.statics[name]({ __swiftArgs: true, pos: pos, named: named });
    }
    if (obj && obj.__swiftInstance) {
      var m = obj.__type.methods[name] || (extensions[obj.__type.name] && extensions[obj.__type.name].methods[name]);
      if (m) return await makeCallable(m, obj.__type.scope, obj)({ __swiftArgs: true, pos: pos, named: named });
      if (typeof obj[name] === "function") return await obj[name]({ __swiftArgs: true, pos: pos, named: named });
    }
    if (typeof obj === "string") {
      if (name === "uppercased") return obj.toUpperCase();
      if (name === "lowercased") return obj.toLowerCase();
      if (name === "contains") return obj.indexOf(String(pos[0])) !== -1;
      if (name === "hasPrefix") return obj.indexOf(String(pos[0])) === 0;
      if (name === "hasSuffix") { var suf = String(pos[0]); return obj.slice(-suf.length) === suf; }
      if (name === "split") return obj.split(String(named.separator || pos[0] || " ")).filter(Boolean);
      if (name === "replacingOccurrences") return obj.split(String(named.of)).join(String(named.with));
      if (name === "trimmingCharacters") return obj.trim();
    }
    if (Array.isArray(obj)) {
      if (name === "append") { obj.push(pos[0]); return; }
      if (name === "remove") { return obj.splice(named.at !== undefined ? named.at : pos[0], 1)[0]; }
      if (name === "contains") return obj.indexOf(pos[0]) !== -1;
      if (name === "firstIndex") return named.of !== undefined ? obj.indexOf(named.of) : -1;
      if (name === "joined") return obj.map(fmtVal).join(named.separator || "");
      if (name === "sorted") return obj.slice().sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
      if (name === "reversed") return obj.slice().reverse();
      if (name === "enumerated") return obj.map(function (v, i) { return { __swiftTuple: true, items: [{ label: "offset", value: i }, { label: "element", value: v }] }; });
      if (name === "map" || name === "compactMap") {
        var mr = [];
        for (var i = 0; i < obj.length; i++) {
          var v = await pos[0]({ __swiftArgs: true, pos: [obj[i]], named: {} });
          if (name === "map" || (v !== null && v !== undefined)) mr.push(v);
        }
        return mr;
      }
      if (name === "filter") {
        var fr = [];
        for (var j = 0; j < obj.length; j++) if (await pos[0]({ __swiftArgs: true, pos: [obj[j]], named: {} })) fr.push(obj[j]);
        return fr;
      }
      if (name === "reduce") {
        var acc = pos[0];
        for (var k = 0; k < obj.length; k++) acc = await pos[1]({ __swiftArgs: true, pos: [acc, obj[k]], named: {} });
        return acc;
      }
      if (name === "forEach") {
        for (var l = 0; l < obj.length; l++) await pos[0]({ __swiftArgs: true, pos: [obj[l]], named: {} });
        return;
      }
      if (name === "first" && named.where) {
        for (var fi = 0; fi < obj.length; fi++) if (await named.where({ __swiftArgs: true, pos: [obj[fi]], named: {} })) return obj[fi];
        return null;
      }
    }
    if (obj && obj.__swiftSet) {
      if (name === "insert") { obj.items.add(pos[0]); return; }
      if (name === "contains") return obj.items.has(pos[0]);
      if (name === "remove") { obj.items.delete(pos[0]); return; }
      if (name === "sorted") return Array.from(obj.items).sort();
    }
    if (obj && obj.__swiftDict) {
      if (name === "updateValue") { var ov = obj.entries.get(named.forKey); obj.entries.set(named.forKey, pos[0]); return ov !== undefined ? ov : null; }
      if (name === "removeValue") { var rv = obj.entries.get(named.forKey); obj.entries.delete(named.forKey); return rv !== undefined ? rv : null; }
    }
    var ext = null;
    if (typeof obj === "number" && extensions.Int) ext = extensions.Int;
    else if (typeof obj === "string" && extensions.String) ext = extensions.String;
    else if (Array.isArray(obj) && extensions.Array) ext = extensions.Array;
    if (ext && ext.methods[name]) return await makeCallable(ext.methods[name], globalScope, obj)({ __swiftArgs: true, pos: pos, named: named });
    if (obj && typeof obj[name] === "function") return await obj[name]({ __swiftArgs: true, pos: pos, named: named });
    throw swiftErr("Value of type has no member '" + name + "'");
  }

  async function readMember(obj, name) {
    if (obj && obj.__swiftEnumType) {
      if (name === "allCases") return obj.allCases;
      if (name in obj.cases) {
        var c = obj.cases[name];
        return { __swiftEnumCase: true, enumName: obj.name, caseName: name, rawValue: c.rawValue, associated: null };
      }
    }
    if (obj && obj.__swiftEnumCase) {
      if (name === "rawValue") return obj.rawValue;
    }
    if (obj && obj.__swiftType && name in obj.statics) return obj.statics[name];
    if (obj && obj.__swiftInstance) {
      var comp = obj.__type.computed[name] || (extensions[obj.__type.name] && extensions[obj.__type.name].computed[name]);
      if (comp) {
        var cs = newScope(obj.__type.scope); cs.vars.self = obj;
        var resC = await evalStmts(comp.getter, cs, true);
        return resC && resC.__signal === "return" ? resC.value : (resC ? resC.__implicitValue : undefined);
      }
      if (Object.prototype.hasOwnProperty.call(obj.fields, name)) {
        var fv = obj.fields[name];
        return fv && fv.__swiftStateCell ? fv.get() : fv;
      }
      if (obj.__type.methods[name]) return makeCallable(obj.__type.methods[name], obj.__type.scope, obj);
    }
    if (obj && obj.__swiftTuple) {
      if (/^\d+$/.test(name)) return obj.items[Number(name)].value;
      var hit = obj.items.find(function (it) { return it.label === name; });
      if (hit) return hit.value;
    }
    if (typeof obj === "string") {
      if (name === "count") return obj.length;
      if (name === "isEmpty") return obj.length === 0;
    }
    if (Array.isArray(obj)) {
      if (name === "count") return obj.length;
      if (name === "isEmpty") return obj.length === 0;
      if (name === "first") return obj.length ? obj[0] : null;
      if (name === "last") return obj.length ? obj[obj.length - 1] : null;
    }
    if (obj && obj.__swiftSet) {
      if (name === "count") return obj.items.size;
      if (name === "isEmpty") return obj.items.size === 0;
    }
    if (obj && obj.__swiftDict) {
      if (name === "count") return obj.entries.size;
      if (name === "isEmpty") return obj.entries.size === 0;
      if (name === "keys") return Array.from(obj.entries.keys());
      if (name === "values") return Array.from(obj.entries.values());
    }
    if (obj && typeof obj === "object" && name in obj) return obj[name];
    return undefined;
  }

  var viewCollectorStack = [];

  async function evalExpr(node, scope) {
    if (!node) return null;
    if (++steps > MAX_STEPS) throw swiftErr("Maximum execution steps exceeded");
    if (node.type === "lit") return node.value;
    if (node.type === "self") return getVar(scope, "self");
    if (node.type === "id") {
      if (node.name.charAt(0) === "$" && !/^\$\d+$/.test(node.name)) {
        // $count binding in SwiftUI! Return binding { __swiftBinding, get, set }
        var baseName = node.name.slice(1);
        var selfRef = findSelf(scope);
        return {
          __swiftBinding: true,
          get: function () { return getVar(scope, baseName); },
          set: function (nv) {
            if (selfRef && selfRef.fields[baseName] && selfRef.fields[baseName].__swiftStateCell) {
              selfRef.fields[baseName].set(nv);
              onStateMutated();
            } else setVar(scope, baseName, nv);
          }
        };
      }
      return getVar(scope, node.name);
    }
    if (node.type === "istr") {
      var s = "";
      for (var i = 0; i < node.parts.length; i++) {
        var p = node.parts[i];
        s += p.type === "str" ? p.value : fmtVal(await evalExpr(p.ast, scope));
      }
      return s;
    }
    if (node.type === "keyPath") return { __swiftKeyPath: true, path: node.path };
    if (node.type === "implicitMember") return { __swiftImplicitMember: true, name: node.name, args: node.args };
    if (node.type === "tryExpr" || node.type === "await") {
      if (node.mode === "opt") { try { return await evalExpr(node.expr, scope); } catch (e) { return null; } }
      return await evalExpr(node.expr, scope);
    }
    if (node.type === "forceUnwrap") {
      var fv = await evalExpr(node.expr, scope);
      if (fv === null || fv === undefined) throw swiftErr("Unexpectedly found nil while unwrapping an Optional value");
      return fv;
    }
    if (node.type === "unary") {
      var uv = await evalExpr(node.expr, scope);
      if (node.op === "&") return uv;
      return node.op === "!" ? !uv : -uv;
    }
    if (node.type === "bin") {
      if (node.op === "??") { var lq = await evalExpr(node.left, scope); return (lq !== null && lq !== undefined) ? lq : await evalExpr(node.right, scope); }
      if (node.op === "&&") return (await evalExpr(node.left, scope)) && (await evalExpr(node.right, scope));
      if (node.op === "||") return (await evalExpr(node.left, scope)) || (await evalExpr(node.right, scope));
      var l = await evalExpr(node.left, scope);
      var r = await evalExpr(node.right, scope);
      if (node.op === "+") {
        if (Array.isArray(l) && Array.isArray(r)) return l.concat(r);
        return l + r;
      }
      if (node.op === "-") return l - r;
      if (node.op === "*") return l * r;
      if (node.op === "/") return (Number.isInteger(l) && Number.isInteger(r)) ? Math.trunc(l / r) : l / r;
      if (node.op === "%") return l % r;
      if (node.op === "==") return l && l.__swiftEnumCase && r && r.__swiftEnumCase ? l.caseName === r.caseName : l === r;
      if (node.op === "!=") return !(l && l.__swiftEnumCase && r && r.__swiftEnumCase ? l.caseName === r.caseName : l === r);
      if (node.op === "<") return l < r;
      if (node.op === "<=") return l <= r;
      if (node.op === ">") return l > r;
      if (node.op === ">=") return l >= r;
    }
    if (node.type === "cond") return (await evalExpr(node.cond, scope)) ? await evalExpr(node.t, scope) : await evalExpr(node.f, scope);
    if (node.type === "range") return { __swiftRange: true, start: await evalExpr(node.left, scope), end: await evalExpr(node.right, scope), inclusive: node.inclusive };
    if (node.type === "arrayLit") {
      var arr = [];
      for (var ai = 0; ai < node.items.length; ai++) arr.push(await evalExpr(node.items[ai], scope));
      return arr;
    }
    if (node.type === "dictLit") {
      var dt = makeDict();
      for (var di = 0; di < node.entries.length; di++) dt.entries.set(await evalExpr(node.entries[di].key, scope), await evalExpr(node.entries[di].val, scope));
      return dt;
    }
    if (node.type === "tuple") {
      var ti = [];
      for (var ui = 0; ui < node.items.length; ui++) ti.push({ label: node.items[ui].label, value: await evalExpr(node.items[ui].expr, scope) });
      return { __swiftTuple: true, items: ti };
    }
    if (node.type === "closure") {
      return async function (ca) {
        var pos = ca && ca.__swiftArgs ? ca.pos : Array.prototype.slice.call(arguments);
        var cScope = newScope(scope);
        node.params.forEach(function (pn, idx) { if (pn !== "_") cScope.vars[pn] = pos[idx]; });
        pos.forEach(function (v, idx) { cScope.vars["$" + idx] = v; });
        var collector = [];
        if (viewCollectorStack.length) {
          // If inside a SwiftUI ViewBuilder closure call, caller passes viewBuilder flag via __vb
        }
        var res = await evalStmts(node.stmts, cScope, true, !!(ca && ca.__viewBuilder));
        if (ca && ca.__viewBuilder) return res.__collected || (res.__implicitValue !== undefined ? [res.__implicitValue] : []);
        if (res && res.__signal === "return") return res.value;
        return res ? res.__implicitValue : undefined;
      };
    }
    if (node.type === "assign") {
      var rhs = await evalExpr(node.right, scope);
      if (node.op !== "=") {
        var curA = await evalExpr(node.left, scope);
        rhs = node.op === "+=" ? (Array.isArray(curA) ? curA.concat(rhs) : curA + rhs) : node.op === "-=" ? curA - rhs : node.op === "*=" ? curA * rhs : node.op === "/=" ? curA / rhs : curA % rhs;
      }
      return await assignTarget(node.left, rhs, scope);
    }
    if (node.type === "member") {
      var mo = await evalExpr(node.obj, scope);
      if (node.optional && (mo === null || mo === undefined)) return null;
      return await readMember(mo, node.name);
    }
    if (node.type === "index") {
      var io = await evalExpr(node.obj, scope);
      var ix = await evalExpr(node.idx, scope);
      if (io && io.__swiftDict) return io.entries.has(ix) ? io.entries.get(ix) : null;
      return io[ix];
    }
    if (node.type === "call") {
      var callee = await evalExpr(node.callee, scope);
      var ca = await evalCallArgs(node.args, scope);
      if (callee && callee.__swiftType) return await instantiateType(callee, ca.pos, ca.named);
      if (typeof callee === "function") return await callee({ __swiftArgs: true, pos: ca.pos, named: ca.named });
      throw swiftErr("Expression is not callable");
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
      if (args[i].label) named[args[i].label] = v;
      else pos.push(v);
    }
    return { pos: pos, named: named };
  }

  async function assignTarget(target, val, scope) {
    val = copyValue(val);
    if (target.type === "id") { setVar(scope, target.name, val); return val; }
    if (target.type === "member") {
      var o = await evalExpr(target.obj, scope);
      if (o && o.__swiftInstance) {
        if (o.fields[target.name] && o.fields[target.name].__swiftStateCell) { o.fields[target.name].set(val); onStateMutated(); return val; }
        o.fields[target.name] = val; return val;
      }
    }
    if (target.type === "index") {
      var io = await evalExpr(target.obj, scope);
      var ix = await evalExpr(target.idx, scope);
      if (io && io.__swiftDict) io.entries.set(ix, val);
      else io[ix] = val;
      return val;
    }
    return val;
  }

  async function evalConditions(conds, baseScope) {
    var s = newScope(baseScope);
    for (var i = 0; i < conds.length; i++) {
      var c = conds[i];
      if (c.kind === "optBind") {
        var v = await evalExpr(c.expr, s);
        if (v === null || v === undefined) return { ok: false, scope: s };
        s.vars[c.name] = v;
      } else {
        if (!(await evalExpr(c.expr, s))) return { ok: false, scope: s };
      }
    }
    return { ok: true, scope: s };
  }

  async function evalStmts(stmts, scope, allowImplicitReturn, collectViews) {
    var lastVal = undefined;
    var collected = [];
    var defers = [];
    var signal = null;
    try {
      for (var i = 0; i < stmts.length; i++) {
        var st = stmts[i];
        if (st.type === "defer") { defers.unshift(st.block); continue; }
        if (collectViews && st.type === "exprStmt") {
          var vv = await evalExpr(st.expr, scope);
          if (vv !== null && vv !== undefined) {
            if (Array.isArray(vv)) collected = collected.concat(vv);
            else collected.push(vv);
            lastVal = vv;
          }
          continue;
        }
        if (collectViews && st.type === "if") {
          var crV = await evalConditions(st.conds, scope);
          var branchRes = crV.ok ? await evalStmts(st.thenB, crV.scope, true, true) : (st.elseB ? await evalStmts(st.elseB, newScope(scope), true, true) : null);
          if (branchRes && branchRes.__collected) collected = collected.concat(branchRes.__collected);
          continue;
        }
        if (allowImplicitReturn && i === stmts.length - 1 && st.type === "exprStmt") {
          lastVal = await evalExpr(st.expr, scope);
          continue;
        }
        var r = await evalStmt(st, scope);
        if (r && r.__signal) { signal = r; break; }
      }
    } finally {
      for (var d = 0; d < defers.length; d++) await evalStmts(defers[d], scope, false, false);
    }
    if (collectViews) return { __collected: collected, __implicitValue: lastVal };
    if (signal) return signal;
    return { __implicitValue: lastVal };
  }

  async function evalStmt(st, scope) {
    if (!st || st.type === "noop") return null;
    if (++steps > MAX_STEPS) throw swiftErr("Maximum execution steps exceeded");
    if (st.type === "func") { scope.vars[st.name] = makeCallable(st, scope); return null; }
    if (st.type === "varDecl") {
      scope.vars[st.name] = st.init ? copyValue(await evalExpr(st.init, scope)) : null;
      return null;
    }
    if (st.type === "computedVar") {
      // Top-level computed var treated as property function
      return null;
    }
    if (st.type === "typeDecl") {
      var methods = {}, computed = {}, statics = {};
      st.members.methods.forEach(function (m) {
        if (m.isStatic) statics[m.name] = makeCallable(m, scope);
        else methods[m.name] = m;
      });
      for (var pi = 0; pi < st.members.props.length; pi++) {
        var p = st.members.props[pi];
        if (p.type === "computedVar") computed[p.name] = p;
        else if (p.isStatic && p.init) statics[p.name] = await evalExpr(p.init, scope);
      }
      types[st.name] = {
        __swiftType: true, name: st.name, isClass: st.isClass, superName: st.superName,
        props: st.members.props, methods: methods, computed: computed, inits: st.members.inits, statics: statics, scope: scope, attrs: st.attrs
      };
      return null;
    }
    if (st.type === "enumDecl") {
      var casesMap = {}, allList = [];
      for (var ci = 0; ci < st.cases.length; ci++) {
        var c = st.cases[ci];
        var rv = c.raw ? await evalExpr(c.raw, scope) : (st.inherit === "Int" ? ci : c.name);
        var caseObj = { __swiftEnumCase: true, enumName: st.name, caseName: c.name, rawValue: rv, associated: null };
        if (c.assoc && c.assoc.length) {
          casesMap[c.name] = function (ca) { return { __swiftEnumCase: true, enumName: st.name, caseName: c.name, rawValue: rv, associated: ca.pos }; };
        } else {
          casesMap[c.name] = caseObj;
          allList.push(caseObj);
        }
      }
      enums[st.name] = { __swiftEnumType: true, name: st.name, cases: casesMap, allCases: allList };
      return null;
    }
    if (st.type === "extensionDecl") {
      var extM = {}, extC = {};
      st.members.methods.forEach(function (m) { extM[m.name] = m; });
      st.members.props.forEach(function (p) { if (p.type === "computedVar") extC[p.name] = p; });
      if (types[st.name]) { Object.assign(types[st.name].methods, extM); Object.assign(types[st.name].computed, extC); }
      else extensions[st.name] = { methods: extM, computed: extC };
      return null;
    }
    if (st.type === "exprStmt") { await evalExpr(st.expr, scope); return null; }
    if (st.type === "return") return { __signal: "return", value: st.expr ? await evalExpr(st.expr, scope) : undefined };
    if (st.type === "break") return { __signal: "break" };
    if (st.type === "continue") return { __signal: "continue" };
    if (st.type === "throw") { throw await evalExpr(st.expr, scope); }
    if (st.type === "if") {
      var cr = await evalConditions(st.conds, scope);
      if (cr.ok) return await evalStmts(st.thenB, cr.scope, false);
      if (st.elseB) return await evalStmts(st.elseB, newScope(scope), false);
      return null;
    }
    if (st.type === "guard") {
      var gr = await evalConditions(st.conds, scope);
      if (!gr.ok) return await evalStmts(st.elseB, newScope(scope), false);
      // Expose unwrapped guard bindings in current scope!
      Object.assign(scope.vars, gr.scope.vars);
      return null;
    }
    if (st.type === "for") {
      var itVal = await evalExpr(st.iter, scope);
      var arr = [];
      if (itVal && itVal.__swiftRange) {
        var end = itVal.inclusive ? itVal.end : itVal.end - 1;
        for (var n = itVal.start; n <= end; n++) arr.push(n);
      } else if (itVal && itVal.__swiftSet) arr = Array.from(itVal.items);
      else if (itVal && itVal.__swiftDict) itVal.entries.forEach(function (v, k) { arr.push({ __swiftTuple: true, items: [{ label: null, value: k }, { label: null, value: v }] }); });
      else arr = Array.from(itVal || []);
      for (var k = 0; k < arr.length; k++) {
        var ls = newScope(scope);
        var el = arr[k];
        if (st.pat.tuple && el && el.__swiftTuple) st.pat.tuple.forEach(function (tn, idx) { if (tn !== "_") ls.vars[tn] = el.items[idx].value; });
        else if (st.pat.name !== "_") ls.vars[st.pat.name] = el;
        if (st.where && !(await evalExpr(st.where, ls))) continue;
        var fr = await evalStmts(st.block, ls, false);
        if (fr && fr.__signal === "return") return fr;
        if (fr && fr.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "while") {
      while (await evalExpr(st.cond, scope)) {
        var wr = await evalStmts(st.block, newScope(scope), false);
        if (wr && wr.__signal === "return") return wr;
        if (wr && wr.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "repeat") {
      do {
        var rr = await evalStmts(st.block, newScope(scope), false);
        if (rr && rr.__signal === "return") return rr;
        if (rr && rr.__signal === "break") break;
      } while (await evalExpr(st.cond, scope));
      return null;
    }
    if (st.type === "switch") {
      var tv = await evalExpr(st.target, scope);
      var def = null;
      for (var si = 0; si < st.arms.length; si++) {
        var arm = st.arms[si];
        if (arm.isDefault) { def = arm; continue; }
        var matched = false, armScope = newScope(scope);
        for (var pi2 = 0; pi2 < arm.pats.length; pi2++) {
          var p = arm.pats[pi2];
          if (p.enumCase && tv && tv.__swiftEnumCase && tv.caseName === p.enumCase) {
            matched = true;
            if (p.bindVars && tv.associated) p.bindVars.forEach(function (bn, bi) { armScope.vars[bn] = tv.associated[bi]; });
            break;
          } else if (p.expr) {
            var pv = await evalExpr(p.expr, scope);
            if (pv && pv.__swiftRange) {
              var max = pv.inclusive ? pv.end : pv.end - 1;
              if (tv >= pv.start && tv <= max) { matched = true; break; }
            } else if (pv === tv || (pv && pv.__swiftEnumCase && tv && tv.__swiftEnumCase && pv.caseName === tv.caseName)) { matched = true; break; }
          }
        }
        if (matched) {
          var sr = await evalStmts(arm.body, armScope, false);
          if (sr && sr.__signal === "return") return sr;
          return null;
        }
      }
      if (def) {
        var dr = await evalStmts(def.body, newScope(scope), false);
        if (dr && dr.__signal === "return") return dr;
      }
      return null;
    }
    if (st.type === "doCatch") {
      try {
        var dr2 = await evalStmts(st.doB, newScope(scope), false);
        if (dr2 && dr2.__signal) return dr2;
      } catch (err) {
        if (st.catches.length) {
          var cs = newScope(scope);
          cs.vars[st.catches[0].errVar] = err && err.message ? err.message : String(err);
          var cr2 = await evalStmts(st.catches[0].block, cs, false);
          if (cr2 && cr2.__signal) return cr2;
        }
      }
      return null;
    }
    return null;
  }

  return {
    registerType: function (n, def) { types[n] = def; },
    registerGlobal: function (n, val) { globalScope.vars[n] = val; },
    instantiate: instantiateType,
    readMember: readMember,
    callMember: callMember,
    fmtVal: fmtVal,
    evalBlockViews: async function (fn, arg) { return await fn({ __swiftArgs: true, pos: arg !== undefined ? [arg] : [], named: {}, __viewBuilder: true }); },
    run: async function () {
      var ordered = inputFiles.filter(function (f) { return /\.swift$/.test(f.name) && f.name !== "main.swift"; });
      var entry = inputFiles.find(function (f) { return f.name === "main.swift"; }) || inputFiles[0] || { name: "main.swift", content: source || "" };
      if (ordered.indexOf(entry) === -1) ordered.push(entry);
      for (var i = 0; i < ordered.length; i++) {
        var stmts = parseTokens(tokenize(ordered[i].content)).topLevel();
        await evalStmts(stmts, globalScope, false, false);
      }
      return globalScope;
    },
    getTypes: function () { return types; },
  };
}
`;

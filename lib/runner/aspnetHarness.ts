/**
 * Zero-network C# & ASP.NET Core (.NET 8/9 Minimal APIs, Controllers, DI, Middleware,
 * LINQ, Records & In-Memory EF Core DbContext) runner.
 * Shared by the browser Web Worker (lib/runner/runAspnet.ts) and scripts/verify-content.ts.
 *
 *   __cq_aspnet_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const ASPNET_RUNNER = String.raw`
function __cq_aspnet_run(inputFiles, source, tests) {
  function normPath(p) {
    var out = [];
    String(p || "").replace(/\\/g, "/").split("/").forEach(function (s) {
      if (!s || s === ".") return;
      if (s === "..") out.pop();
      else out.push(s);
    });
    return out.join("/");
  }

  var files = {};
  var orderedFiles = [];
  inputFiles.forEach(function (f) {
    var n = normPath(f.name);
    files[n] = f.content;
    orderedFiles.push({ name: n, content: f.content });
  });

  // ---------- Tokenizer ----------
  var KEYWORDS = {
    using:1, namespace:1, public:1, private:1, protected:1, internal:1, static:1, readonly:1, const:1,
    class:1, record:1, struct:1, interface:1, enum:1, void:1, var:1, async:1, await:1, new:1,
    return:1, if:1, else:1, switch:1, case:1, default:1, for:1, foreach:1, in:1, while:1, do:1,
    break:1, continue:1, try:1, catch:1, finally:1, throw:1, true:1, false:1, null:1,
    this:1, base:1, is:1, not:1, with:1, out:1, ref:1, override:1, virtual:1, get:1, set:1, init:1
  };

  function tokenize(src) {
    var tokens = [];
    var pos = 0, len = src.length, line = 1;
    while (pos < len) {
      var ch = src.charAt(pos);
      if (/\s/.test(ch)) { if (ch === "\n") line++; pos++; continue; }
      if (src.slice(pos, pos + 2) === "//") { while (pos < len && src.charAt(pos) !== "\n") pos++; continue; }
      if (src.slice(pos, pos + 2) === "/*") {
        var ce = src.indexOf("*/", pos + 2);
        var chunk = src.slice(pos, ce === -1 ? len : ce + 2);
        for (var ci = 0; ci < chunk.length; ci++) if (chunk.charAt(ci) === "\n") line++;
        pos = ce === -1 ? len : ce + 2;
        continue;
      }
      // Verbatim/Interpolated strings: $@"...", @"...", $"...", "..."
      var strKind = null, qLen = 1;
      if (src.slice(pos, pos + 3) === '$@"' || src.slice(pos, pos + 3) === '@$"') { strKind = "ivstr"; pos += 3; }
      else if (src.slice(pos, pos + 2) === '$"') { strKind = "istr"; pos += 2; }
      else if (src.slice(pos, pos + 2) === '@"') { strKind = "vstr"; pos += 2; }
      else if (ch === '"') { strKind = "str"; pos++; }

      if (strKind) {
        var s = "", sLine = line, isVerb = strKind === "vstr" || strKind === "ivstr";
        while (pos < len) {
          var c = src.charAt(pos);
          if (c === "\n") line++;
          if (isVerb) {
            if (c === '"' && src.charAt(pos + 1) === '"') { s += '"'; pos += 2; continue; }
            if (c === '"') { pos++; break; }
            s += c; pos++; continue;
          } else {
            if (c === "\\") {
              var nxt = src.charAt(pos + 1);
              if (nxt === "n") s += "\n";
              else if (nxt === "r") s += "\r";
              else if (nxt === "t") s += "\t";
              else s += nxt;
              pos += 2; continue;
            }
            if (c === '"') { pos++; break; }
            s += c; pos++; continue;
          }
        }
        tokens.push({ type: (strKind === "istr" || strKind === "ivstr") ? "istr" : "str", value: s, line: sLine });
        continue;
      }
      // Char literal 'a'
      if (ch === "'") {
        pos++;
        var cc = src.charAt(pos) === "\\" ? (pos++, src.charAt(pos++)) : src.charAt(pos++);
        if (src.charAt(pos) === "'") pos++;
        tokens.push({ type: "str", value: cc, line: line });
        continue;
      }
      // Numbers
      if (/[0-9]/.test(ch)) {
        var ns = pos;
        while (pos < len && /[0-9._]/.test(src.charAt(pos))) pos++;
        if (src.charAt(pos) === "m" || src.charAt(pos) === "M" || src.charAt(pos) === "f" || src.charAt(pos) === "d" || src.charAt(pos) === "L") pos++;
        var cleanN = src.slice(ns, pos).replace(/[_mfMdL]/g, "");
        tokens.push({ type: "num", value: cleanN.indexOf(".") !== -1 ? parseFloat(cleanN) : parseInt(cleanN, 10), line: line });
        continue;
      }
      // Identifiers & Keywords
      if (/[A-Za-z_@]/.test(ch)) {
        var is2 = pos;
        if (ch === "@") pos++;
        while (pos < len && /[A-Za-z0-9_]/.test(src.charAt(pos))) pos++;
        var word = src.slice(is2, pos);
        if (word.charAt(0) !== "@" && KEYWORDS[word]) tokens.push({ type: "kw", value: word, line: line });
        else tokens.push({ type: "id", value: word.replace(/^@/, ""), line: line });
        continue;
      }
      // Multi-char operators
      var s3 = src.slice(pos, pos + 3);
      if (s3 === "??=" || s3 === "...") { tokens.push({ type: "op", value: s3, line: line }); pos += 3; continue; }
      var s2 = src.slice(pos, pos + 2);
      if (["=>", "?.", "??", "&&", "||", "==", "!=", "<=", ">=", "++", "--", "+=", "-=", "*=", "/=", "%=", "::"].indexOf(s2) !== -1) {
        tokens.push({ type: "op", value: s2, line: line }); pos += 2; continue;
      }
      if ("+-*/%<>=!?:;,.(){}[]&|".indexOf(ch) !== -1) {
        tokens.push({ type: "op", value: ch, line: line }); pos++; continue;
      }
      var err = new SyntaxError("Unexpected character '" + ch + "' (line " + line + ")");
      err.__line = line;
      throw err;
    }
    return tokens;
  }

  // ---------- Parser ----------
  var PRIM_TYPES = { int:1, long:1, double:1, decimal:1, float:1, bool:1, string:1, char:1, object:1, dynamic:1, void:1, Task:1, ActionResult:1, IResult:1 };

  function parseTokens(tokens) {
    var i = 0;
    function peek(off) { return tokens[i + (off || 0)] || null; }
    function next() { return tokens[i++] || null; }
    function is(t, v) { var tk = peek(); return tk && tk.type === t && (v === undefined || tk.value === v); }
    function eat(t, v) { if (is(t, v)) return next(); return null; }
    function expect(t, v) {
      var tk = next();
      if (!tk || tk.type !== t || (v !== undefined && tk.value !== v)) {
        var ln = tk ? tk.line : (tokens.length ? tokens[tokens.length - 1].line : 1);
        var e = new SyntaxError("Expected " + (v || t) + " near '" + (tk ? tk.value : "EOF") + "' (line " + ln + ")");
        e.__line = ln;
        throw e;
      }
      return tk;
    }

    function readTypeExpr() {
      // Reads dotted + generic type expression e.g. List<string>, ActionResult<Todo?>, Dictionary<string, int>
      var base = next().value;
      while (eat("op", ".")) base += "." + next().value;
      var generics = [];
      if (is("op", "<")) {
        next();
        generics.push(readTypeExpr());
        while (eat("op", ",")) generics.push(readTypeExpr());
        expect("op", ">");
      }
      while (eat("op", "[")) expect("op", "]");
      eat("op", "?");
      return { base: base, generics: generics };
    }

    function looksLikeTypeBeforeIdent() {
      // Speculative check: does current position parse as Type + Identifier?
      var save = i;
      try {
        var tk = peek();
        if (!tk) return false;
        if (!(tk.type === "id" || (tk.type === "kw" && (tk.value === "void" || tk.value === "var")))) return false;
        readTypeExpr();
        var after = peek();
        var ok = !!(after && after.type === "id");
        i = save;
        return ok;
      } catch (e) {
        i = save;
        return false;
      }
    }

    function parseAttributes() {
      var attrs = [];
      while (is("op", "[")) {
        // Distinguish [Attribute] at declaration start from collection expression [1, 2]
        // At statement/member level, [ followed by identifier and ( or ] is an attribute
        var save = i;
        next();
        while (!is("op", "]") && peek()) {
          var aname = expect("id").value;
          var args = [];
          if (eat("op", "(")) {
            while (!is("op", ")")) {
              var named = null;
              if (is("id") && peek(1) && peek(1).type === "op" && peek(1).value === "=") {
                named = next().value; next();
              }
              args.push({ name: named, expr: parseExpr() });
              if (!eat("op", ",")) break;
            }
            expect("op", ")");
          }
          attrs.push({ name: aname, args: args });
          if (!eat("op", ",")) break;
        }
        expect("op", "]");
      }
      return attrs;
    }

    function parseParamList() {
      expect("op", "(");
      var params = [];
      while (!is("op", ")")) {
        var pAttrs = is("op", "[") ? parseAttributes() : [];
        eat("kw", "this");
        eat("kw", "out");
        eat("kw", "ref");
        var pType = null;
        if (peek() && (peek().type === "id" || (peek().type === "kw" && peek().value === "var")) && peek(1)) {
          if (looksLikeTypeBeforeIdent()) pType = readTypeExpr();
        }
        var pName = expect("id").value;
        var def = eat("op", "=") ? parseExpr() : null;
        params.push({ name: pName, type: pType, attrs: pAttrs, def: def });
        if (!eat("op", ",")) break;
      }
      expect("op", ")");
      return params;
    }

    function parseArgList() {
      expect("op", "(");
      var args = [];
      while (!is("op", ")")) {
        var outVar = null;
        if (eat("kw", "out")) {
          if (looksLikeTypeBeforeIdent()) readTypeExpr();
          outVar = expect("id").value;
          args.push({ outVar: outVar });
        } else {
          var named = null;
          if (is("id") && peek(1) && peek(1).type === "op" && peek(1).value === ":") {
            named = next().value; next();
          }
          args.push({ name: named, expr: parseExpr() });
        }
        if (!eat("op", ",")) break;
      }
      expect("op", ")");
      return args;
    }

    function parseBlock() {
      expect("op", "{");
      var out = [];
      while (peek() && !is("op", "}")) out.push(parseStmt());
      expect("op", "}");
      return out;
    }

    function parseStmt() {
      var tk = peek();
      if (!tk) return null;
      var line = tk.line;
      if (eat("op", ";")) return { kind: "empty", line: line };
      if (is("op", "{")) return { kind: "block", body: parseBlock(), line: line };

      if (eat("kw", "using")) {
        // using directive vs using var statement
        if (is("kw", "var") || looksLikeTypeBeforeIdent()) {
          // using var x = ...;
        } else {
          eat("kw", "static");
          while (peek() && !is("op", ";")) next();
          eat("op", ";");
          return { kind: "empty", line: line };
        }
      }
      if (eat("kw", "namespace")) {
        while (peek() && !is("op", ";") && !is("op", "{")) next();
        if (eat("op", ";")) return { kind: "empty", line: line };
        return { kind: "block", body: parseBlock(), line: line };
      }

      // Attributes on classes/records/enums/methods
      var attrs = [];
      if (is("op", "[") && peek(1) && peek(1).type === "id") {
        // Check if it looks like attribute: [AttrName] or [AttrName(...)]
        var saveA = i;
        try {
          attrs = parseAttributes();
        } catch (e) {
          i = saveA; attrs = [];
        }
      }

      // Modifiers
      var hasMods = false;
      var modSave = i;
      var mods = [];
      while (peek() && peek().type === "kw" && ["public","private","protected","internal","static","readonly","async","override","virtual","const"].indexOf(peek().value) !== -1) {
        mods.push(next().value);
        hasMods = true;
      }

      if (is("kw", "class") || is("kw", "record") || is("kw", "struct") || is("kw", "interface") || is("kw", "enum")) {
        return parseTypeDecl(mods, attrs, line);
      }

      // If async/static/const was a local variable or local function declaration:
      if (eat("kw", "var")) {
        var vname = expect("id").value;
        var vinit = eat("op", "=") ? parseExpr() : null;
        eat("op", ";");
        return { kind: "varDecl", name: vname, init: vinit, line: line };
      }

      // Typed local variable or local function: Todo item = ...; or IResult GetAll(...) { ... }
      if (looksLikeTypeBeforeIdent()) {
        var retType = readTypeExpr();
        var memName = expect("id").value;
        if (is("op", "(")) {
          var fparams = parseParamList();
          var fbody = is("op", "=>") ? (next(), [{ kind: "return", expr: parseExpr(), line: line }]) : parseBlock();
          if (fbody.length === 1 && fbody[0].kind === "return" && is("op", ";")) next();
          return { kind: "fnDecl", name: memName, params: fparams, body: fbody, isAsync: mods.indexOf("async") !== -1, line: line };
        }
        var dInit = eat("op", "=") ? parseExpr() : null;
        eat("op", ";");
        return { kind: "varDecl", name: memName, type: retType, init: dInit, line: line };
      }

      // If modifiers were unused (shouldn't happen for valid code), rewind
      if (hasMods && mods.length === 1 && mods[0] === "async") {
        i = modSave;
      }

      if (eat("kw", "if")) {
        expect("op", "(");
        var cond = parseExpr();
        expect("op", ")");
        var tb = is("op", "{") ? parseBlock() : [parseStmt()];
        var eb = eat("kw", "else") ? (is("op", "{") ? parseBlock() : [parseStmt()]) : null;
        return { kind: "if", cond: cond, thenB: tb, elseB: eb, line: line };
      }
      if (eat("kw", "while")) {
        expect("op", "("); var wc = parseExpr(); expect("op", ")");
        var wb = is("op", "{") ? parseBlock() : [parseStmt()];
        return { kind: "while", cond: wc, body: wb, line: line };
      }
      if (eat("kw", "for")) {
        expect("op", "(");
        var finit = !is("op", ";") ? parseStmtOrVar() : null;
        if (!finit || finit.kind !== "varDecl") eat("op", ";");
        var fcond = !is("op", ";") ? parseExpr() : null;
        expect("op", ";");
        var fupd = !is("op", ")") ? parseExpr() : null;
        expect("op", ")");
        var fb = is("op", "{") ? parseBlock() : [parseStmt()];
        return { kind: "for", init: finit, cond: fcond, upd: fupd, body: fb, line: line };
      }
      if (eat("kw", "foreach")) {
        expect("op", "(");
        if (is("kw", "var")) next();
        else if (looksLikeTypeBeforeIdent()) readTypeExpr();
        var itemVar = expect("id").value;
        expect("kw", "in");
        var srcExpr = parseExpr();
        expect("op", ")");
        var feb = is("op", "{") ? parseBlock() : [parseStmt()];
        return { kind: "foreach", itemVar: itemVar, src: srcExpr, body: feb, line: line };
      }
      if (eat("kw", "try")) {
        var trb = parseBlock();
        var catches = [];
        while (eat("kw", "catch")) {
          var cvar = null;
          if (eat("op", "(")) {
            readTypeExpr();
            if (is("id")) cvar = next().value;
            expect("op", ")");
          }
          catches.push({ varName: cvar, body: parseBlock() });
        }
        var finb = eat("kw", "finally") ? parseBlock() : null;
        return { kind: "try", tryBody: trb, catches: catches, finBody: finb, line: line };
      }
      if (eat("kw", "throw")) { var tex = parseExpr(); eat("op", ";"); return { kind: "throw", expr: tex, line: line }; }
      if (eat("kw", "return")) { var rex = is("op", ";") ? null : parseExpr(); eat("op", ";"); return { kind: "return", expr: rex, line: line }; }
      if (eat("kw", "break")) { eat("op", ";"); return { kind: "break", line: line }; }
      if (eat("kw", "continue")) { eat("op", ";"); return { kind: "continue", line: line }; }

      var ex = parseExpr();
      eat("op", ";");
      return { kind: "expr", expr: ex, line: line };
    }

    function parseStmtOrVar() {
      if (eat("kw", "var")) {
        var vn = expect("id").value;
        var vi = eat("op", "=") ? parseExpr() : null;
        eat("op", ";");
        return { kind: "varDecl", name: vn, init: vi };
      }
      if (looksLikeTypeBeforeIdent()) {
        readTypeExpr();
        var vn2 = expect("id").value;
        var vi2 = eat("op", "=") ? parseExpr() : null;
        eat("op", ";");
        return { kind: "varDecl", name: vn2, init: vi2 };
      }
      return { kind: "expr", expr: parseExpr() };
    }

    function parseTypeDecl(mods, attrs, line) {
      var kind = next().value; // class | record | struct | interface | enum
      if (kind === "record" && (is("kw", "class") || is("kw", "struct"))) next();
      var name = expect("id").value;
      if (is("op", "<")) { while (peek() && !is("op", ">")) next(); expect("op", ">"); }
      var primaryParams = is("op", "(") ? parseParamList() : null;
      var bases = [];
      if (eat("op", ":")) {
        bases.push(readTypeExpr().base);
        while (eat("op", ",")) bases.push(readTypeExpr().base);
      }
      if (eat("op", ";")) {
        return { kind: "typeDecl", declKind: kind, name: name, primaryParams: primaryParams, bases: bases, attrs: attrs, props: [], methods: [], ctors: [], enumMembers: [], line: line };
      }
      expect("op", "{");
      var props = [], methods = [], ctors = [], enumMembers = [];
      if (kind === "enum") {
        while (peek() && !is("op", "}")) {
          var en = expect("id").value;
          var ev = eat("op", "=") ? parseExpr() : null;
          enumMembers.push({ name: en, expr: ev });
          if (!eat("op", ",")) break;
        }
        expect("op", "}");
        return { kind: "typeDecl", declKind: kind, name: name, primaryParams: null, bases: bases, attrs: attrs, props: [], methods: [], ctors: [], enumMembers: enumMembers, line: line };
      }
      while (peek() && !is("op", "}")) {
        var mAttrs = is("op", "[") ? parseAttributes() : [];
        var mMods = [];
        while (peek() && peek().type === "kw" && ["public","private","protected","internal","static","readonly","async","override","virtual","const","new"].indexOf(peek().value) !== -1) {
          mMods.push(next().value);
        }
        // Constructor? Name(...)
        if (is("id", name) && peek(1) && peek(1).type === "op" && peek(1).value === "(") {
          next();
          var cparams = parseParamList();
          if (eat("op", ":")) { expect("kw", "base"); parseArgList(); }
          var cbody = parseBlock();
          ctors.push({ params: cparams, body: cbody });
          continue;
        }
        var mType = readTypeExpr();
        var mName = expect("id").value;
        if (is("op", "<")) { while (peek() && !is("op", ">")) next(); expect("op", ">"); }
        if (is("op", "(")) {
          var mp = parseParamList();
          var mb = is("op", ";") ? (next(), []) : is("op", "=>") ? (next(), [{ kind: "return", expr: parseExpr() }]) : parseBlock();
          if (is("op", ";")) next();
          methods.push({ name: mName, retType: mType, params: mp, body: mb, attrs: mAttrs, isStatic: mMods.indexOf("static") !== -1, isAsync: mMods.indexOf("async") !== -1 });
        } else if (is("op", "{")) {
          next();
          while (peek() && !is("op", "}")) next();
          expect("op", "}");
          var pInit = eat("op", "=") ? (function () { var ex = parseExpr(); eat("op", ";"); return ex; })() : null;
          props.push({ name: mName, type: mType, attrs: mAttrs, init: pInit, isStatic: mMods.indexOf("static") !== -1 });
        } else if (eat("op", "=>")) {
          var gExpr = parseExpr(); eat("op", ";");
          methods.push({ name: "get_" + mName, computedProp: mName, params: [], body: [{ kind: "return", expr: gExpr }] });
        } else {
          var fInit = eat("op", "=") ? parseExpr() : null;
          eat("op", ";");
          props.push({ name: mName, type: mType, attrs: mAttrs, init: fInit, isStatic: mMods.indexOf("static") !== -1 });
        }
      }
      expect("op", "}");
      return { kind: "typeDecl", declKind: kind, name: name, primaryParams: primaryParams, bases: bases, attrs: attrs, props: props, methods: methods, ctors: ctors, enumMembers: enumMembers, line: line };
    }

    function parseExpr() { return parseLambdaOrAssign(); }

    function isLambdaStart() {
      var save = i;
      eat("kw", "async");
      if (is("id") && peek(1) && peek(1).type === "op" && peek(1).value === "=>") { i = save; return true; }
      if (!is("op", "(")) { i = save; return false; }
      next();
      var depth = 1;
      while (peek() && depth > 0) {
        if (is("op", "(")) depth++;
        else if (is("op", ")")) depth--;
        next();
      }
      var res = is("op", "=>");
      i = save;
      return res;
    }

    function parseLambdaOrAssign() {
      if (isLambdaStart()) {
        var isAsync = !!eat("kw", "async");
        var params = [];
        if (is("id")) {
          params.push({ name: next().value });
        } else {
          expect("op", "(");
          while (!is("op", ")")) {
            var pt = looksLikeTypeBeforeIdent() ? readTypeExpr() : null;
            params.push({ name: expect("id").value, type: pt });
            if (!eat("op", ",")) break;
          }
          expect("op", ")");
        }
        expect("op", "=>");
        if (is("op", "{")) {
          return { kind: "lambda", params: params, body: parseBlock(), isAsync: isAsync };
        }
        return { kind: "lambda", params: params, expr: parseLambdaOrAssign(), isAsync: isAsync };
      }
      var left = parseTernary();
      var tk = peek();
      if (tk && tk.type === "op" && ["=","+=","-=","*=","/=","%=","??="].indexOf(tk.value) !== -1) {
        next();
        var right = parseLambdaOrAssign();
        return { kind: "assign", op: tk.value, left: left, right: right };
      }
      return left;
    }

    function parseTernary() {
      var c = parseNullish();
      if (eat("op", "?")) {
        var t = parseExpr(); expect("op", ":"); var f = parseTernary();
        return { kind: "ternary", cond: c, t: t, f: f };
      }
      return c;
    }
    function parseNullish() {
      var e = parseOr();
      while (eat("op", "??")) e = { kind: "bin", op: "??", left: e, right: parseOr() };
      return e;
    }
    function parseOr() {
      var e = parseAnd();
      while (eat("op", "||")) e = { kind: "bin", op: "||", left: e, right: parseAnd() };
      return e;
    }
    function parseAnd() {
      var e = parseEq();
      while (eat("op", "&&")) e = { kind: "bin", op: "&&", left: e, right: parseEq() };
      return e;
    }
    function parseEq() {
      var e = parseRel();
      while (peek() && ((peek().type === "op" && ["==","!="].indexOf(peek().value) !== -1) || is("kw", "is"))) {
        if (eat("kw", "is")) {
          var neg = !!eat("kw", "not");
          if (eat("kw", "null")) e = { kind: "isNull", left: e, neg: neg };
          else { var tname = expect("id").value; e = { kind: "isType", left: e, typeName: tname, neg: neg }; }
        } else {
          var op = next().value;
          e = { kind: "bin", op: op, left: e, right: parseRel() };
        }
      }
      return e;
    }
    function parseRel() {
      var e = parseAdd();
      while (peek() && peek().type === "op" && ["<",">","<=",">="].indexOf(peek().value) !== -1) {
        var op = next().value; e = { kind: "bin", op: op, left: e, right: parseAdd() };
      }
      return e;
    }
    function parseAdd() {
      var e = parseMul();
      while (peek() && peek().type === "op" && ["+","-"].indexOf(peek().value) !== -1) {
        var op = next().value; e = { kind: "bin", op: op, left: e, right: parseMul() };
      }
      return e;
    }
    function parseMul() {
      var e = parseUnary();
      while (peek() && peek().type === "op" && ["*","/","%"].indexOf(peek().value) !== -1) {
        var op = next().value; e = { kind: "bin", op: op, left: e, right: parseUnary() };
      }
      return e;
    }
    function parseUnary() {
      if (eat("kw", "await")) return { kind: "await", expr: parseUnary() };
      if (eat("op", "!")) return { kind: "unary", op: "!", expr: parseUnary() };
      if (eat("op", "-")) return { kind: "unary", op: "-", expr: parseUnary() };
      if (eat("op", "++")) return { kind: "inc", prefix: true, delta: 1, expr: parseUnary() };
      if (eat("op", "--")) return { kind: "inc", prefix: true, delta: -1, expr: parseUnary() };
      if (is("op", "(") && peek(1) && (peek(1).type === "id" && PRIM_TYPES[peek(1).value]) && peek(2) && peek(2).type === "op" && peek(2).value === ")") {
        next(); var ct = next().value; next();
        return { kind: "cast", to: ct, expr: parseUnary() };
      }
      return parsePostfix();
    }

    function parsePostfix() {
      var e = parsePrimary();
      while (peek()) {
        if (is("op", "<")) {
          // Generic method call like services.AddSingleton<ITodo, Todo>() or MapGet<Todo>(...)
          var save = i;
          try {
            next();
            var targs = [readTypeExpr()];
            while (eat("op", ",")) targs.push(readTypeExpr());
            expect("op", ">");
            if (is("op", "(")) {
              var cargs = parseArgList();
              if (e.kind === "member") e = { kind: "call", callee: e, targs: targs, args: cargs };
              else e = { kind: "call", callee: e, targs: targs, args: cargs };
              continue;
            }
          } catch (err) {}
          i = save; break;
        } else if (is("op", "(")) {
          e = { kind: "call", callee: e, args: parseArgList(), targs: [] };
        } else if (eat("op", ".") || eat("op", "?.")) {
          var ns = tokens[i - 1].value === "?.";
          var mem = expect("id").value;
          e = { kind: "member", target: e, name: mem, nullsafe: ns };
        } else if (eat("op", "[")) {
          var k = parseExpr(); expect("op", "]");
          e = { kind: "index", target: e, key: k };
        } else if (eat("kw", "with")) {
          expect("op", "{");
          var inits = [];
          while (!is("op", "}")) {
            var fn = expect("id").value; expect("op", "=");
            inits.push({ name: fn, expr: parseExpr() });
            if (!eat("op", ",")) break;
          }
          expect("op", "}");
          e = { kind: "with", target: e, inits: inits };
        } else if (eat("op", "++")) {
          e = { kind: "inc", prefix: false, delta: 1, expr: e };
        } else if (eat("op", "--")) {
          e = { kind: "inc", prefix: false, delta: -1, expr: e };
        } else if (eat("op", "!")) {
          // null-forgiving operator x!
        } else break;
      }
      return e;
    }

    function parseObjectInit() {
      expect("op", "{");
      var props = [], listItems = [];
      var isDict = false, isPropInit = false;
      while (!is("op", "}")) {
        if (is("op", "[")) {
          isDict = true; next(); var dk = parseExpr(); expect("op", "]"); expect("op", "=");
          listItems.push({ key: dk, expr: parseExpr() });
        } else if (is("id") && peek(1) && peek(1).type === "op" && peek(1).value === "=") {
          isPropInit = true;
          var pn = next().value; next();
          props.push({ name: pn, expr: parseExpr() });
        } else {
          listItems.push({ expr: parseExpr() });
        }
        if (!eat("op", ",")) break;
      }
      expect("op", "}");
      return { isDict: isDict, isPropInit: isPropInit, props: props, listItems: listItems };
    }

    function parsePrimary() {
      var tk = peek();
      if (!tk) throw new SyntaxError("Unexpected end of file");
      if (tk.type === "num") { next(); return { kind: "lit", value: tk.value }; }
      if (tk.type === "str") { next(); return { kind: "lit", value: tk.value }; }
      if (tk.type === "istr") { next(); return { kind: "istr", value: tk.value }; }
      if (eat("kw", "true")) return { kind: "lit", value: true };
      if (eat("kw", "false")) return { kind: "lit", value: false };
      if (eat("kw", "null")) return { kind: "lit", value: null };
      if (eat("kw", "this")) return { kind: "id", name: "this" };
      if (eat("kw", "default")) return { kind: "lit", value: null };

      if (eat("op", "[")) {
        var elems = [];
        while (!is("op", "]")) {
          elems.push(parseExpr());
          if (!eat("op", ",")) break;
        }
        expect("op", "]");
        return { kind: "listLit", items: elems };
      }

      if (eat("kw", "new")) {
        // Target-typed new() or anonymous new { a = 1 } or new Type<T>(args) { ... }
        if (is("op", "(")) {
          var targs = parseArgList();
          var tinit = is("op", "{") ? parseObjectInit() : null;
          return { kind: "new", type: { base: "__infer", generics: [] }, args: targs, init: tinit };
        }
        if (is("op", "{")) {
          return { kind: "new", type: { base: "__anon", generics: [] }, args: [], init: parseObjectInit() };
        }
        var nt = readTypeExpr();
        var nargs = is("op", "(") ? parseArgList() : [];
        var ninit = is("op", "{") ? parseObjectInit() : null;
        return { kind: "new", type: nt, args: nargs, init: ninit };
      }

      if (eat("op", "(")) {
        var inner = parseExpr();
        expect("op", ")");
        return inner;
      }

      if (tk.type === "id") {
        next();
        return { kind: "id", name: tk.value };
      }

      var e = new SyntaxError("Unexpected token '" + tk.value + "' (line " + tk.line + ")");
      e.__line = tk.line;
      throw e;
    }

    var stmts = [];
    while (peek()) {
      var s = parseStmt();
      if (s) stmts.push(s);
    }
    return stmts;
  }

  // ---------- Runtime Execution Engine ----------
  var logs = [];
  var typesMap = {};
  var rootScope = {};
  var globalFns = {};

  var ReturnSig = function (v) { this.val = v; };
  var BreakSig = function () {};
  var ContinueSig = function () {};
  var ThrowSig = function (ex) { this.ex = ex; };

  function csStr(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "boolean") return v ? "True" : "False";
    if (v && v.__csEnum) return v.name;
    if (v && v.__csObj) return JSON.stringify(toPlain(v));
    if (Array.isArray(v)) return JSON.stringify(v.map(toPlain));
    return String(v);
  }

  function toPlain(v) {
    if (v === null || v === undefined || typeof v !== "object") return v;
    if (v.__csEnum) return v.name;
    if (v.__csDict) {
      var o = {}; v.map.forEach(function (val, k) { o[String(k)] = toPlain(val); }); return o;
    }
    if (v.__csDbSet) return v._rows.map(toPlain);
    if (v.__csObj) {
      var res = {};
      Object.keys(v.props).forEach(function (k) { res[k] = toPlain(v.props[k]); });
      return res;
    }
    if (Array.isArray(v)) return v.map(toPlain);
    var plain = {};
    Object.keys(v).forEach(function (k) { if (k.indexOf("__") !== 0) plain[k] = toPlain(v[k]); });
    return plain;
  }

  function toCamelJson(v) {
    var p = toPlain(v);
    if (Array.isArray(p)) return p.map(toCamelJson);
    if (p && typeof p === "object") {
      var o = {};
      Object.keys(p).forEach(function (k) {
        var ck = k.charAt(0).toLowerCase() + k.slice(1);
        o[ck] = toCamelJson(p[k]);
      });
      return o;
    }
    return p;
  }

  function csDictWrap(entries) {
    var m = new Map();
    if (entries) entries.forEach(function (e) { m.set(e[0], e[1]); });
    return { __csDict: true, map: m };
  }

  function makeDbSet(modelName) {
    var rows = [];
    var nextId = 1;
    var dbSet = {
      __csDbSet: true,
      _modelName: modelName,
      _rows: rows,
      Add: function (item) {
        if (item && item.__csObj && (!item.props.Id || item.props.Id === 0)) {
          item.props.Id = nextId++;
        }
        rows.push(item);
        return item;
      },
      Find: function (id) {
        for (var i = 0; i < rows.length; i++) if (rows[i].props && rows[i].props.Id === id) return rows[i];
        return null;
      },
      Remove: function (item) {
        var idx = rows.indexOf(item);
        if (idx !== -1) rows.splice(idx, 1);
      },
      Where: function (fn) { return rows.filter(fn); },
      Select: function (fn) { return rows.map(fn); },
      OrderBy: function (fn) { return rows.slice().sort(function (a, b) { var va = fn(a), vb = fn(b); return va < vb ? -1 : va > vb ? 1 : 0; }); },
      FirstOrDefault: function (fn) { if (!fn) return rows[0] || null; for (var i = 0; i < rows.length; i++) if (fn(rows[i])) return rows[i]; return null; },
      Any: function (fn) { return fn ? rows.some(fn) : rows.length > 0; },
      Count: function (fn) { return fn ? rows.filter(fn).length : rows.length; },
      ToList: function () { return rows.slice(); },
    };
    return dbSet;
  }

  // ---- ASP.NET Core Hosting State ----
  var diRegistrations = {}; // typeName -> { implName, lifetime, instance }
  var scopedCache = {};
  var middlewares = [];
  var routes = []; // { method, pattern, regex, paramNames, handler }
  var controllersMapped = false;

  function resolveService(typeName, reqScoped) {
    var reg = diRegistrations[typeName];
    if (!reg) return null;
    if (reg.lifetime === "singleton") {
      if (!reg.instance) reg.instance = instantiateType(reg.implName, [], null, reqScoped);
      return reg.instance;
    }
    if (reg.lifetime === "scoped" && reqScoped) {
      if (!reqScoped[typeName]) reqScoped[typeName] = instantiateType(reg.implName, [], null, reqScoped);
      return reqScoped[typeName];
    }
    return instantiateType(reg.implName, [], null, reqScoped);
  }

  function makeResultsObj(status, body, contentType, headers) {
    return {
      __isResult: true,
      status: status,
      body: body === undefined ? null : body,
      contentType: contentType || (typeof body === "string" ? "text/plain; charset=utf-8" : "application/json"),
      headers: headers || {},
    };
  }

  var ResultsStatic = {
    Ok: function (v) { return makeResultsObj(200, v); },
    Created: function (uri, v) { return makeResultsObj(201, v, "application/json", { location: uri }); },
    NoContent: function () { return makeResultsObj(204, ""); },
    NotFound: function (v) { return makeResultsObj(404, v || "Not Found"); },
    BadRequest: function (v) { return makeResultsObj(400, v || "Bad Request"); },
    Json: function (v, statusCode) { return makeResultsObj(statusCode || 200, v, "application/json"); },
    Content: function (text, contentType) { return makeResultsObj(200, String(text || ""), contentType || "text/plain; charset=utf-8"); },
    StatusCode: function (c) { return makeResultsObj(c, ""); },
  };

  function bindBodyToType(typeName, rawJsonObj) {
    var td = typesMap[typeName];
    if (!td || !rawJsonObj || typeof rawJsonObj !== "object") return rawJsonObj;
    // Match JSON keys case-insensitively to record/class params & properties
    var lookup = {};
    Object.keys(rawJsonObj).forEach(function (k) { lookup[k.toLowerCase()] = rawJsonObj[k]; });
    var args = (td.primaryParams || []).map(function (p) {
      var lk = p.name.toLowerCase();
      return lk in lookup ? lookup[lk] : undefined;
    });
    var inst = instantiateType(typeName, args, null, null);
    (td.props || []).forEach(function (pr) {
      var lk = pr.name.toLowerCase();
      if (lk in lookup) inst.props[pr.name] = lookup[lk];
    });
    return inst;
  }

  function validateModel(inst) {
    var errors = {};
    if (!inst || !inst.__csObj || !inst.typeDef) return errors;
    (inst.typeDef.props || []).forEach(function (pr) {
      var val = inst.props[pr.name];
      (pr.attrs || []).forEach(function (at) {
        if (at.name === "Required" && (val === null || val === undefined || String(val).trim() === "")) {
          errors[pr.name] = pr.name + " is required.";
        }
        if (at.name === "StringLength") {
          var max = evalAstExpr(at.args[0].expr, rootScope);
          var minArg = at.args.filter(function (a) { return a.name === "MinimumLength"; })[0];
          var min = minArg ? evalAstExpr(minArg.expr, rootScope) : 0;
          var sLen = val ? String(val).length : 0;
          if (sLen < min || sLen > max) errors[pr.name] = pr.name + " length must be between " + min + " and " + max + ".";
        }
        if (at.name === "Range") {
          var mn = evalAstExpr(at.args[0].expr, rootScope), mx = evalAstExpr(at.args[1].expr, rootScope);
          if (Number(val) < mn || Number(val) > mx) errors[pr.name] = pr.name + " must be between " + mn + " and " + mx + ".";
        }
        if (at.name === "EmailAddress" && (!val || String(val).indexOf("@") === -1)) {
          errors[pr.name] = pr.name + " must be a valid email.";
        }
      });
    });
    return errors;
  }

  function compileRoutePattern(pat) {
    var norm = "/" + String(pat || "").replace(/^\/+/, "");
    var paramNames = [];
    var rxStr = "^" + norm.replace(/\{([A-Za-z_]\w*)(?::[^}]+)?\}/g, function (_, p) {
      paramNames.push(p);
      return "([^/]+)";
    }) + "$";
    return { pattern: norm, regex: new RegExp(rxStr, "i"), paramNames: paramNames };
  }

  function makeRouteBuilder(prefix) {
    function reg(method, pat, handler) {
      var full = prefix ? prefix.replace(/\/+$/, "") + "/" + pat.replace(/^\/+/, "") : pat;
      if (full.length > 1) full = full.replace(/\/+$/, "");
      if (!full) full = "/";
      var comp = compileRoutePattern(full);
      routes.push({ method: method.toUpperCase(), pattern: comp.pattern, regex: comp.regex, paramNames: comp.paramNames, handler: handler });
      return builderApi;
    }
    var builderApi = {
      MapGet: function (p, h) { return reg("GET", p, h); },
      MapPost: function (p, h) { return reg("POST", p, h); },
      MapPut: function (p, h) { return reg("PUT", p, h); },
      MapDelete: function (p, h) { return reg("DELETE", p, h); },
      MapPatch: function (p, h) { return reg("PATCH", p, h); },
      MapGroup: function (sub) { return makeRouteBuilder((prefix || "") + "/" + sub.replace(/^\//, "")); },
      Services: null,
      Use: function (mw) { middlewares.push(mw); return builderApi; },
      MapControllers: function () { controllersMapped = true; return builderApi; },
      Run: function () { return builderApi; },
    };
    return builderApi;
  }

  var servicesObj = {
    AddSingleton: function (a1, a2) {
      if (a1 && a1.__csObj) { diRegistrations[a1.typeDef.name] = { implName: a1.typeDef.name, lifetime: "singleton", instance: a1 }; return servicesObj; }
      return servicesObj;
    },
    _registerGeneric: function (lifetime, targs, args) {
      if (args && args.length === 1 && args[0]) {
        diRegistrations[targs[0].base] = { implName: targs[0].base, lifetime: lifetime, instance: args[0] };
      } else if (targs.length === 1) {
        diRegistrations[targs[0].base] = { implName: targs[0].base, lifetime: lifetime, instance: null };
      } else if (targs.length >= 2) {
        diRegistrations[targs[0].base] = { implName: targs[1].base, lifetime: lifetime, instance: null };
      }
      return servicesObj;
    },
    AddControllers: function () { return servicesObj; },
    AddEndpointsApiExplorer: function () { return servicesObj; },
  };

  var webAppBuilder = {
    Services: servicesObj,
    Build: function () {
      var app = makeRouteBuilder("");
      app.Services = { GetService: function (t) { return resolveService(t, null); } };
      return app;
    },
  };

  var ConsoleStatic = {
    WriteLine: function () {
      var msg = arguments.length === 0 ? "" : csStr(arguments[0]);
      logs.push(msg);
    },
    Write: function (v) {
      if (logs.length === 0) logs.push(csStr(v));
      else logs[logs.length - 1] += csStr(v);
    },
  };

  rootScope["Console"] = ConsoleStatic;
  rootScope["Results"] = ResultsStatic;
  rootScope["WebApplication"] = { CreateBuilder: function () { return webAppBuilder; } };
  rootScope["Task"] = { CompletedTask: Promise.resolve(), FromResult: function (v) { return Promise.resolve(v); } };
  rootScope["Math"] = { Abs: Math.abs, Round: Math.round, Max: Math.max, Min: Math.min, Floor: Math.floor, Ceiling: Math.ceil };
  rootScope["Enumerable"] = {
    Range: function (start, count) { var out = []; for (var k = 0; k < count; k++) out.push(start + k); return out; },
  };

  function instantiateType(typeName, args, initAst, reqScoped, callerScope) {
    var evalSc = callerScope || rootScope;
    if (typeName === "List") return [];
    if (typeName === "Dictionary") return csDictWrap();
    if (typeName === "__anon") {
      var ao = { __csObj: true, typeDef: { name: "Anonymous", props: [], methods: [] }, props: {} };
      if (initAst) {
        (initAst.listItems || []).forEach(function (it) {
          if (it.expr && it.expr.kind === "id") ao.props[it.expr.name] = evalAstExpr(it.expr, evalSc);
        });
        (initAst.props || []).forEach(function (pr) { ao.props[pr.name] = evalAstExpr(pr.expr, evalSc); });
      }
      return ao;
    }
    var td = typesMap[typeName];
    if (!td) throw new Error("Type '" + typeName + "' not found");
    var inst = { __csObj: true, typeDef: td, props: {} };

    td._staticProps = td._staticProps || {};
    var isDbCtx = td.bases && td.bases.indexOf("DbContext") !== -1;
    (td.props || []).forEach(function (pr) {
      if (pr.isStatic) {
        if (!(pr.name in td._staticProps)) {
          td._staticProps[pr.name] = pr.init ? evalAstExpr(pr.init, rootScope) : defaultValFor(pr.type);
        }
        Object.defineProperty(inst.props, pr.name, {
          enumerable: true,
          get: function () { return td._staticProps[pr.name]; },
          set: function (v) { td._staticProps[pr.name] = v; },
        });
      } else if (isDbCtx && pr.type && pr.type.base === "DbSet" && pr.type.generics[0]) {
        inst.props[pr.name] = makeDbSet(pr.type.generics[0].base);
      } else {
        inst.props[pr.name] = pr.init ? evalAstExpr(pr.init, rootScope) : defaultValFor(pr.type);
      }
    });

    if (td.primaryParams) {
      for (var pi = 0; pi < td.primaryParams.length; pi++) {
        var pp = td.primaryParams[pi];
        inst.props[pp.name] = args[pi] !== undefined ? args[pi] : (pp.def ? evalAstExpr(pp.def, rootScope) : null);
      }
    }

    if (td.ctors && td.ctors.length) {
      var ctor = td.ctors[0];
      var cScope = Object.assign(Object.create(rootScope), { this: inst });
      for (var ci = 0; ci < ctor.params.length; ci++) {
        var cp = ctor.params[ci];
        if (args[ci] !== undefined) {
          cScope[cp.name] = args[ci];
        } else if (cp.type && resolveService(cp.type.base, reqScoped)) {
          cScope[cp.name] = resolveService(cp.type.base, reqScoped);
        } else {
          cScope[cp.name] = cp.def ? evalAstExpr(cp.def, rootScope) : null;
        }
      }
      execBlockSync(ctor.body, cScope, inst, true);
    }

    if (initAst && initAst.props) {
      initAst.props.forEach(function (pr) {
        inst.props[pr.name] = evalAstExpr(pr.expr, evalSc);
      });
    }
    if (isDbCtx) {
      inst.SaveChanges = function () { return 1; };
      inst.SaveChangesAsync = function () { return Promise.resolve(1); };
      inst.Set = function (tName) {
        var found = null;
        Object.keys(inst.props).forEach(function (pk) {
          if (inst.props[pk] && inst.props[pk].__csDbSet && inst.props[pk]._modelName === tName) found = inst.props[pk];
        });
        return found || makeDbSet(tName);
      };
    }
    return inst;
  }

  function defaultValFor(t) {
    if (!t) return null;
    if (t.base === "int" || t.base === "double" || t.base === "decimal" || t.base === "float") return 0;
    if (t.base === "bool") return false;
    if (t.base === "List") return [];
    return null;
  }

  function callMember(target, memName, args, targs) {
    if (target === null || target === undefined) throw new Error("NullReferenceException accessing " + memName);
    if (memName === "ToString") return csStr(target);
    // String methods
    if (typeof target === "string") {
      if (memName === "Trim") return target.trim();
      if (memName === "ToUpper") return target.toUpperCase();
      if (memName === "ToLower") return target.toLowerCase();
      if (memName === "Contains") return target.indexOf(args[0]) !== -1;
      if (memName === "StartsWith") return target.indexOf(args[0]) === 0;
      if (memName === "EndsWith") return target.slice(-args[0].length) === args[0];
      if (memName === "Replace") return target.split(args[0]).join(args[1]);
      if (memName === "Split") return target.split(args[0]);
      if (memName === "Substring") return args.length > 1 ? target.substr(args[0], args[1]) : target.slice(args[0]);
    }
    // Array / List & LINQ methods
    if (Array.isArray(target)) {
      if (memName === "Add") { target.push(args[0]); return undefined; }
      if (memName === "Remove") { var idx = target.indexOf(args[0]); if (idx !== -1) { target.splice(idx, 1); return true; } return false; }
      if (memName === "RemoveAll") {
        var before = target.length;
        for (var ri = target.length - 1; ri >= 0; ri--) if (args[0](target[ri])) target.splice(ri, 1);
        return before - target.length;
      }
      if (memName === "Clear") { target.length = 0; return undefined; }
      if (memName === "Contains") return target.indexOf(args[0]) !== -1;
      if (memName === "Find" || memName === "FirstOrDefault") {
        if (!args[0]) return target[0] !== undefined ? target[0] : null;
        for (var fi = 0; fi < target.length; fi++) if (args[0](target[fi])) return target[fi];
        return null;
      }
      if (memName === "First") {
        var found = args[0] ? target.find(args[0]) : target[0];
        if (found === undefined) throw new Error("Sequence contains no matching element");
        return found;
      }
      if (memName === "Where") return target.filter(args[0]);
      if (memName === "Select") return target.map(args[0]);
      if (memName === "OrderBy") return target.slice().sort(function (a, b) { var va = args[0](a), vb = args[0](b); return va < vb ? -1 : va > vb ? 1 : 0; });
      if (memName === "OrderByDescending") return target.slice().sort(function (a, b) { var va = args[0](a), vb = args[0](b); return va > vb ? -1 : va < vb ? 1 : 0; });
      if (memName === "Any") return args[0] ? target.some(args[0]) : target.length > 0;
      if (memName === "All") return target.every(args[0]);
      if (memName === "Count") return args[0] ? target.filter(args[0]).length : target.length;
      if (memName === "Sum") return target.reduce(function (acc, x) { return acc + Number(args[0] ? args[0](x) : x); }, 0);
      if (memName === "Average") return target.length ? callMember(target, "Sum", args) / target.length : 0;
      if (memName === "Take") return target.slice(0, args[0]);
      if (memName === "Skip") return target.slice(args[0]);
      if (memName === "ToList" || memName === "ToArray") return target.slice();
    }
    // Dictionary methods
    if (target.__csDict) {
      if (memName === "ContainsKey") return target.map.has(args[0]);
      if (memName === "Add") { target.map.set(args[0], args[1]); return undefined; }
      if (memName === "Remove") return target.map.delete(args[0]);
    }
    // services.AddSingleton<I, T>() etc.
    if (target === servicesObj) {
      if (memName === "AddSingleton") return servicesObj._registerGeneric("singleton", targs || [], args);
      if (memName === "AddScoped") return servicesObj._registerGeneric("scoped", targs || [], args);
      if (memName === "AddTransient") return servicesObj._registerGeneric("transient", targs || [], args);
      if (memName === "AddDbContext" && targs && targs[0]) {
        diRegistrations[targs[0].base] = { implName: targs[0].base, lifetime: "singleton", instance: null };
        return servicesObj;
      }
    }
    // static string helpers
    if (target === "__STRING_STATIC__") {
      if (memName === "Join") return (args[1] || []).map(csStr).join(csStr(args[0]));
      if (memName === "IsNullOrWhiteSpace") return args[0] === null || args[0] === undefined || String(args[0]).trim() === "";
      if (memName === "IsNullOrEmpty") return args[0] === null || args[0] === undefined || String(args[0]) === "";
    }
    if (target === "__INT_STATIC__") {
      if (memName === "Parse") return parseInt(args[0], 10);
    }
    // Custom class / record instance methods
    if (target.__csObj && target.typeDef) {
      var m = (target.typeDef.methods || []).filter(function (mm) { return mm.name === memName; })[0];
      if (m) {
        var mScope = Object.assign(Object.create(rootScope), { this: target });
        for (var pi = 0; pi < m.params.length; pi++) {
          mScope[m.params[pi].name] = args[pi] !== undefined ? args[pi] : (m.params[pi].def ? evalAstExpr(m.params[pi].def, rootScope) : null);
        }
        return execBlockSync(m.body, mScope, target, true);
      }
    }
    if (typeof target[memName] === "function") return target[memName].apply(target, args);
    throw new Error("Method '" + memName + "' not found");
  }

  function readMember(target, name) {
    if (target === null || target === undefined) throw new Error("NullReferenceException reading " + name);
    if (typeof target === "string" && name === "Length") return target.length;
    if (Array.isArray(target) && (name === "Count" || name === "Length")) return target.length;
    if (target.__csDict && name === "Count") return target.map.size;
    if (target.__csDict && name === "Keys") return Array.from(target.map.keys());
    if (target.__csDict && name === "Values") return Array.from(target.map.values());
    if (target.__csEnumType) {
      var em = target.enumMembers.filter(function (m) { return m.name === name; })[0];
      return { __csEnum: true, enumName: target.name, name: name };
    }
    if (target.__csObj) {
      if (name in target.props) return target.props[name];
      // Check expression-bodied getter method get_Name
      var getter = (target.typeDef.methods || []).filter(function (m) { return m.computedProp === name; })[0];
      if (getter) return execBlockSync(getter.body, Object.assign(Object.create(rootScope), { this: target }), target, true);
      return null;
    }
    return target[name];
  }

  function evalAstExpr(node, scope, thisObj) {
    if (!node) return null;
    switch (node.kind) {
      case "lit": return node.value;
      case "istr":
        return node.value
          .replace(/\{\{/g, "\x00LBR")
          .replace(/\}\}/g, "\x00RBR")
          .replace(/\{([^{}]+)\}/g, function (_, inner) {
            var stmts = parseTokens(tokenize(inner));
            if (stmts[0] && stmts[0].expr) return csStr(evalAstExpr(stmts[0].expr, scope, thisObj));
            return "";
          })
          .replace(/\x00LBR/g, "{")
          .replace(/\x00RBR/g, "}");
      case "id":
        if (node.name === "this") return thisObj || scope.this;
        if (node.name === "string") return "__STRING_STATIC__";
        if (node.name === "int") return "__INT_STATIC__";
        if (node.name in scope) return scope[node.name];
        if (thisObj && thisObj.props && node.name in thisObj.props) return thisObj.props[node.name];
        if (thisObj && node.name in thisObj) return thisObj[node.name];
        if (typesMap[node.name] && typesMap[node.name].declKind === "enum") return Object.assign({ __csEnumType: true }, typesMap[node.name]);
        if (typesMap[node.name]) return Object.assign({ __csStaticType: true }, typesMap[node.name]);
        return undefined;
      case "listLit": return node.items.map(function (x) { return evalAstExpr(x, scope, thisObj); });
      case "new": {
        if (node.type.base === "List") {
          var l = [];
          if (node.init) node.init.listItems.forEach(function (it) { l.push(evalAstExpr(it.expr, scope, thisObj)); });
          return l;
        }
        if (node.type.base === "Dictionary") {
          var d = csDictWrap();
          if (node.init) node.init.listItems.forEach(function (it) { d.map.set(evalAstExpr(it.key, scope, thisObj), evalAstExpr(it.expr, scope, thisObj)); });
          return d;
        }
        var args = node.args.map(function (a) { return evalAstExpr(a.expr, scope, thisObj); });
        return instantiateType(node.type.base, args, node.init, null, scope);
      }
      case "member": {
        var t = evalAstExpr(node.target, scope, thisObj);
        if (node.nullsafe && (t === null || t === undefined)) return null;
        return readMember(t, node.name);
      }
      case "index": {
        var ti = evalAstExpr(node.target, scope, thisObj);
        var ki = evalAstExpr(node.key, scope, thisObj);
        if (ti && ti.__csDict) return ti.map.get(ki);
        if (Array.isArray(ti) || typeof ti === "string") return ti[ki];
        if (ti && typeof ti === "object") return ti[String(ki)];
        return null;
      }
      case "call": {
        // Special handling for TryGetValue(k, out var v)
        if (node.callee.kind === "member" && node.callee.name === "TryGetValue") {
          var dict = evalAstExpr(node.callee.target, scope, thisObj);
          var key = evalAstExpr(node.args[0].expr, scope, thisObj);
          var hit = dict && dict.__csDict && dict.map.has(key);
          if (node.args[1] && node.args[1].outVar) scope[node.args[1].outVar] = hit ? dict.map.get(key) : null;
          return !!hit;
        }
        var cargs = node.args.map(function (a) { return a.expr ? evalAstExpr(a.expr, scope, thisObj) : null; });
        if (node.callee.kind === "member") {
          var mt = evalAstExpr(node.callee.target, scope, thisObj);
          if (node.callee.nullsafe && (mt === null || mt === undefined)) return null;
          return callMember(mt, node.callee.name, cargs, node.targs);
        }
        if (node.callee.kind === "id") {
          var fnName = node.callee.name;
          if (thisObj && (thisObj.typeDef.methods || []).some(function (m) { return m.name === fnName; })) {
            return callMember(thisObj, fnName, cargs, node.targs);
          }
          if (thisObj && typeof thisObj[fnName] === "function") return thisObj[fnName].apply(thisObj, cargs);
          if (globalFns[fnName]) return invokeUserFn(globalFns[fnName], cargs);
          if (typeof scope[fnName] === "function") return scope[fnName].apply(null, cargs);
        }
        var fv = evalAstExpr(node.callee, scope, thisObj);
        if (typeof fv === "function") return fv.apply(null, cargs);
        throw new Error("Target is not callable");
      }
      case "lambda": {
        var captured = scope;
        var fn = function () {
          var fargs = Array.prototype.slice.call(arguments);
          var ls = Object.create(captured);
          for (var pi = 0; pi < node.params.length; pi++) ls[node.params[pi].name] = fargs[pi];
          if (node.expr) return evalAstExpr(node.expr, ls, thisObj);
          return node.isAsync ? execBlockAsync(node.body, ls, thisObj, true) : execBlockSync(node.body, ls, thisObj, true);
        };
        fn.__astNode = node;
        fn.__csScope = captured;
        return fn;
      }
      case "with": {
        var orig = evalAstExpr(node.target, scope, thisObj);
        var copy = { __csObj: true, typeDef: orig.typeDef, props: Object.assign({}, orig.props) };
        node.inits.forEach(function (ini) { copy.props[ini.name] = evalAstExpr(ini.expr, scope, thisObj); });
        return copy;
      }
      case "await": return evalAstExpr(node.expr, scope, thisObj);
      case "unary": {
        var uv = evalAstExpr(node.expr, scope, thisObj);
        return node.op === "!" ? !uv : -Number(uv);
      }
      case "cast": {
        var cv = evalAstExpr(node.expr, scope, thisObj);
        if (node.to === "int" || node.to === "long") return parseInt(cv, 10);
        if (node.to === "double" || node.to === "decimal" || node.to === "float") return Number(cv);
        if (node.to === "string") return csStr(cv);
        if (node.to === "bool") return !!cv;
        return cv;
      }
      case "inc": {
        var cur = Number(evalAstExpr(node.expr, scope, thisObj) || 0);
        var nxt = cur + node.delta;
        assignAst(node.expr, nxt, scope, thisObj);
        return node.prefix ? nxt : cur;
      }
      case "assign": {
        var rv = evalAstExpr(node.right, scope, thisObj);
        if (node.op === "=") return assignAst(node.left, rv, scope, thisObj);
        var curV = evalAstExpr(node.left, scope, thisObj);
        if (node.op === "??=") return curV !== null && curV !== undefined ? curV : assignAst(node.left, rv, scope, thisObj);
        var nv = node.op === "+=" ? (typeof curV === "string" || typeof rv === "string" ? csStr(curV) + csStr(rv) : Number(curV) + Number(rv))
          : node.op === "-=" ? Number(curV) - Number(rv)
          : node.op === "*=" ? Number(curV) * Number(rv)
          : node.op === "/=" ? Number(curV) / Number(rv) : Number(curV) % Number(rv);
        return assignAst(node.left, nv, scope, thisObj);
      }
      case "ternary": return evalAstExpr(node.cond, scope, thisObj) ? evalAstExpr(node.t, scope, thisObj) : evalAstExpr(node.f, scope, thisObj);
      case "isNull": {
        var lv = evalAstExpr(node.left, scope, thisObj);
        var isN = lv === null || lv === undefined;
        return node.neg ? !isN : isN;
      }
      case "isType": {
        var tv = evalAstExpr(node.left, scope, thisObj);
        var match = !!(tv && tv.__csObj && tv.typeDef.name === node.typeName);
        return node.neg ? !match : match;
      }
      case "bin": {
        if (node.op === "&&") return Boolean(evalAstExpr(node.left, scope, thisObj) && evalAstExpr(node.right, scope, thisObj));
        if (node.op === "||") return Boolean(evalAstExpr(node.left, scope, thisObj) || evalAstExpr(node.right, scope, thisObj));
        if (node.op === "??") { var l2 = evalAstExpr(node.left, scope, thisObj); return l2 !== null && l2 !== undefined ? l2 : evalAstExpr(node.right, scope, thisObj); }
        var l = evalAstExpr(node.left, scope, thisObj);
        var r = evalAstExpr(node.right, scope, thisObj);
        switch (node.op) {
          case "+": return (typeof l === "string" || typeof r === "string") ? csStr(l) + csStr(r) : Number(l) + Number(r);
          case "-": return Number(l) - Number(r);
          case "*": return Number(l) * Number(r);
          case "/": return Number(l) / Number(r);
          case "%": return Number(l) % Number(r);
          case "==": return (l && l.__csEnum && r && r.__csEnum) ? (l.enumName === r.enumName && l.name === r.name) : l == r;
          case "!=": return (l && l.__csEnum && r && r.__csEnum) ? (l.enumName !== r.enumName || l.name !== r.name) : l != r;
          case "<": return l < r;
          case ">": return l > r;
          case "<=": return l <= r;
          case ">=": return l >= r;
        }
      }
    }
    return null;
  }

  function findDeclaringScope(scope, name) {
    var cur = scope;
    while (cur && cur !== Object.prototype) {
      if (Object.prototype.hasOwnProperty.call(cur, name)) return cur;
      cur = Object.getPrototypeOf(cur);
    }
    return null;
  }

  function assignAst(left, val, scope, thisObj) {
    if (left.kind === "id") {
      if (thisObj && !(left.name in scope) && left.name in thisObj.props) { thisObj.props[left.name] = val; return val; }
      var owner = findDeclaringScope(scope, left.name) || scope;
      owner[left.name] = val; return val;
    }
    if (left.kind === "member") {
      var t = evalAstExpr(left.target, scope, thisObj);
      if (t && t.__csObj) t.props[left.name] = val;
      else if (t && typeof t === "object") t[left.name] = val;
      return val;
    }
    if (left.kind === "index") {
      var ti = evalAstExpr(left.target, scope, thisObj);
      var ki = evalAstExpr(left.key, scope, thisObj);
      if (ti && ti.__csDict) ti.map.set(ki, val);
      else if (ti && typeof ti === "object") ti[ki] = val;
      return val;
    }
    return val;
  }

  function invokeUserFn(decl, args) {
    var ls = Object.create(rootScope);
    for (var pi = 0; pi < decl.params.length; pi++) {
      ls[decl.params[pi].name] = args[pi] !== undefined ? args[pi] : (decl.params[pi].def ? evalAstExpr(decl.params[pi].def, rootScope) : null);
    }
    return execBlockSync(decl.body, ls, null, true);
  }

  function execBlockSync(stmts, scope, thisObj, isFnBoundary) {
    try {
      for (var si = 0; si < stmts.length; si++) execStmtSync(stmts[si], scope, thisObj);
    } catch (sig) {
      if (isFnBoundary && sig instanceof ReturnSig) return sig.val;
      throw sig;
    }
    return undefined;
  }

  function execStmtSync(st, scope, thisObj) {
    if (!st || st.kind === "empty" || st.kind === "typeDecl" || st.kind === "fnDecl") return;
    switch (st.kind) {
      case "block": { var bs = Object.create(scope); execBlockSync(st.body, bs, thisObj); break; }
      case "varDecl": scope[st.name] = st.init ? evalAstExpr(st.init, scope, thisObj) : null; break;
      case "expr": evalAstExpr(st.expr, scope, thisObj); break;
      case "if":
        if (evalAstExpr(st.cond, scope, thisObj)) execBlockSync(st.thenB, Object.create(scope), thisObj);
        else if (st.elseB) execBlockSync(st.elseB, Object.create(scope), thisObj);
        break;
      case "while": {
        var g = 0;
        while (evalAstExpr(st.cond, scope, thisObj)) {
          if (++g > 50000) throw new Error("Loop iteration limit exceeded");
          try { execBlockSync(st.body, Object.create(scope), thisObj); }
          catch (sig) { if (sig instanceof ContinueSig) continue; if (sig instanceof BreakSig) break; throw sig; }
        }
        break;
      }
      case "for": {
        var fs = Object.create(scope);
        if (st.init) execStmtSync(st.init, fs, thisObj);
        var fg = 0;
        while (!st.cond || evalAstExpr(st.cond, fs, thisObj)) {
          if (++fg > 50000) throw new Error("Loop iteration limit exceeded");
          try { execBlockSync(st.body, Object.create(fs), thisObj); }
          catch (sig) { if (sig instanceof BreakSig) break; if (!(sig instanceof ContinueSig)) throw sig; }
          if (st.upd) evalAstExpr(st.upd, fs, thisObj);
        }
        break;
      }
      case "foreach": {
        var items = evalAstExpr(st.src, scope, thisObj) || [];
        if (items.__csDict) items = Array.from(items.map.entries()).map(function (e) { return { Key: e[0], Value: e[1] }; });
        for (var fi = 0; fi < items.length; fi++) {
          var fls = Object.create(scope);
          fls[st.itemVar] = items[fi];
          try { execBlockSync(st.body, fls, thisObj); }
          catch (sig) { if (sig instanceof ContinueSig) continue; if (sig instanceof BreakSig) break; throw sig; }
        }
        break;
      }
      case "try": {
        try { execBlockSync(st.tryBody, Object.create(scope), thisObj); }
        catch (sig) {
          if (sig instanceof ThrowSig && st.catches.length) {
            var cs = Object.create(scope);
            if (st.catches[0].varName) cs[st.catches[0].varName] = { __csObj: true, props: { Message: sig.ex && sig.ex.props ? sig.ex.props.Message : String(sig.ex) } };
            execBlockSync(st.catches[0].body, cs, thisObj);
          } else {
            if (st.finBody) execBlockSync(st.finBody, Object.create(scope), thisObj);
            throw sig;
          }
        }
        if (st.finBody) execBlockSync(st.finBody, Object.create(scope), thisObj);
        break;
      }
      case "throw": throw new ThrowSig(evalAstExpr(st.expr, scope, thisObj));
      case "return": throw new ReturnSig(st.expr ? evalAstExpr(st.expr, scope, thisObj) : undefined);
      case "break": throw new BreakSig();
      case "continue": throw new ContinueSig();
    }
  }

  async function execBlockAsync(stmts, scope, thisObj, isFnBoundary) {
    try {
      for (var si = 0; si < stmts.length; si++) {
        var st = stmts[si];
        if (!st || st.kind === "empty") continue;
        if (st.kind === "if") {
          if (evalAstExpr(st.cond, scope, thisObj)) await execBlockAsync(st.thenB, Object.create(scope), thisObj, false);
          else if (st.elseB) await execBlockAsync(st.elseB, Object.create(scope), thisObj, false);
        } else if (st.kind === "try") {
          try {
            await execBlockAsync(st.tryBody, Object.create(scope), thisObj, false);
          } catch (sig) {
            if (sig instanceof ThrowSig && st.catches.length) {
              var cs = Object.create(scope);
              if (st.catches[0].varName) cs[st.catches[0].varName] = { __csObj: true, props: { Message: sig.ex && sig.ex.props ? sig.ex.props.Message : String(sig.ex) } };
              await execBlockAsync(st.catches[0].body, cs, thisObj, false);
            } else if (!(sig instanceof ReturnSig) && !(sig instanceof BreakSig) && !(sig instanceof ContinueSig) && st.catches.length) {
              var cs2 = Object.create(scope);
              if (st.catches[0].varName) cs2[st.catches[0].varName] = { __csObj: true, props: { Message: sig && sig.message ? sig.message : String(sig) } };
              await execBlockAsync(st.catches[0].body, cs2, thisObj, false);
            } else {
              if (st.finBody) await execBlockAsync(st.finBody, Object.create(scope), thisObj, false);
              throw sig;
            }
          }
          if (st.finBody) await execBlockAsync(st.finBody, Object.create(scope), thisObj, false);
        } else if (st.kind === "expr" && st.expr.kind === "await") {
          var awaited = evalAstExpr(st.expr.expr, scope, thisObj);
          if (awaited && typeof awaited.then === "function") await awaited;
        } else if (st.kind === "varDecl" && st.init && st.init.kind === "await") {
          var wv = evalAstExpr(st.init.expr, scope, thisObj);
          scope[st.name] = wv && typeof wv.then === "function" ? await wv : wv;
        } else {
          execStmtSync(st, scope, thisObj);
        }
      }
    } catch (sig) {
      if (isFnBoundary && sig instanceof ReturnSig) return sig.val;
      throw sig;
    }
    return undefined;
  }

  // ---------- Parse all files, collect types & run Program.cs ----------
  var parsedFiles = [];
  var bootErr = null;
  try {
    orderedFiles.forEach(function (f) {
      if (!/\.cs$/i.test(f.name)) return;
      var stmts = parseTokens(tokenize(f.content));
      parsedFiles.push({ name: f.name, stmts: stmts });
      stmts.forEach(function (s) {
        if (s.kind === "typeDecl") typesMap[s.name] = s;
        else if (s.kind === "fnDecl") globalFns[s.name] = s;
      });
    });

    // Ensure Exception type exists
    if (!typesMap["Exception"]) {
      typesMap["Exception"] = { name: "Exception", declKind: "class", primaryParams: [{ name: "Message" }], props: [], methods: [] };
      typesMap["ArgumentException"] = typesMap["Exception"];
      typesMap["InvalidOperationException"] = typesMap["Exception"];
    }

    // Run Program.cs (or first .cs file if Program.cs absent)
    var entry = parsedFiles.filter(function (f) { return f.name === "Program.cs"; })[0] || parsedFiles[0];
    if (entry) {
      for (var si = 0; si < entry.stmts.length; si++) {
        execStmtSync(entry.stmts[si], rootScope, null);
      }
    }

    // Auto-register Controller classes if app.MapControllers() was called
    if (controllersMapped) {
      Object.keys(typesMap).forEach(function (tName) {
        var td = typesMap[tName];
        if (td.bases && td.bases.indexOf("ControllerBase") !== -1) {
          var routeAttr = (td.attrs || []).filter(function (a) { return a.name === "Route"; })[0];
          var ctrlSlug = tName.replace(/Controller$/i, "").toLowerCase();
          var basePrefix = routeAttr && routeAttr.args[0] ? String(evalAstExpr(routeAttr.args[0].expr, rootScope)).replace("[controller]", ctrlSlug) : ctrlSlug;
          (td.methods || []).forEach(function (m) {
            (m.attrs || []).forEach(function (at) {
              var verb = at.name === "HttpGet" ? "GET" : at.name === "HttpPost" ? "POST" : at.name === "HttpPut" ? "PUT" : at.name === "HttpDelete" ? "DELETE" : null;
              if (!verb) return;
              var sub = at.args[0] ? String(evalAstExpr(at.args[0].expr, rootScope)) : "";
              var fullPat = "/" + basePrefix.replace(/^\/+|\/+$/g, "") + (sub ? "/" + sub.replace(/^\/+/, "") : "");
              var comp = compileRoutePattern(fullPat);
              routes.push({ method: verb, pattern: comp.pattern, regex: comp.regex, paramNames: comp.paramNames, controllerType: td, methodAst: m });
            });
          });
        }
      });
    }
  } catch (e) {
    bootErr = e && e.message ? e.message : String(e);
  }

  // ---------- Simulated HTTP Request Dispatcher ----------
  async function dispatchReq(method, rawUrl, body, headers) {
    var mUpper = String(method || "GET").toUpperCase();
    var u = String(rawUrl || "/");
    var qIdx = u.indexOf("?");
    var pathname = qIdx === -1 ? u : u.slice(0, qIdx);
    var queryMap = csDictWrap();
    if (qIdx !== -1) {
      new URLSearchParams(u.slice(qIdx + 1)).forEach(function (v, k) { queryMap.map.set(k, v); });
    }
    var parsedBody = body;
    var rawBodyStr = "";
    if (body != null) {
      if (typeof body === "string") {
        rawBodyStr = body;
        try { parsedBody = JSON.parse(body); } catch (e) { parsedBody = body; }
      } else {
        rawBodyStr = JSON.stringify(body);
        parsedBody = body;
      }
    }
    var reqHeaders = csDictWrap();
    if (headers) Object.keys(headers).forEach(function (k) { reqHeaders.map.set(k.toLowerCase(), headers[k]); });
    var resHeaders = csDictWrap();
    var response = {
      StatusCode: 200,
      Headers: resHeaders,
      _chunks: [],
      WriteAsync: function (txt) { response._chunks.push(String(txt || "")); return Promise.resolve(); },
    };
    var context = {
      Request: { Method: mUpper, Path: pathname, Query: queryMap, Headers: reqHeaders, Body: rawBodyStr },
      Response: response,
      Items: csDictWrap(),
    };
    var reqScoped = {};

    async function invokeEndpoint() {
      var matched = null, params = {};
      for (var ri = 0; ri < routes.length; ri++) {
        var r = routes[ri];
        if (r.method !== mUpper) continue;
        var mr = r.regex.exec(pathname);
        if (mr) {
          matched = r;
          r.paramNames.forEach(function (pn, idx) { params[pn] = decodeURIComponent(mr[idx + 1]); });
          break;
        }
      }
      if (!matched) {
        response.StatusCode = 404;
        response._chunks.push("Not Found");
        return;
      }

      var rawOut = null;
      if (matched.controllerType) {
        var ctrl = instantiateType(matched.controllerType.name, [], null, reqScoped);
        // Attach ControllerBase helpers & ModelState
        var modelErrors = {};
        ctrl.Ok = ResultsStatic.Ok;
        ctrl.Created = ResultsStatic.Created;
        ctrl.CreatedAtAction = function (_, __, val) { return ResultsStatic.Created("", val); };
        ctrl.NotFound = ResultsStatic.NotFound;
        ctrl.BadRequest = function (val) { return ResultsStatic.BadRequest(val || modelErrors); };
        ctrl.NoContent = ResultsStatic.NoContent;
        var mAst = matched.methodAst;
        var cScope = Object.assign(Object.create(rootScope), { this: ctrl });
        for (var pi = 0; pi < mAst.params.length; pi++) {
          var p = mAst.params[pi];
          var fromBody = (p.attrs || []).some(function (a) { return a.name === "FromBody"; });
          if (p.name in params) {
            cScope[p.name] = p.type && p.type.base === "int" ? parseInt(params[p.name], 10) : params[p.name];
          } else if (queryMap.map.has(p.name)) {
            var qv = queryMap.map.get(p.name);
            cScope[p.name] = p.type && p.type.base === "bool" ? (qv === "true") : (p.type && p.type.base === "int" ? parseInt(qv, 10) : qv);
          } else if (fromBody || (p.type && typesMap[p.type.base])) {
            var bound = p.type ? bindBodyToType(p.type.base, parsedBody) : parsedBody;
            cScope[p.name] = bound;
            Object.assign(modelErrors, validateModel(bound));
          }
        }
        ctrl.ModelState = { IsValid: Object.keys(modelErrors).length === 0, Errors: modelErrors };
        rawOut = execBlockSync(mAst.body, cScope, ctrl, true);
      } else if (matched.handler && matched.handler.__astNode) {
        var hNode = matched.handler.__astNode;
        var hScope = Object.create(matched.handler.__csScope || rootScope);
        hNode.params.forEach(function (p) {
          if (p.name in params) {
            var pv = params[p.name];
            hScope[p.name] = /^\d+$/.test(pv) ? parseInt(pv, 10) : pv;
          } else if (queryMap.map.has(p.name)) {
            var qv2 = queryMap.map.get(p.name);
            hScope[p.name] = p.type && p.type.base === "int" ? parseInt(qv2, 10) : (p.type && p.type.base === "bool" ? qv2 === "true" : qv2);
          } else if (p.name === "context" || p.name === "ctx" || p.name === "httpContext") {
            hScope[p.name] = context;
          } else if (p.type && resolveService(p.type.base, reqScoped)) {
            hScope[p.name] = resolveService(p.type.base, reqScoped);
          } else if (parsedBody !== undefined && (mUpper === "POST" || mUpper === "PUT" || mUpper === "PATCH")) {
            hScope[p.name] = p.type ? bindBodyToType(p.type.base, parsedBody) : parsedBody;
          } else if (p.name === "db" && diRegistrations && Object.keys(diRegistrations).some(function (k) { return /Context$/.test(k); })) {
            var ctxKey = Object.keys(diRegistrations).filter(function (k) { return /Context$/.test(k); })[0];
            hScope[p.name] = resolveService(ctxKey, reqScoped);
          }
        });
        if (hNode.expr) rawOut = evalAstExpr(hNode.expr, hScope, null);
        else rawOut = hNode.isAsync ? await execBlockAsync(hNode.body, hScope, null, true) : execBlockSync(hNode.body, hScope, null, true);
      }

      if (rawOut && rawOut.__isResult) {
        response.StatusCode = rawOut.status;
        if (rawOut.headers) Object.keys(rawOut.headers).forEach(function (k) { resHeaders.map.set(k.toLowerCase(), rawOut.headers[k]); });
        if (rawOut.body !== null && rawOut.body !== "") {
          response._chunks.push(typeof rawOut.body === "string" ? rawOut.body : JSON.stringify(toCamelJson(rawOut.body)));
        }
      } else if (rawOut !== undefined && rawOut !== null) {
        response._chunks.push(typeof rawOut === "string" ? rawOut : JSON.stringify(toCamelJson(rawOut)));
      }
    }

    var nextFn = invokeEndpoint;
    for (var mi = middlewares.length - 1; mi >= 0; mi--) {
      (function (mw, nxt) {
        nextFn = function () { return mw(context, nxt); };
      })(middlewares[mi], nextFn);
    }

    await nextFn();

    var bodyStr = response._chunks.join("");
    var hOut = {};
    resHeaders.map.forEach(function (v, k) { hOut[String(k).toLowerCase()] = v; });
    return {
      status: response.StatusCode,
      headers: hOut,
      body: bodyStr,
      json: function () { return JSON.parse(bodyStr); },
    };
  }

  var outText = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
  function toRegex(s) {
    var m = /^\/(.*)\/([a-z]*)$/.exec(s);
    return m ? new RegExp(m[1], m[2]) : new RegExp(s);
  }

  var results = [];
  var chain = Promise.resolve();
  tests.forEach(function (t) {
    chain = chain.then(function () {
      if (t.type === "code") { results.push({ name: t.name, passed: toRegex(t.value).test(source) }); return; }
      if (t.type === "nocode") { results.push({ name: t.name, passed: !toRegex(t.value).test(source) }); return; }
      if (bootErr) { results.push({ name: t.name, passed: false, message: bootErr }); return; }
      if (t.type === "output") {
        var exp = String(t.value).replace(/\\n/g, "\n").trim();
        var ok = outText === exp;
        results.push({ name: t.name, passed: ok, message: ok ? undefined : "Expected output:\n" + exp });
        return;
      }
      if (t.type === "includes") {
        var exp2 = String(t.value).replace(/\\n/g, "\n").trim();
        results.push({ name: t.name, passed: outText.indexOf(exp2) !== -1 });
        return;
      }
      if (t.type === "expr") {
        try {
          var fn = new Function("$out", "$logs", "$var", "$req", "$hasService", '"use strict"; return (async function(){ return (' + t.value + '); })();');
          return fn(
            function () { return outText; },
            function () { return logs.slice(); },
            function (n) { return toPlain(rootScope[n]); },
            dispatchReq,
            function (n) { return !!diRegistrations[n]; }
          ).then(function (ok) {
            results.push({ name: t.name, passed: !!ok });
          }, function (e) {
            results.push({ name: t.name, passed: false, message: String(e && e.message || e) });
          });
        } catch (e) {
          results.push({ name: t.name, passed: false, message: String(e && e.message || e) });
          return;
        }
      }
      results.push({ name: t.name, passed: false, message: "Unknown test type" });
    });
  });

  return chain.then(function () {
    return { logs: logs, error: bootErr || undefined, results: results };
  });
}
`;

/**
 * Zero-network PHP 8 interpreter & web/CLI test runner.
 * Shared by the browser Web Worker (lib/runner/runPhp.ts) and scripts/verify-content.ts.
 *
 *   __cq_php_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const PHP_RUNNER = String.raw`
function __cq_php_run(inputFiles, source, tests) {
  function normPath(p) {
    var out = [];
    String(p || "").replace(/\\/g, "/").split("/").forEach(function (s) {
      if (!s || s === ".") return;
      if (s === "..") out.pop();
      else out.push(s);
    });
    return out.join("/");
  }
  function dirOf(p) { var i = p.lastIndexOf("/"); return i === -1 ? "" : p.slice(0, i); }

  var files = {};
  inputFiles.forEach(function (f) { files[normPath(f.name)] = f.content; });

  // ---------- PHP Array representation (preserves ordered int & string keys) ----------
  function PhpArray(entries) {
    this.__phpArr = true;
    this.map = new Map();
    this.nextIdx = 0;
    if (entries) {
      for (var i = 0; i < entries.length; i++) {
        this.set(entries[i][0], entries[i][1]);
      }
    }
  }
  PhpArray.prototype.set = function (k, v) {
    if (k === null || k === undefined) {
      var idx = this.nextIdx++;
      this.map.set(idx, v);
      return v;
    }
    if (typeof k === "number" || (/^-?\d+$/.test(String(k)) && Number(k) >= 0 && Number(k) < 1e9)) {
      var nk = Number(k);
      if (nk >= this.nextIdx) this.nextIdx = nk + 1;
      this.map.set(nk, v);
      return v;
    }
    this.map.set(String(k), v);
    return v;
  };
  PhpArray.prototype.get = function (k) {
    if (typeof k === "number") return this.map.get(k);
    if (/^-?\d+$/.test(String(k)) && this.map.has(Number(k))) return this.map.get(Number(k));
    return this.map.get(String(k));
  };
  PhpArray.prototype.has = function (k) {
    if (typeof k === "number") return this.map.has(k);
    if (/^-?\d+$/.test(String(k)) && this.map.has(Number(k))) return true;
    return this.map.has(String(k));
  };
  PhpArray.prototype.clone = function () {
    var out = new PhpArray();
    this.map.forEach(function (v, k) {
      out.set(k, isPhpArr(v) ? v.clone() : v);
    });
    out.nextIdx = this.nextIdx;
    return out;
  };

  function isPhpArr(v) { return !!(v && v.__phpArr); }

  function toPhpVal(v) {
    if (isPhpArr(v)) return v;
    if (Array.isArray(v)) {
      var pa = new PhpArray();
      for (var i = 0; i < v.length; i++) pa.set(null, toPhpVal(v[i]));
      return pa;
    }
    if (v && typeof v === "object" && !v.__phpObj && !v.__phpEnum) {
      var po = new PhpArray();
      Object.keys(v).forEach(function (k) { po.set(k, toPhpVal(v[k])); });
      return po;
    }
    return v;
  }

  function toJsVal(v) {
    if (isPhpArr(v)) {
      var keys = Array.from(v.map.keys());
      var isList = true;
      for (var i = 0; i < keys.length; i++) {
        if (keys[i] !== i) { isList = false; break; }
      }
      if (isList) {
        return keys.map(function (k) { return toJsVal(v.map.get(k)); });
      }
      var obj = {};
      keys.forEach(function (k) { obj[String(k)] = toJsVal(v.map.get(k)); });
      return obj;
    }
    if (v && v.__phpObj) {
      var res = {};
      Object.keys(v.props).forEach(function (k) { res[k] = toJsVal(v.props[k]); });
      return res;
    }
    if (v && v.__phpEnum) return v.name;
    return v;
  }

  function phpStr(v) {
    if (v === null || v === undefined || v === false) return "";
    if (v === true) return "1";
    if (v && v.__phpObj && v.classDef && hasMethod(v.classDef, "__toString")) {
      return String(callMethod(v, "__toString", []));
    }
    if (isPhpArr(v)) return "Array";
    return String(v);
  }

  function phpBool(v) {
    if (!v || v === "0" || v === "") return false;
    if (isPhpArr(v)) return v.map.size > 0;
    return true;
  }

  function phpDump(v, indent) {
    indent = indent || "";
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "boolean") return v ? "bool(true)" : "bool(false)";
    if (typeof v === "number") return (Number.isInteger(v) ? "int(" + v + ")" : "float(" + v + ")");
    if (typeof v === "string") return 'string(' + v.length + ') "' + v + '"';
    if (isPhpArr(v)) {
      var lines = ["array(" + v.map.size + ") {"];
      v.map.forEach(function (val, k) {
        lines.push(indent + "  [" + (typeof k === "number" ? k : '"' + k + '"') + "]=>");
        lines.push(indent + "  " + phpDump(val, indent + "  "));
      });
      lines.push(indent + "}");
      return lines.join("\n");
    }
    if (v && v.__phpObj) return "object(" + v.classDef.name + ")";
    return String(v);
  }

  function phpPrintR(v, indent) {
    indent = indent || "";
    if (isPhpArr(v)) {
      var out = ["Array\n" + indent + "("];
      v.map.forEach(function (val, k) {
        out.push(indent + "    [" + k + "] => " + (isPhpArr(val) ? phpPrintR(val, indent + "        ") : phpStr(val)));
      });
      out.push(indent + ")");
      return out.join("\n");
    }
    return phpStr(v);
  }

  // ---------- Tokenizer ----------
  var KEYWORDS = {
    echo:1, print:1, function:1, fn:1, return:1, if:1, elseif:1, else:1,
    switch:1, case:1, default:1, match:1, for:1, foreach:1, as:1, while:1, do:1,
    break:1, continue:1, class:1, interface:1, trait:1, enum:1, extends:1, implements:1,
    public:1, private:1, protected:1, readonly:1, static:1, const:1, abstract:1, final:1,
    new:1, try:1, catch:1, finally:1, throw:1, use:1, namespace:1,
    require:1, require_once:1, include:1, include_once:1,
    true:1, false:1, null:1, array:1, instanceof:1, and:1, or:1, clone:1
  };

  function splitHtmlPhp(src) {
    // Pure HTML without <?php or pure PHP starting cleanly with <?php
    if (src.indexOf("<?") === -1) return "<?php\n" + src; // Fallback: treat as PHP script if no tags? Check: if starts with <, treat as HTML
    return src;
  }

  function preprocessSource(src) {
    var trimmed = src.trimStart();
    if (trimmed.indexOf("<?") === -1) {
      // Allow teaching pure PHP code without <?php? No, PHP lessons always write <?php, but if HTML-only, handle cleanly.
      if (trimmed.charAt(0) === "<") return [{ type: "html", value: src }];
      return [{ type: "php", value: src, line: 1 }];
    }
    var segments = [];
    var pos = 0, len = src.length, line = 1;
    function countLines(s) {
      for (var i = 0; i < s.length; i++) if (s.charAt(i) === "\n") line++;
    }
    while (pos < len) {
      var open = src.indexOf("<?", pos);
      if (open === -1) {
        var tail = src.slice(pos);
        if (tail) segments.push({ type: "html", value: tail, line: line });
        break;
      }
      var before = src.slice(pos, open);
      // Only emit HTML before <?php if non-empty AND (there is non-whitespace OR segments already started)
      if (before && (before.trim() !== "" || segments.length > 0)) {
        segments.push({ type: "html", value: before, line: line });
      }
      countLines(before);
      var isEchoTag = src.slice(open, open + 3) === "<?=";
      var codeStart = isEchoTag ? open + 3 : (src.slice(open, open + 5).toLowerCase() === "<?php" ? open + 5 : open + 2);
      var startLine = line;
      var close = -1;
      var p = codeStart, q = null;
      while (p < len) {
        var ch = src.charAt(p);
        if (ch === "\n") line++;
        if (q) {
          if (ch === "\\") { if (src.charAt(p + 1) === "\n") line++; p += 2; continue; }
          if (ch === q) q = null;
          p++; continue;
        }
        if (ch === "'" || ch === '"') { q = ch; p++; continue; }
        if (src.slice(p, p + 2) === "//" || ch === "#") {
          while (p < len && src.charAt(p) !== "\n") p++;
          continue;
        }
        if (src.slice(p, p + 2) === "/*") {
          var endC = src.indexOf("*/", p + 2);
          if (endC === -1) { countLines(src.slice(p)); p = len; break; }
          countLines(src.slice(p, endC + 2));
          p = endC + 2;
          continue;
        }
        if (src.slice(p, p + 2) === "?>") { close = p; break; }
        p++;
      }
      var codeChunk = src.slice(codeStart, close === -1 ? len : close);
      segments.push({ type: isEchoTag ? "echoExpr" : "php", value: codeChunk, line: startLine });
      if (close === -1) break;
      pos = close + 2;
      if (src.charAt(pos) === "\n") { pos++; line++; }
      else if (src.slice(pos, pos + 2) === "\r\n") { pos += 2; line++; }
    }
    return segments;
  }

  function tokenizeChunk(src, startLine) {
    var tokens = [];
    var pos = 0, len = src.length, line = startLine || 1;
    function err(msg) { var e = new SyntaxError(msg + " (line " + line + ")"); e.__line = line; throw e; }
    while (pos < len) {
      var ch = src.charAt(pos);
      if (/\s/.test(ch)) { if (ch === "\n") line++; pos++; continue; }
      if (src.slice(pos, pos + 2) === "//" || ch === "#") {
        while (pos < len && src.charAt(pos) !== "\n") pos++;
        continue;
      }
      if (src.slice(pos, pos + 2) === "/*") {
        var ce = src.indexOf("*/", pos + 2);
        var chunk = src.slice(pos, ce === -1 ? len : ce + 2);
        for (var ci = 0; ci < chunk.length; ci++) if (chunk.charAt(ci) === "\n") line++;
        pos = ce === -1 ? len : ce + 2;
        continue;
      }
      // Heredoc <<<TAG ... TAG;
      if (src.slice(pos, pos + 3) === "<<<") {
        var hm = /^<<<['"]?([A-Za-z_]\w*)['"]?\r?\n/.exec(src.slice(pos));
        if (hm) {
          var hTag = hm[1];
          pos += hm[0].length;
          line++;
          var endRe = new RegExp("^" + hTag + "\\b", "m");
          var rest = src.slice(pos);
          var em = endRe.exec(rest);
          if (!em) err("Unterminated heredoc " + hTag);
          var body = rest.slice(0, em.index).replace(/\r?\n$/, "");
          for (var hi = 0; hi < body.length; hi++) if (body.charAt(hi) === "\n") line++;
          pos += em.index + hTag.length;
          tokens.push({ type: "dstr", value: body, line: line });
          continue;
        }
      }
      // Strings
      if (ch === "'" || ch === '"') {
        var q = ch, sLine = line;
        pos++;
        var s = "";
        while (pos < len) {
          var c = src.charAt(pos);
          if (c === "\n") line++;
          if (c === "\\") {
            var nxt = src.charAt(pos + 1);
            if (q === "'") {
              if (nxt === "'" || nxt === "\\") { s += nxt; pos += 2; continue; }
              s += "\\"; pos++; continue;
            } else {
              if (nxt === "n") { s += "\n"; pos += 2; continue; }
              if (nxt === "r") { s += "\r"; pos += 2; continue; }
              if (nxt === "t") { s += "\t"; pos += 2; continue; }
              if (nxt === "$" || nxt === '"' || nxt === "\\") { s += "\x00ESC" + nxt; pos += 2; continue; }
              s += "\\" + nxt; pos += 2; continue;
            }
          }
          if (c === q) { pos++; break; }
          s += c; pos++;
        }
        tokens.push({ type: q === "'" ? "str" : "dstr", value: s, line: sLine });
        continue;
      }
      // Numbers
      if (/[0-9]/.test(ch)) {
        var ns = pos;
        while (pos < len && /[0-9._]/.test(src.charAt(pos))) pos++;
        var rawN = src.slice(ns, pos).replace(/_/g, "");
        tokens.push({ type: "num", value: rawN.indexOf(".") !== -1 ? parseFloat(rawN) : parseInt(rawN, 10), line: line });
        continue;
      }
      // Variables $name
      if (ch === "$" && /[A-Za-z_]/.test(src.charAt(pos + 1))) {
        var vs = pos + 1;
        pos++;
        while (pos < len && /[A-Za-z0-9_]/.test(src.charAt(pos))) pos++;
        tokens.push({ type: "var", value: src.slice(vs, pos), line: line });
        continue;
      }
      // Identifiers / keywords
      if (/[A-Za-z_\\]/.test(ch)) {
        var is2 = pos;
        while (pos < len && /[A-Za-z0-9_\\]/.test(src.charAt(pos))) pos++;
        var id = src.slice(is2, pos);
        var lower = id.toLowerCase();
        if (KEYWORDS[lower]) tokens.push({ type: "kw", value: lower, line: line });
        else tokens.push({ type: "id", value: id, line: line });
        continue;
      }
      // Multi-char operators
      var ops3 = ["===", "!==", "<=>", "??=", "**=", "...", "?->"];
      var s3 = src.slice(pos, pos + 3);
      if (ops3.indexOf(s3) !== -1) { tokens.push({ type: "op", value: s3, line: line }); pos += 3; continue; }
      var ops2 = ["=>", "->", "::", "??", "&&", "||", "==", "!=", "<=", ">=", "++", "--", "+=", "-=", "*=", "/=", "%=", ".=", "**"];
      var s2 = src.slice(pos, pos + 2);
      if (ops2.indexOf(s2) !== -1) { tokens.push({ type: "op", value: s2, line: line }); pos += 2; continue; }
      if ("+-*/%.=<>!?:;,.(){}[]&|@".indexOf(ch) !== -1) {
        tokens.push({ type: "op", value: ch, line: line }); pos++; continue;
      }
      err("Unexpected character '" + ch + "'");
    }
    return tokens;
  }

  function tokenizeFile(src) {
    var segs = preprocessSource(src);
    var tokens = [];
    segs.forEach(function (seg) {
      if (seg.type === "html") {
        tokens.push({ type: "kw", value: "echo", line: seg.line || 1 });
        tokens.push({ type: "str", value: seg.value, line: seg.line || 1 });
        tokens.push({ type: "op", value: ";", line: seg.line || 1 });
      } else if (seg.type === "echoExpr") {
        tokens.push({ type: "kw", value: "echo", line: seg.line || 1 });
        tokens = tokens.concat(tokenizeChunk(seg.value, seg.line || 1));
        tokens.push({ type: "op", value: ";", line: seg.line || 1 });
      } else {
        tokens = tokens.concat(tokenizeChunk(seg.value, seg.line || 1));
      }
    });
    return tokens;
  }

  // ---------- Parser ----------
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

    function skipTypeHint() {
      // Optional PHP type hint like string, ?int, array|null, Foo\Bar
      if (is("op", "?")) next();
      if (is("id") || is("kw", "array") || is("kw", "callable") || is("kw", "self") || is("kw", "static")) {
        // Peek ahead: if next is a var name or ...var, this is a type hint!
        var save = i;
        while (is("id") || is("kw", "array") || is("kw", "null") || is("kw", "false") || is("kw", "true") || is("kw", "self") || is("kw", "static") || is("op", "|") || is("op", "&")) next();
        if (is("var") || is("op", "...")) return;
        i = save;
      }
    }

    function parseParamList() {
      expect("op", "(");
      var params = [];
      while (!is("op", ")")) {
        var vis = null, ro = false;
        while (is("kw", "public") || is("kw", "private") || is("kw", "protected") || is("kw", "readonly")) {
          var kw = next().value;
          if (kw === "readonly") ro = true; else vis = kw;
        }
        skipTypeHint();
        var rest = !!eat("op", "...");
        eat("op", "&");
        var v = expect("var").value;
        var def = null;
        if (eat("op", "=")) def = parseExpr();
        params.push({ name: v, def: def, rest: rest, vis: vis, readonly: ro });
        if (!eat("op", ",")) break;
      }
      expect("op", ")");
      // Optional return type ': ?string'
      if (eat("op", ":")) {
        if (is("op", "?")) next();
        while (is("id") || is("kw", "array") || is("kw", "null") || is("kw", "self") || is("kw", "static") || is("op", "|")) next();
      }
      return params;
    }

    function parseArgList() {
      expect("op", "(");
      var args = [];
      while (!is("op", ")")) {
        var spread = !!eat("op", "...");
        var named = null;
        if (!spread && is("id") && peek(1) && peek(1).type === "op" && peek(1).value === ":") {
          named = next().value;
          next();
        }
        args.push({ expr: parseExpr(), spread: spread, name: named });
        if (!eat("op", ",")) break;
      }
      expect("op", ")");
      return args;
    }

    function parseBlock() {
      expect("op", "{");
      var stmts = [];
      while (peek() && !is("op", "}")) stmts.push(parseStmt());
      expect("op", "}");
      return stmts;
    }

    function parseStmt() {
      var tk = peek();
      if (!tk) return null;
      var line = tk.line;
      if (eat("op", ";")) return { kind: "empty", line: line };
      if (is("op", "{")) return { kind: "block", body: parseBlock(), line: line };
      if (eat("kw", "namespace")) {
        while (peek() && !is("op", ";") && !is("op", "{")) next();
        if (is("op", "{")) return { kind: "block", body: parseBlock(), line: line };
        eat("op", ";");
        return { kind: "empty", line: line };
      }
      if (is("kw", "use") && !(tokens[i + 1] && tokens[i + 1].type === "op" && tokens[i + 1].value === "(")) {
        while (peek() && !is("op", ";")) next();
        eat("op", ";");
        return { kind: "empty", line: line };
      }
      if (eat("kw", "echo")) {
        var exprs = [parseExpr()];
        while (eat("op", ",")) exprs.push(parseExpr());
        eat("op", ";");
        return { kind: "echo", exprs: exprs, line: line };
      }
      if (eat("kw", "require") || eat("kw", "require_once") || eat("kw", "include") || eat("kw", "include_once")) {
        var kind = tk.value;
        var pathExpr = parseExpr();
        eat("op", ";");
        return { kind: "include", once: kind.indexOf("once") !== -1, pathExpr: pathExpr, line: line };
      }
      if (eat("kw", "const")) {
        var cname = expect("id").value;
        expect("op", "=");
        var cval = parseExpr();
        eat("op", ";");
        return { kind: "const", name: cname, expr: cval, line: line };
      }
      if (eat("kw", "if")) {
        expect("op", "(");
        var cond = parseExpr();
        expect("op", ")");
        var thenB = is("op", "{") ? parseBlock() : [parseStmt()];
        var elseIfs = [];
        while (eat("kw", "elseif")) {
          expect("op", "(");
          var ec = parseExpr();
          expect("op", ")");
          elseIfs.push({ cond: ec, body: is("op", "{") ? parseBlock() : [parseStmt()] });
        }
        var elseB = null;
        if (eat("kw", "else")) {
          elseB = is("op", "{") ? parseBlock() : [parseStmt()];
        }
        return { kind: "if", cond: cond, thenB: thenB, elseIfs: elseIfs, elseB: elseB, line: line };
      }
      if (eat("kw", "while")) {
        expect("op", "(");
        var wcond = parseExpr();
        expect("op", ")");
        var wbody = is("op", "{") ? parseBlock() : [parseStmt()];
        return { kind: "while", cond: wcond, body: wbody, line: line };
      }
      if (eat("kw", "do")) {
        var dbody = parseBlock();
        expect("kw", "while");
        expect("op", "(");
        var dcond = parseExpr();
        expect("op", ")");
        eat("op", ";");
        return { kind: "dowhile", cond: dcond, body: dbody, line: line };
      }
      if (eat("kw", "for")) {
        expect("op", "(");
        var finit = !is("op", ";") ? parseExpr() : null;
        expect("op", ";");
        var fcond = !is("op", ";") ? parseExpr() : null;
        expect("op", ";");
        var fupd = !is("op", ")") ? parseExpr() : null;
        expect("op", ")");
        var fbody = is("op", "{") ? parseBlock() : [parseStmt()];
        return { kind: "for", init: finit, cond: fcond, upd: fupd, body: fbody, line: line };
      }
      if (eat("kw", "foreach")) {
        expect("op", "(");
        var src = parseExpr();
        expect("kw", "as");
        var kVar = null, vVar = null;
        var firstV = expect("var").value;
        if (eat("op", "=>")) {
          kVar = firstV;
          vVar = expect("var").value;
        } else {
          vVar = firstV;
        }
        expect("op", ")");
        var feBody = is("op", "{") ? parseBlock() : [parseStmt()];
        return { kind: "foreach", src: src, keyVar: kVar, valVar: vVar, body: feBody, line: line };
      }
      if (eat("kw", "switch")) {
        expect("op", "(");
        var disc = parseExpr();
        expect("op", ")");
        expect("op", "{");
        var cases = [];
        while (peek() && !is("op", "}")) {
          var isDef = !!eat("kw", "default");
          var test = null;
          if (!isDef) { expect("kw", "case"); test = parseExpr(); }
          expect("op", ":");
          var cbody = [];
          while (peek() && !is("op", "}") && !is("kw", "case") && !is("kw", "default")) cbody.push(parseStmt());
          cases.push({ isDefault: isDef, test: test, body: cbody });
        }
        expect("op", "}");
        return { kind: "switch", disc: disc, cases: cases, line: line };
      }
      if (eat("kw", "try")) {
        var tryBody = parseBlock();
        var catches = [];
        while (eat("kw", "catch")) {
          expect("op", "(");
          while (is("id") || is("op", "|") || is("op", "\\")) next();
          var cv = eat("var");
          expect("op", ")");
          catches.push({ varName: cv ? cv.value : null, body: parseBlock() });
        }
        var finBody = eat("kw", "finally") ? parseBlock() : null;
        return { kind: "try", tryBody: tryBody, catches: catches, finBody: finBody, line: line };
      }
      if (eat("kw", "throw")) {
        var tex = parseExpr();
        eat("op", ";");
        return { kind: "throw", expr: tex, line: line };
      }
      if (eat("kw", "return")) {
        var rex = is("op", ";") ? null : parseExpr();
        eat("op", ";");
        return { kind: "return", expr: rex, line: line };
      }
      if (eat("kw", "break")) { eat("op", ";"); return { kind: "break", line: line }; }
      if (eat("kw", "continue")) { eat("op", ";"); return { kind: "continue", line: line }; }

      if (eat("kw", "function")) {
        var fname = expect("id").value;
        var fparams = parseParamList();
        var fbody2 = parseBlock();
        return { kind: "fnDecl", name: fname, params: fparams, body: fbody2, line: line };
      }

      if (is("kw", "class") || is("kw", "abstract") || is("kw", "final") || is("kw", "readonly") || is("kw", "interface") || is("kw", "trait") || is("kw", "enum")) {
        return parseClassLike(line);
      }

      var expr = parseExpr();
      eat("op", ";");
      return { kind: "expr", expr: expr, line: line };
    }

    function parseClassLike(line) {
      while (eat("kw", "abstract") || eat("kw", "final") || eat("kw", "readonly")) {}
      var declType = next().value; // class | interface | trait | enum
      var name = expect("id").value;
      var ext = null, impls = [];
      if (eat("kw", "extends")) ext = expect("id").value;
      if (eat("kw", "implements")) {
        impls.push(expect("id").value);
        while (eat("op", ",")) impls.push(expect("id").value);
      }
      expect("op", "{");
      var props = [], methods = {}, consts = {}, enumCases = [], traits = [];
      while (peek() && !is("op", "}")) {
        if (eat("kw", "use")) {
          traits.push(expect("id").value);
          while (eat("op", ",")) traits.push(expect("id").value);
          eat("op", ";");
          continue;
        }
        if (declType === "enum" && eat("kw", "case")) {
          var eName = expect("id").value;
          var eVal = eat("op", "=") ? parseExpr() : null;
          eat("op", ";");
          enumCases.push({ name: eName, valueExpr: eVal });
          continue;
        }
        var vis = "public", isStatic = false, isRo = false;
        while (is("kw", "public") || is("kw", "private") || is("kw", "protected") || is("kw", "static") || is("kw", "readonly") || is("kw", "abstract") || is("kw", "final")) {
          var m = next().value;
          if (m === "static") isStatic = true;
          else if (m === "readonly") isRo = true;
          else if (m === "public" || m === "private" || m === "protected") vis = m;
        }
        if (eat("kw", "const")) {
          var cn = expect("id").value;
          expect("op", "=");
          consts[cn] = parseExpr();
          eat("op", ";");
          continue;
        }
        if (eat("kw", "function")) {
          var mn = expect("id").value;
          var mp = parseParamList();
          var mb = is("op", ";") ? (next(), []) : parseBlock();
          methods[mn] = { name: mn, params: mp, body: mb, vis: vis, isStatic: isStatic };
          continue;
        }
        skipTypeHint();
        var pv = expect("var").value;
        var pdef = eat("op", "=") ? parseExpr() : { kind: "lit", value: null };
        eat("op", ";");
        props.push({ name: pv, def: pdef, vis: vis, isStatic: isStatic, readonly: isRo });
      }
      expect("op", "}");
      return { kind: "classDecl", declType: declType, name: name, extendsName: ext, impls: impls, props: props, methods: methods, consts: consts, enumCases: enumCases, traits: traits, line: line };
    }

    function parseExpr() { return parseAssign(); }

    function parseAssign() {
      var left = parseTernary();
      var tk = peek();
      if (tk && tk.type === "op" && ["=", "+=", "-=", "*=", "/=", "%=", ".=", "??="].indexOf(tk.value) !== -1) {
        next();
        var right = parseAssign();
        return { kind: "assign", op: tk.value, left: left, right: right, line: tk.line };
      }
      return left;
    }

    function parseTernary() {
      var cond = parseNullish();
      if (eat("op", "?")) {
        if (eat("op", ":")) {
          return { kind: "elvis", left: cond, right: parseTernary() };
        }
        var t = parseExpr();
        expect("op", ":");
        var f = parseTernary();
        return { kind: "ternary", cond: cond, t: t, f: f };
      }
      return cond;
    }

    function parseNullish() {
      var e = parseOr();
      while (eat("op", "??")) e = { kind: "bin", op: "??", left: e, right: parseOr() };
      return e;
    }
    function parseOr() {
      var e = parseAnd();
      while (eat("op", "||") || eat("kw", "or")) e = { kind: "bin", op: "||", left: e, right: parseAnd() };
      return e;
    }
    function parseAnd() {
      var e = parseEq();
      while (eat("op", "&&") || eat("kw", "and")) e = { kind: "bin", op: "&&", left: e, right: parseEq() };
      return e;
    }
    function parseEq() {
      var e = parseRel();
      while (peek() && peek().type === "op" && ["==", "===", "!=", "!==", "<=>"].indexOf(peek().value) !== -1) {
        var op = next().value;
        e = { kind: "bin", op: op, left: e, right: parseRel() };
      }
      return e;
    }
    function parseRel() {
      var e = parseAdd();
      while (peek() && ((peek().type === "op" && ["<", ">", "<=", ">="].indexOf(peek().value) !== -1) || is("kw", "instanceof"))) {
        var op = next().value;
        if (op === "instanceof") {
          var cls = expect("id").value;
          e = { kind: "instanceof", left: e, cls: cls };
        } else {
          e = { kind: "bin", op: op, left: e, right: parseAdd() };
        }
      }
      return e;
    }
    function parseAdd() {
      var e = parseMul();
      while (peek() && peek().type === "op" && ["+", "-", "."].indexOf(peek().value) !== -1) {
        var op = next().value;
        e = { kind: "bin", op: op, left: e, right: parseMul() };
      }
      return e;
    }
    function parseMul() {
      var e = parsePow();
      while (peek() && peek().type === "op" && ["*", "/", "%"].indexOf(peek().value) !== -1) {
        var op = next().value;
        e = { kind: "bin", op: op, left: e, right: parsePow() };
      }
      return e;
    }
    function parsePow() {
      var e = parseUnary();
      if (eat("op", "**")) e = { kind: "bin", op: "**", left: e, right: parsePow() };
      return e;
    }
    function parseUnary() {
      if (eat("op", "!")) return { kind: "unary", op: "!", expr: parseUnary() };
      if (eat("op", "-")) return { kind: "unary", op: "-", expr: parseUnary() };
      if (eat("op", "+")) return { kind: "unary", op: "+", expr: parseUnary() };
      if (eat("op", "++")) return { kind: "inc", prefix: true, delta: 1, expr: parseUnary() };
      if (eat("op", "--")) return { kind: "inc", prefix: true, delta: -1, expr: parseUnary() };
      if (eat("op", "@")) return parseUnary();
      if (eat("kw", "clone")) return { kind: "clone", expr: parseUnary() };
      // Simple casts like (int)$x, (string)$x
      if (is("op", "(") && peek(1) && peek(1).type === "id" && ["int", "float", "string", "bool", "array"].indexOf(peek(1).value) !== -1 && peek(2) && peek(2).type === "op" && peek(2).value === ")") {
        next(); var ct = next().value; next();
        return { kind: "cast", to: ct, expr: parseUnary() };
      }
      return parsePostfix();
    }

    function parsePostfix() {
      var e = parsePrimary();
      while (peek()) {
        if (eat("op", "(")) {
          i--;
          e = { kind: "call", callee: e, args: parseArgList() };
        } else if (eat("op", "[")) {
          if (eat("op", "]")) {
            e = { kind: "index", target: e, key: null };
          } else {
            var k = parseExpr();
            expect("op", "]");
            e = { kind: "index", target: e, key: k };
          }
        } else if (eat("op", "->") || eat("op", "?->")) {
          var nullsafe = tokens[i - 1].value === "?->";
          var prop = expect("id").value;
          if (is("op", "(")) {
            e = { kind: "mcall", target: e, method: prop, args: parseArgList(), nullsafe: nullsafe };
          } else {
            e = { kind: "prop", target: e, prop: prop, nullsafe: nullsafe };
          }
        } else if (eat("op", "::")) {
          var isVarMem = is("var");
          var mem = isVarMem ? next().value : expect("id").value;
          if (is("op", "(")) {
            e = { kind: "scall", clsExpr: e, method: mem, args: parseArgList() };
          } else {
            e = { kind: "sprop", clsExpr: e, name: mem, isVar: isVarMem };
          }
        } else if (eat("op", "++")) {
          e = { kind: "inc", prefix: false, delta: 1, expr: e };
        } else if (eat("op", "--")) {
          e = { kind: "inc", prefix: false, delta: -1, expr: e };
        } else {
          break;
        }
      }
      return e;
    }

    function parsePrimary() {
      var tk = peek();
      if (!tk) throw new SyntaxError("Unexpected end of input");
      if (tk.type === "num") { next(); return { kind: "lit", value: tk.value }; }
      if (tk.type === "str") { next(); return { kind: "lit", value: tk.value }; }
      if (tk.type === "dstr") { next(); return { kind: "dstr", value: tk.value }; }
      if (eat("kw", "true")) return { kind: "lit", value: true };
      if (eat("kw", "false")) return { kind: "lit", value: false };
      if (eat("kw", "null")) return { kind: "lit", value: null };
      if (eat("kw", "print")) return { kind: "print", expr: parseExpr() };
      if (tk.type === "var") { next(); return { kind: "var", name: tk.value, line: tk.line }; }

      if (eat("op", "[")) {
        var entries = [];
        while (!is("op", "]")) {
          if (eat("op", "...")) {
            entries.push({ spread: parseExpr() });
          } else {
            var first = parseExpr();
            if (eat("op", "=>")) {
              entries.push({ key: first, val: parseExpr() });
            } else {
              entries.push({ key: null, val: first });
            }
          }
          if (!eat("op", ",")) break;
        }
        expect("op", "]");
        return { kind: "arr", entries: entries };
      }

      if (eat("kw", "array")) {
        expect("op", "(");
        var entries2 = [];
        while (!is("op", ")")) {
          var f2 = parseExpr();
          if (eat("op", "=>")) entries2.push({ key: f2, val: parseExpr() });
          else entries2.push({ key: null, val: f2 });
          if (!eat("op", ",")) break;
        }
        expect("op", ")");
        return { kind: "arr", entries: entries2 };
      }

      if (eat("kw", "new")) {
        var cname = (is("id") || is("kw", "self") || is("kw", "static")) ? next().value : expect("id").value;
        var args = is("op", "(") ? parseArgList() : [];
        return { kind: "new", cls: cname, args: args, line: tk.line };
      }

      if (eat("kw", "fn")) {
        var ap = parseParamList();
        expect("op", "=>");
        var ae = parseExpr();
        return { kind: "arrow", params: ap, expr: ae };
      }

      if (eat("kw", "function")) {
        var fp = parseParamList();
        var useVars = [];
        if (eat("kw", "use")) {
          expect("op", "(");
          while (!is("op", ")")) {
            eat("op", "&");
            useVars.push(expect("var").value);
            if (!eat("op", ",")) break;
          }
          expect("op", ")");
          if (eat("op", ":")) {
            if (is("op", "?")) next();
            while (is("id") || is("kw", "array") || is("kw", "null") || is("kw", "self") || is("kw", "static") || is("op", "|")) next();
          }
        }
        var fb = parseBlock();
        return { kind: "closure", params: fp, useVars: useVars, body: fb };
      }

      if (eat("kw", "match")) {
        expect("op", "(");
        var mval = parseExpr();
        expect("op", ")");
        expect("op", "{");
        var arms = [];
        while (peek() && !is("op", "}")) {
          var isDef = !!eat("kw", "default");
          var keys = [];
          if (!isDef) {
            keys.push(parseExpr());
            while (eat("op", ",")) { if (is("op", "=>")) break; keys.push(parseExpr()); }
          }
          expect("op", "=>");
          var res = parseExpr();
          arms.push({ isDefault: isDef, keys: keys, res: res });
          eat("op", ",");
        }
        expect("op", "}");
        return { kind: "match", disc: mval, arms: arms };
      }

      if (eat("op", "(")) {
        var inner = parseExpr();
        expect("op", ")");
        return inner;
      }

      if (tk.type === "id" || is("kw", "self") || is("kw", "static")) {
        next();
        return { kind: "id", name: tk.value };
      }

      var err = new SyntaxError("Unexpected token '" + tk.value + "' (line " + tk.line + ")");
      err.__line = tk.line;
      throw err;
    }

    var stmts = [];
    while (peek()) {
      var s = parseStmt();
      if (s) stmts.push(s);
    }
    return stmts;
  }

  // ---------- Interpreter Factory ----------
  function executePhp(entryFile, httpCtx) {
    var outChunks = [];
    var statusCode = 200;
    var resHeaders = { "content-type": "text/html; charset=utf-8" };
    var classes = {};
    var consts = { PHP_EOL: "\n" };
    var globalScope = {};
    var functions = {};
    var included = {};

    // Superglobals
    var reqMethod = (httpCtx && httpCtx.method) || "GET";
    var reqUri = (httpCtx && httpCtx.uri) || "/";
    var qIdx = reqUri.indexOf("?");
    var reqPath = qIdx === -1 ? reqUri : reqUri.slice(0, qIdx);
    var getObj = new PhpArray();
    if (qIdx !== -1) {
      new URLSearchParams(reqUri.slice(qIdx + 1)).forEach(function (v, k) { getObj.set(k, v); });
    }
    var postObj = new PhpArray();
    var rawBody = "";
    if (httpCtx && httpCtx.body != null) {
      if (typeof httpCtx.body === "object") {
        rawBody = JSON.stringify(httpCtx.body);
        Object.keys(httpCtx.body).forEach(function (k) { postObj.set(k, toPhpVal(httpCtx.body[k])); });
      } else {
        rawBody = String(httpCtx.body);
        try {
          var parsedB = JSON.parse(rawBody);
          if (parsedB && typeof parsedB === "object") Object.keys(parsedB).forEach(function (k) { postObj.set(k, toPhpVal(parsedB[k])); });
        } catch (e) {
          new URLSearchParams(rawBody).forEach(function (v, k) { postObj.set(k, v); });
        }
      }
    }
    var serverObj = new PhpArray([
      ["REQUEST_METHOD", reqMethod],
      ["REQUEST_URI", reqUri],
      ["PATH_INFO", reqPath],
      ["HTTP_HOST", "localhost:8000"],
    ]);
    var cookieObj = toPhpVal((httpCtx && httpCtx.cookies) || {});
    var sessionObj = toPhpVal((httpCtx && httpCtx.session) || {});

    globalScope["_GET"] = getObj;
    globalScope["_POST"] = postObj;
    globalScope["_SERVER"] = serverObj;
    globalScope["_COOKIE"] = cookieObj;
    globalScope["_SESSION"] = sessionObj;

    // Built-in Exception base class
    classes["Exception"] = {
      name: "Exception",
      extendsName: null,
      consts: {},
      staticProps: {},
      props: [{ name: "message", def: { kind: "lit", value: "" }, vis: "protected" }],
      methods: {
        __construct: { jsFn: function (inst, args) { inst.props.message = args[0] !== undefined ? phpStr(args[0]) : ""; } },
        getMessage: { jsFn: function (inst) { return inst.props.message || ""; } },
      },
    };
    classes["InvalidArgumentException"] = Object.assign({}, classes["Exception"], { name: "InvalidArgumentException", extendsName: "Exception" });
    classes["RuntimeException"] = Object.assign({}, classes["Exception"], { name: "RuntimeException", extendsName: "Exception" });

    var ReturnSig = function (v) { this.val = v; };
    var BreakSig = function () {};
    var ContinueSig = function () {};
    var ThrowSig = function (ex) { this.ex = ex; };

    function getClassDef(name) { return classes[name] || classes[name.replace(/^\\/, "")]; }

    function hasMethod(def, m) {
      var cur = def;
      while (cur) {
        if (cur.methods && cur.methods[m]) return cur.methods[m];
        cur = cur.extendsName ? getClassDef(cur.extendsName) : null;
      }
      return null;
    }

    function callCallable(fn, args, boundThis, clsDef) {
      if (typeof fn === "function") return fn.apply(null, args);
      if (fn && fn.__phpClosure) {
        var sc = Object.assign({}, fn.captured);
        return invokeAstFn(fn.ast, args, sc, fn.thisObj || boundThis, clsDef || fn.clsDef);
      }
      if (fn && fn.__astFn) {
        return invokeAstFn(fn, args, {}, boundThis, clsDef);
      }
      throw new Error("Call to undefined function");
    }

    function invokeAstFn(def, args, localScope, thisObj, clsDef) {
      var prevThis = localScope["this"];
      if (thisObj) localScope["this"] = thisObj;
      // Positional and variadic params
      for (var pi = 0; pi < def.params.length; pi++) {
        var p = def.params[pi];
        if (p.rest) {
          var restArr = new PhpArray();
          for (var ai = pi; ai < args.length; ai++) restArr.set(null, args[ai]);
          localScope[p.name] = restArr;
          if (p.vis && thisObj) thisObj.props[p.name] = restArr;
        } else {
          var val = args[pi] !== undefined ? args[pi] : (p.def ? evalExpr(p.def, localScope, clsDef) : null);
          localScope[p.name] = val;
          if (p.vis && thisObj) thisObj.props[p.name] = val;
        }
      }
      if (def.expr) return evalExpr(def.expr, localScope, clsDef);
      try {
        execBlock(def.body, localScope, clsDef);
      } catch (sig) {
        if (sig instanceof ReturnSig) return sig.val;
        throw sig;
      }
      if (prevThis !== undefined) localScope["this"] = prevThis;
      return null;
    }

    function callMethod(inst, method, args) {
      var def = inst.classDef;
      var m = hasMethod(def, method);
      if (!m) throw new Error("Call to undefined method " + def.name + "::" + method + "()");
      if (m.jsFn) return m.jsFn(inst, args);
      return invokeAstFn(m, args, {}, inst, def);
    }

    function instantiate(name, args) {
      var def = getClassDef(name);
      if (!def) throw new Error("Class '" + name + "' not found");
      var inst = { __phpObj: true, classDef: def, props: {} };
      // Collect chain from base to derived
      var chain = [];
      var c = def;
      while (c) { chain.unshift(c); c = c.extendsName ? getClassDef(c.extendsName) : null; }
      chain.forEach(function (cd) {
        (cd.props || []).forEach(function (pr) {
          if (!pr.isStatic) inst.props[pr.name] = evalExpr(pr.def, globalScope, cd);
        });
      });
      if (hasMethod(def, "__construct")) callMethod(inst, "__construct", args);
      return inst;
    }

    // Built-in functions
    var builtins = {
      strlen: function (s) { return phpStr(s).length; },
      strtolower: function (s) { return phpStr(s).toLowerCase(); },
      strtoupper: function (s) { return phpStr(s).toUpperCase(); },
      ucfirst: function (s) { var t = phpStr(s); return t ? t.charAt(0).toUpperCase() + t.slice(1) : ""; },
      trim: function (s) { return phpStr(s).trim(); },
      ltrim: function (s) { return phpStr(s).replace(/^\s+/, ""); },
      rtrim: function (s) { return phpStr(s).replace(/\s+$/, ""); },
      str_contains: function (h, n) { return phpStr(h).indexOf(phpStr(n)) !== -1; },
      str_starts_with: function (h, n) { return phpStr(h).indexOf(phpStr(n)) === 0; },
      str_ends_with: function (h, n) { var hs = phpStr(h), ns = phpStr(n); return ns === "" || hs.slice(-ns.length) === ns; },
      str_replace: function (search, rep, subj) { return phpStr(subj).split(phpStr(search)).join(phpStr(rep)); },
      substr: function (s, start, len) {
        var str = phpStr(s);
        return len === undefined ? str.slice(start) : (len < 0 ? str.slice(start, len) : str.substr(start, len));
      },
      strpos: function (h, n) { var idx = phpStr(h).indexOf(phpStr(n)); return idx === -1 ? false : idx; },
      explode: function (delim, str) {
        var parts = phpStr(str).split(phpStr(delim));
        var a = new PhpArray(); parts.forEach(function (p) { a.set(null, p); }); return a;
      },
      implode: function (glue, arr) {
        if (isPhpArr(glue) && arr === undefined) { arr = glue; glue = ""; }
        var vals = [];
        if (isPhpArr(arr)) arr.map.forEach(function (v) { vals.push(phpStr(v)); });
        return vals.join(phpStr(glue));
      },
      join: function (glue, arr) { return builtins.implode(glue, arr); },
      sprintf: function (fmt) {
        var args = Array.prototype.slice.call(arguments, 1), ai = 0;
        return phpStr(fmt).replace(/%([.\d]*)([sdf%])/g, function (m, mod, spec) {
          if (spec === "%") return "%";
          var v = args[ai++];
          if (spec === "d") return String(parseInt(v || 0, 10));
          if (spec === "f") {
            var dec = mod && mod.charAt(0) === "." ? parseInt(mod.slice(1), 10) : 6;
            return Number(v || 0).toFixed(dec);
          }
          return phpStr(v);
        });
      },
      printf: function () { outChunks.push(builtins.sprintf.apply(null, arguments)); },
      number_format: function (n, dec) { return Number(n || 0).toFixed(dec || 0); },
      htmlspecialchars: function (s) {
        return phpStr(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
      },
      count: function (v) { return isPhpArr(v) ? v.map.size : 0; },
      array_push: function (arr) {
        for (var k = 1; k < arguments.length; k++) arr.set(null, arguments[k]);
        return arr.map.size;
      },
      array_pop: function (arr) {
        var keys = Array.from(arr.map.keys());
        if (!keys.length) return null;
        var last = keys[keys.length - 1];
        var val = arr.map.get(last);
        arr.map.delete(last);
        return val;
      },
      array_keys: function (arr) {
        var out = new PhpArray();
        arr.map.forEach(function (_, k) { out.set(null, k); });
        return out;
      },
      array_values: function (arr) {
        var out = new PhpArray();
        arr.map.forEach(function (v) { out.set(null, v); });
        return out;
      },
      in_array: function (needle, arr, strict) {
        var found = false;
        arr.map.forEach(function (v) { if (strict ? v === needle : v == needle) found = true; });
        return found;
      },
      array_key_exists: function (key, arr) { return arr.has(key); },
      array_merge: function () {
        var out = new PhpArray();
        for (var i = 0; i < arguments.length; i++) {
          var a = arguments[i];
          if (isPhpArr(a)) a.map.forEach(function (v, k) {
            if (typeof k === "number") out.set(null, v); else out.set(k, v);
          });
        }
        return out;
      },
      array_map: function (fn, arr) {
        var out = new PhpArray();
        arr.map.forEach(function (v, k) { out.set(k, callCallable(fn, [v])); });
        return out;
      },
      array_filter: function (arr, fn) {
        var out = new PhpArray();
        arr.map.forEach(function (v, k) {
          var keep = fn ? phpBool(callCallable(fn, [v, k])) : phpBool(v);
          if (keep) out.set(k, v);
        });
        return out;
      },
      array_reduce: function (arr, fn, init) {
        var acc = init !== undefined ? init : null;
        arr.map.forEach(function (v) { acc = callCallable(fn, [acc, v]); });
        return acc;
      },
      array_sum: function (arr) {
        var s = 0; arr.map.forEach(function (v) { s += Number(v || 0); }); return s;
      },
      array_slice: function (arr, off, len) {
        var entries = Array.from(arr.map.entries()).slice(off, len === undefined ? undefined : off + len);
        var out = new PhpArray();
        entries.forEach(function (e) { out.set(typeof e[0] === "number" ? null : e[0], e[1]); });
        return out;
      },
      array_unique: function (arr) {
        var out = new PhpArray(), seen = [];
        arr.map.forEach(function (v, k) { if (seen.indexOf(v) === -1) { seen.push(v); out.set(k, v); } });
        return out;
      },
      sort: function (arr) {
        var vals = Array.from(arr.map.values()).sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
        arr.map.clear(); arr.nextIdx = 0;
        vals.forEach(function (v) { arr.set(null, v); });
        return true;
      },
      rsort: function (arr) {
        var vals = Array.from(arr.map.values()).sort(function (a, b) { return a > b ? -1 : a < b ? 1 : 0; });
        arr.map.clear(); arr.nextIdx = 0;
        vals.forEach(function (v) { arr.set(null, v); });
        return true;
      },
      usort: function (arr, fn) {
        var vals = Array.from(arr.map.values()).sort(function (a, b) { return Number(callCallable(fn, [a, b]) || 0); });
        arr.map.clear(); arr.nextIdx = 0;
        vals.forEach(function (v) { arr.set(null, v); });
        return true;
      },
      range: function (start, end, step) {
        step = step || 1;
        var out = new PhpArray();
        for (var x = start; step > 0 ? x <= end : x >= end; x += step) out.set(null, x);
        return out;
      },
      abs: Math.abs, round: function (n, p) { var f = Math.pow(10, p || 0); return Math.round(n * f) / f; },
      ceil: Math.ceil, floor: Math.floor, min: Math.min, max: Math.max,
      intval: function (v) { return parseInt(v || 0, 10) || 0; },
      floatval: function (v) { return parseFloat(v || 0) || 0; },
      strval: phpStr, boolval: phpBool,
      is_array: isPhpArr,
      is_string: function (v) { return typeof v === "string"; },
      is_int: function (v) { return typeof v === "number" && Number.isInteger(v); },
      is_numeric: function (v) { return v !== "" && v !== null && !isNaN(Number(v)); },
      is_null: function (v) { return v === null || v === undefined; },
      json_encode: function (v) { return JSON.stringify(toJsVal(v)); },
      json_decode: function (s, assoc) { try { return toPhpVal(JSON.parse(phpStr(s))); } catch (e) { return null; } },
      print_r: function (v, ret) { var s = phpPrintR(v); if (ret) return s; outChunks.push(s); return true; },
      var_dump: function () {
        for (var i = 0; i < arguments.length; i++) outChunks.push(phpDump(arguments[i]) + "\n");
      },
      http_response_code: function (c) { if (c !== undefined) statusCode = Number(c); return statusCode; },
      header: function (h) {
        var c = phpStr(h).indexOf(":");
        if (c !== -1) resHeaders[phpStr(h).slice(0, c).trim().toLowerCase()] = phpStr(h).slice(c + 1).trim();
      },
      file_get_contents: function (p) { if (p === "php://input") return rawBody; return files[normPath(p)] || ""; },
      session_start: function () { return true; },
      setcookie: function (k, v) { cookieObj.set(phpStr(k), phpStr(v)); return true; },
      password_hash: function (p) { return "$2y$10$cq_" + phpStr(p).split("").reverse().join(""); },
      password_verify: function (p, h) { return h === "$2y$10$cq_" + phpStr(p).split("").reverse().join(""); },
      preg_match: function (pat, subj) {
        var m = /^\/(.*)\/([a-z]*)$/.exec(phpStr(pat));
        var re = m ? new RegExp(m[1], m[2]) : new RegExp(phpStr(pat));
        return re.test(phpStr(subj)) ? 1 : 0;
      },
      str_pad: function (s, len, pad) { return phpStr(s).padEnd(len, pad || " "); },
    };

    function evalInterp(raw, scope) {
      // Handle escaped markers and interpolate {$expr} or $var
      var s = raw.replace(/\{\$([\s\S]+?)\}/g, function (_, exprBody) {
        var stmts = parseTokens(tokenizeChunk("$" + exprBody, 1));
        if (stmts[0] && stmts[0].expr) return phpStr(evalExpr(stmts[0].expr, scope));
        return "";
      });
      s = s.replace(/\$([A-Za-z_]\w*)/g, function (_, vName) {
        return phpStr(vName in scope ? scope[vName] : (globalScope[vName] !== undefined ? globalScope[vName] : ""));
      });
      return s.replace(/\x00ESC(.)/g, "$1");
    }

    function readVar(name, scope) {
      if (name in scope) return scope[name];
      if (name in globalScope) return globalScope[name];
      return null;
    }
    function writeVar(name, val, scope) {
      if (scope === globalScope || !(name in scope) && name in globalScope && ["_GET", "_POST", "_SERVER", "_COOKIE", "_SESSION"].indexOf(name) !== -1) {
        globalScope[name] = val;
      } else {
        scope[name] = val;
      }
      return val;
    }

    function evalExpr(node, scope, curCls) {
      if (!node) return null;
      switch (node.kind) {
        case "lit": return node.value;
        case "dstr": return evalInterp(node.value, scope);
        case "var": return readVar(node.name, scope);
        case "id":
          if (node.name in consts) return consts[node.name];
          return node.name;
        case "print": outChunks.push(phpStr(evalExpr(node.expr, scope, curCls))); return 1;
        case "clone": {
          var v = evalExpr(node.expr, scope, curCls);
          if (v && v.__phpObj) return { __phpObj: true, classDef: v.classDef, props: Object.assign({}, v.props) };
          if (isPhpArr(v)) return v.clone();
          return v;
        }
        case "cast": {
          var cv = evalExpr(node.expr, scope, curCls);
          if (node.to === "int") return parseInt(cv || 0, 10) || 0;
          if (node.to === "float") return parseFloat(cv || 0) || 0;
          if (node.to === "string") return phpStr(cv);
          if (node.to === "bool") return phpBool(cv);
          if (node.to === "array") return toPhpVal(cv);
          return cv;
        }
        case "arr": {
          var pa = new PhpArray();
          for (var ai = 0; ai < node.entries.length; ai++) {
            var en = node.entries[ai];
            if (en.spread) {
              var sp = evalExpr(en.spread, scope, curCls);
              if (isPhpArr(sp)) sp.map.forEach(function (sv, sk) { pa.set(typeof sk === "number" ? null : sk, sv); });
            } else {
              var kk = en.key ? evalExpr(en.key, scope, curCls) : null;
              var vv = evalExpr(en.val, scope, curCls);
              pa.set(kk, vv);
            }
          }
          return pa;
        }
        case "index": {
          var t = evalExpr(node.target, scope, curCls);
          var k = evalExpr(node.key, scope, curCls);
          if (isPhpArr(t)) {
            var v = t.get(k);
            return v === undefined ? null : v;
          }
          if (typeof t === "string") return t.charAt(Number(k)) || "";
          return null;
        }
        case "prop": {
          var obj = evalExpr(node.target, scope, curCls);
          if (node.nullsafe && (obj === null || obj === undefined)) return null;
          if (obj && obj.__phpObj) return obj.props[node.prop] !== undefined ? obj.props[node.prop] : null;
          if (obj && obj.__phpEnum && (node.prop === "name" || node.prop === "value")) return obj[node.prop];
          return null;
        }
        case "sprop": {
          var cName = node.clsExpr.kind === "id" ? node.clsExpr.name : "";
          var def = (cName === "self" || cName === "static") ? curCls : getClassDef(cName);
          if (def && def.enumCases) {
            def._enumSingletons = def._enumSingletons || {};
            for (var ei = 0; ei < def.enumCases.length; ei++) {
              if (def.enumCases[ei].name === node.name) {
                if (!def._enumSingletons[node.name]) {
                  def._enumSingletons[node.name] = { __phpEnum: true, enumName: def.name, name: node.name, value: def.enumCases[ei].valueExpr ? evalExpr(def.enumCases[ei].valueExpr, globalScope, def) : node.name };
                }
                return def._enumSingletons[node.name];
              }
            }
          }
          if (def && def.consts && node.name in def.consts) return evalExpr(def.consts[node.name], globalScope, def);
          if (def && def.staticProps && node.name in def.staticProps) return def.staticProps[node.name];
          return null;
        }
        case "scall": {
          var cName2 = node.clsExpr.kind === "id" ? node.clsExpr.name : "";
          var def2 = cName2 === "parent" && curCls ? getClassDef(curCls.extendsName) : (cName2 === "self" || cName2 === "static") ? curCls : getClassDef(cName2);
          var sargs = evalArgs(node.args, scope, curCls);
          if (def2 && def2.enumCases && node.method === "cases") {
            var ca = new PhpArray();
            def2.enumCases.forEach(function (ec) { ca.set(null, { __phpEnum: true, enumName: def2.name, name: ec.name }); });
            return ca;
          }
          var sm = def2 ? hasMethod(def2, node.method) : null;
          if (!sm) throw new Error("Call to undefined method " + cName2 + "::" + node.method + "()");
          var thisBind = cName2 === "parent" ? scope["this"] : null;
          return invokeAstFn(sm, sargs, {}, thisBind, def2);
        }
        case "mcall": {
          var target = evalExpr(node.target, scope, curCls);
          if (node.nullsafe && (target === null || target === undefined)) return null;
          var margs = evalArgs(node.args, scope, curCls);
          return callMethod(target, node.method, margs);
        }
        case "new": {
          var nargs = evalArgs(node.args, scope, curCls);
          return instantiate(node.cls, nargs);
        }
        case "call": {
          var cargs = evalArgs(node.args, scope, curCls);
          if (node.callee.kind === "id") {
            var fnName = node.callee.name;
            if (fnName === "isset") return cargs.length > 0 && cargs[0] !== null && cargs[0] !== undefined;
            if (fnName === "empty") return !phpBool(cargs[0]);
            if (builtins[fnName]) return builtins[fnName].apply(null, cargs);
            if (functions[fnName]) return invokeAstFn(functions[fnName], cargs, {}, null, null);
            throw new Error("Call to undefined function " + fnName + "()");
          }
          var fnVal = evalExpr(node.callee, scope, curCls);
          if (typeof fnVal === "string" && builtins[fnVal]) return builtins[fnVal].apply(null, cargs);
          if (typeof fnVal === "string" && functions[fnVal]) return invokeAstFn(functions[fnVal], cargs, {}, null, null);
          return callCallable(fnVal, cargs, null, curCls);
        }
        case "arrow":
          return { __phpClosure: true, ast: { params: node.params, expr: node.expr }, captured: Object.assign({}, scope), thisObj: scope["this"], clsDef: curCls };
        case "closure": {
          var cap = {};
          (node.useVars || []).forEach(function (vn) { cap[vn] = readVar(vn, scope); });
          return { __phpClosure: true, ast: { params: node.params, body: node.body }, captured: cap, thisObj: scope["this"], clsDef: curCls };
        }
        case "unary": {
          var u = evalExpr(node.expr, scope, curCls);
          if (node.op === "!") return !phpBool(u);
          if (node.op === "-") return -Number(u);
          return +Number(u);
        }
        case "inc": {
          var cur = Number(evalExpr(node.expr, scope, curCls) || 0);
          var nxt = cur + node.delta;
          assignTarget(node.expr, nxt, scope, curCls);
          return node.prefix ? nxt : cur;
        }
        case "assign": {
          var rval = evalExpr(node.right, scope, curCls);
          if (node.op === "=") return assignTarget(node.left, rval, scope, curCls);
          var curV = evalExpr(node.left, scope, curCls);
          if (node.op === "??=") return curV !== null && curV !== undefined ? curV : assignTarget(node.left, rval, scope, curCls);
          var nval = node.op === ".=" ? phpStr(curV) + phpStr(rval)
            : node.op === "+=" ? Number(curV) + Number(rval)
            : node.op === "-=" ? Number(curV) - Number(rval)
            : node.op === "*=" ? Number(curV) * Number(rval)
            : node.op === "/=" ? Number(curV) / Number(rval)
            : Number(curV) % Number(rval);
          return assignTarget(node.left, nval, scope, curCls);
        }
        case "ternary": return phpBool(evalExpr(node.cond, scope, curCls)) ? evalExpr(node.t, scope, curCls) : evalExpr(node.f, scope, curCls);
        case "elvis": {
          var lv = evalExpr(node.left, scope, curCls);
          return phpBool(lv) ? lv : evalExpr(node.right, scope, curCls);
        }
        case "instanceof": {
          var obj2 = evalExpr(node.left, scope, curCls);
          if (!obj2 || !obj2.__phpObj) return false;
          var c = obj2.classDef;
          while (c) {
            if (c.name === node.cls || (c.impls && c.impls.indexOf(node.cls) !== -1)) return true;
            c = c.extendsName ? getClassDef(c.extendsName) : null;
          }
          return false;
        }
        case "match": {
          var dv = evalExpr(node.disc, scope, curCls);
          for (var mi = 0; mi < node.arms.length; mi++) {
            var arm = node.arms[mi];
            if (arm.isDefault) return evalExpr(arm.res, scope, curCls);
            for (var ki = 0; ki < arm.keys.length; ki++) {
              if (evalExpr(arm.keys[ki], scope, curCls) === dv) return evalExpr(arm.res, scope, curCls);
            }
          }
          return null;
        }
        case "bin": {
          if (node.op === "&&") return phpBool(evalExpr(node.left, scope, curCls)) && phpBool(evalExpr(node.right, scope, curCls));
          if (node.op === "||") return phpBool(evalExpr(node.left, scope, curCls)) || phpBool(evalExpr(node.right, scope, curCls));
          if (node.op === "??") {
            var l2 = evalExpr(node.left, scope, curCls);
            return l2 !== null && l2 !== undefined ? l2 : evalExpr(node.right, scope, curCls);
          }
          var l = evalExpr(node.left, scope, curCls);
          var r = evalExpr(node.right, scope, curCls);
          switch (node.op) {
            case ".": return phpStr(l) + phpStr(r);
            case "+": return (isPhpArr(l) && isPhpArr(r)) ? builtins.array_merge(l, r) : Number(l) + Number(r);
            case "-": return Number(l) - Number(r);
            case "*": return Number(l) * Number(r);
            case "/": return Number(l) / Number(r);
            case "%": return Number(l) % Number(r);
            case "**": return Math.pow(Number(l), Number(r));
            case "==": return l == r;
            case "===": return l === r;
            case "!=": return l != r;
            case "!==": return l !== r;
            case "<": return l < r;
            case ">": return l > r;
            case "<=": return l <= r;
            case ">=": return l >= r;
            case "<=>": return l < r ? -1 : l > r ? 1 : 0;
          }
        }
      }
      return null;
    }

    function evalArgs(args, scope, curCls) {
      var out = [];
      for (var i = 0; i < args.length; i++) {
        var val = evalExpr(args[i].expr, scope, curCls);
        if (args[i].spread && isPhpArr(val)) {
          val.map.forEach(function (v) { out.push(v); });
        } else {
          out.push(val);
        }
      }
      return out;
    }

    function assignTarget(left, val, scope, curCls) {
      if (left.kind === "var") return writeVar(left.name, val, scope);
      if (left.kind === "arr") {
        // Destructuring [$a, $b] = $arr;
        for (var i = 0; i < left.entries.length; i++) {
          var en = left.entries[i];
          var k = en.key ? evalExpr(en.key, scope, curCls) : i;
          var item = isPhpArr(val) ? val.get(k) : null;
          assignTarget(en.val, item !== undefined ? item : null, scope, curCls);
        }
        return val;
      }
      if (left.kind === "index") {
        var arr = evalExpr(left.target, scope, curCls);
        if (!isPhpArr(arr)) { arr = new PhpArray(); assignTarget(left.target, arr, scope, curCls); }
        var k = left.key ? evalExpr(left.key, scope, curCls) : null;
        return arr.set(k, val);
      }
      if (left.kind === "prop") {
        var obj = evalExpr(left.target, scope, curCls);
        if (obj && obj.__phpObj) obj.props[left.prop] = val;
        return val;
      }
      if (left.kind === "sprop") {
        var scName = left.clsExpr.kind === "id" ? left.clsExpr.name : "";
        var scDef = (scName === "self" || scName === "static") ? curCls : getClassDef(scName);
        if (scDef && scDef.staticProps) scDef.staticProps[left.name] = val;
        return val;
      }
      return val;
    }

    function runFile(filePath, scope) {
      var p = normPath(filePath);
      if (!(p in files)) throw new Error("Failed opening required '" + p + "'");
      included[p] = true;
      var ast = parseTokens(tokenizeFile(files[p]));
      execBlock(ast, scope, null, p);
    }

    function execBlock(stmts, scope, curCls, curFile) {
      // Hoist function and class declarations
      for (var hi = 0; hi < stmts.length; hi++) {
        var hs = stmts[hi];
        if (hs.kind === "fnDecl") {
          functions[hs.name] = Object.assign({ __astFn: true }, hs);
        } else if (hs.kind === "classDecl") {
          var cdef = {
            name: hs.name, declType: hs.declType, extendsName: hs.extendsName, impls: hs.impls,
            props: hs.props, methods: Object.assign({}, hs.methods), consts: hs.consts,
            enumCases: hs.enumCases, staticProps: {},
          };
          (hs.props || []).forEach(function (sp) {
            if (sp.isStatic) cdef.staticProps[sp.name] = evalExpr(sp.def, globalScope, cdef);
          });
          (hs.traits || []).forEach(function (tn) {
            var td = getClassDef(tn);
            if (td && td.methods) Object.keys(td.methods).forEach(function (mn) { if (!cdef.methods[mn]) cdef.methods[mn] = td.methods[mn]; });
          });
          classes[hs.name] = cdef;
        }
      }
      for (var si = 0; si < stmts.length; si++) {
        var st = stmts[si];
        if (!st || st.kind === "empty" || st.kind === "fnDecl" || st.kind === "classDecl") continue;
        switch (st.kind) {
          case "block": execBlock(st.body, scope, curCls, curFile); break;
          case "const": consts[st.name] = evalExpr(st.expr, scope, curCls); break;
          case "expr": evalExpr(st.expr, scope, curCls); break;
          case "echo":
            for (var ei = 0; ei < st.exprs.length; ei++) outChunks.push(phpStr(evalExpr(st.exprs[ei], scope, curCls)));
            break;
          case "include": {
            var incPath = phpStr(evalExpr(st.pathExpr, scope, curCls));
            var baseDir = dirOf(curFile || entryFile);
            var resolved = normPath(baseDir ? baseDir + "/" + incPath : incPath);
            if (!(resolved in files)) resolved = normPath(incPath);
            if (st.once && included[resolved]) break;
            runFile(resolved, scope);
            break;
          }
          case "if": {
            var done = false;
            if (phpBool(evalExpr(st.cond, scope, curCls))) { execBlock(st.thenB, scope, curCls, curFile); done = true; }
            for (var ii = 0; !done && ii < st.elseIfs.length; ii++) {
              if (phpBool(evalExpr(st.elseIfs[ii].cond, scope, curCls))) { execBlock(st.elseIfs[ii].body, scope, curCls, curFile); done = true; }
            }
            if (!done && st.elseB) execBlock(st.elseB, scope, curCls, curFile);
            break;
          }
          case "while": {
            var wg = 0;
            while (phpBool(evalExpr(st.cond, scope, curCls))) {
              if (++wg > 50000) throw new Error("Maximum loop iterations exceeded");
              try { execBlock(st.body, scope, curCls, curFile); }
              catch (sig) { if (sig instanceof ContinueSig) continue; if (sig instanceof BreakSig) break; throw sig; }
            }
            break;
          }
          case "dowhile": {
            var dg = 0;
            do {
              if (++dg > 50000) throw new Error("Maximum loop iterations exceeded");
              try { execBlock(st.body, scope, curCls, curFile); }
              catch (sig) { if (sig instanceof ContinueSig) continue; if (sig instanceof BreakSig) break; throw sig; }
            } while (phpBool(evalExpr(st.cond, scope, curCls)));
            break;
          }
          case "for": {
            if (st.init) evalExpr(st.init, scope, curCls);
            var fg = 0;
            while (!st.cond || phpBool(evalExpr(st.cond, scope, curCls))) {
              if (++fg > 50000) throw new Error("Maximum loop iterations exceeded");
              try { execBlock(st.body, scope, curCls, curFile); }
              catch (sig) { if (sig instanceof BreakSig) break; if (!(sig instanceof ContinueSig)) throw sig; }
              if (st.upd) evalExpr(st.upd, scope, curCls);
            }
            break;
          }
          case "foreach": {
            var srcArr = evalExpr(st.src, scope, curCls);
            if (isPhpArr(srcArr)) {
              var entries = Array.from(srcArr.map.entries());
              for (var fi = 0; fi < entries.length; fi++) {
                if (st.keyVar) scope[st.keyVar] = entries[fi][0];
                scope[st.valVar] = entries[fi][1];
                try { execBlock(st.body, scope, curCls, curFile); }
                catch (sig) { if (sig instanceof ContinueSig) continue; if (sig instanceof BreakSig) break; throw sig; }
              }
            }
            break;
          }
          case "switch": {
            var sv = evalExpr(st.disc, scope, curCls), matched = false;
            try {
              for (var sci = 0; sci < st.cases.length; sci++) {
                var c = st.cases[sci];
                if (!matched && !c.isDefault && evalExpr(c.test, scope, curCls) == sv) matched = true;
                if (matched || (!matched && c.isDefault)) { matched = true; execBlock(c.body, scope, curCls, curFile); }
              }
            } catch (sig) { if (!(sig instanceof BreakSig)) throw sig; }
            break;
          }
          case "try": {
            try { execBlock(st.tryBody, scope, curCls, curFile); }
            catch (sig) {
              if (sig instanceof ThrowSig && st.catches.length) {
                var c0 = st.catches[0];
                if (c0.varName) scope[c0.varName] = sig.ex;
                execBlock(c0.body, scope, curCls, curFile);
              } else {
                if (st.finBody) execBlock(st.finBody, scope, curCls, curFile);
                throw sig;
              }
            }
            if (st.finBody) execBlock(st.finBody, scope, curCls, curFile);
            break;
          }
          case "throw": throw new ThrowSig(evalExpr(st.expr, scope, curCls));
          case "return": throw new ReturnSig(st.expr ? evalExpr(st.expr, scope, curCls) : null);
          case "break": throw new BreakSig();
          case "continue": throw new ContinueSig();
        }
      }
    }

    var runErr = null;
    try {
      runFile(entryFile, globalScope);
    } catch (e) {
      if (e instanceof ThrowSig) {
        var msg = e.ex && e.ex.props ? e.ex.props.message : String(e.ex);
        runErr = "Uncaught Exception: " + msg;
      } else {
        runErr = e && e.message ? e.message : String(e);
      }
    }

    var fullOut = outChunks.join("");
    return {
      out: fullOut.replace(/[ \t]+$/gm, "").trim(),
      rawOut: fullOut,
      status: statusCode,
      headers: resHeaders,
      error: runErr,
      globalScope: globalScope,
      functions: functions,
      cookies: toJsVal(cookieObj),
      session: toJsVal(sessionObj),
      evalSnippet: function (phpSnippet) {
        var prevLen = outChunks.length;
        var stmts = parseTokens(tokenizeChunk(phpSnippet, 1));
        try { execBlock(stmts, globalScope, null, entryFile); }
        catch (sig) { if (sig instanceof ReturnSig) return toJsVal(sig.val); throw sig; }
        return outChunks.slice(prevLen).join("");
      },
      callFn: function (name) {
        var args = Array.prototype.slice.call(arguments, 1).map(toPhpVal);
        if (!functions[name]) throw new Error("Function " + name + " not defined");
        return toJsVal(invokeAstFn(functions[name], args, {}, null, null));
      },
    };
  }

  var entry = files["index.php"] ? "index.php" : Object.keys(files)[0];
  var initial = executePhp(entry, null);
  var logs = initial.rawOut ? initial.rawOut.replace(/\n$/, "").split("\n") : [];

  function toRegex(s) {
    var m = /^\/(.*)\/([a-z]*)$/.exec(s);
    return m ? new RegExp(m[1], m[2]) : new RegExp(s);
  }

  var sessionStore = Object.assign({}, initial.session);
  var cookieStore = Object.assign({}, initial.cookies);

  function req(method, uri, body) {
    var r = executePhp(entry, { method: String(method || "GET").toUpperCase(), uri: uri || "/", body: body, session: sessionStore, cookies: cookieStore });
    if (r.error) throw new Error(r.error);
    sessionStore = Object.assign(sessionStore, r.session);
    cookieStore = Object.assign(cookieStore, r.cookies);
    return {
      status: r.status,
      headers: r.headers,
      body: r.rawOut.trim(),
      json: function () { return JSON.parse(r.rawOut); },
    };
  }

  var results = tests.map(function (t) {
    if (t.type === "code") return { name: t.name, passed: toRegex(t.value).test(source) };
    if (t.type === "nocode") return { name: t.name, passed: !toRegex(t.value).test(source) };
    if (initial.error) return { name: t.name, passed: false, message: initial.error };
    if (t.type === "output") {
      var exp = String(t.value).replace(/\\n/g, "\n").trim();
      var ok = initial.out === exp;
      return { name: t.name, passed: ok, message: ok ? undefined : "Expected output:\n" + exp };
    }
    if (t.type === "includes") {
      var exp2 = String(t.value).replace(/\\n/g, "\n").trim();
      return { name: t.name, passed: initial.out.indexOf(exp2) !== -1 };
    }
    if (t.type === "expr") {
      try {
        var fn = new Function("$out", "$logs", "$var", "$call", "$evalPhp", "$req", '"use strict"; return (' + t.value + ");");
        var res = fn(
          function () { return initial.out; },
          function () { return logs.slice(); },
          function (n) { return toJsVal(initial.globalScope[String(n).replace(/^\$/, "")]); },
          function () { return initial.callFn.apply(null, arguments); },
          function (s) { return initial.evalSnippet(s); },
          req
        );
        return { name: t.name, passed: !!res };
      } catch (e) {
        return { name: t.name, passed: false, message: String(e && e.message || e) };
      }
    }
    return { name: t.name, passed: false, message: "Unknown test type" };
  });

  return Promise.resolve({ logs: logs, error: initial.error || undefined, results: results });
}
`;

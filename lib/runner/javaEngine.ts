/**
 * Shared Java lexer, recursive-descent AST parser, and interpreter.
 * Used by Java console lessons (javaHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside JAVA_ENGINE_SOURCE.
 */
export const JAVA_ENGINE_SOURCE = String.raw`
function __cq_java_engine(inputFiles, source, hostEnv) {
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
      var lines = printBuf.split("\n");
      for (var i = 0; i < lines.length; i++) onPrint(lines[i]);
      printBuf = "";
    } else if (printBuf.indexOf("\n") !== -1) {
      var parts = printBuf.split("\n");
      for (var j = 0; j < parts.length - 1; j++) onPrint(parts[j]);
      printBuf = parts[parts.length - 1];
    }
  }

  function flushPrint() {
    if (!onPrintInline && printBuf.length > 0) {
      onPrint(printBuf);
      printBuf = "";
    }
  }

  function jErr(msg, typeName) {
    var e = new Error(msg);
    e.__jType = typeName || "RuntimeException";
    return e;
  }

  function isNullish(v) {
    return v === null || v === undefined;
  }

  function makeChar(ch) {
    var s = String(ch || "\0");
    var c = s.length ? s.charAt(0) : "\0";
    return { __jChar: true, ch: c, code: c.charCodeAt(0) };
  }

  function makeArray(elemType, items) {
    return { __jArray: true, elemType: elemType || "Object", items: items || [] };
  }

  function makeList(items, mutable) {
    return { __jList: true, items: (items || []).slice(), mutable: mutable !== false };
  }

  function makeSet(items, mutable) {
    var out = [];
    (items || []).forEach(function (x) {
      if (!out.some(function (y) { return javaEquals(x, y); })) out.push(x);
    });
    return { __jSet: true, items: out, mutable: mutable !== false };
  }

  function makeMap(entries, mutable) {
    var out = [];
    (entries || []).forEach(function (kv) {
      var k = kv[0], v = kv[1];
      var idx = out.findIndex(function (e) { return javaEquals(e[0], k); });
      if (idx >= 0) out[idx][1] = v;
      else out.push([k, v]);
    });
    return { __jMap: true, entries: out, mutable: mutable !== false };
  }

  function makeOptional(present, val) {
    return { __jOptional: true, present: !!present, value: present ? val : null };
  }

  function makeBoxedInt(val) {
    return { __jBoxedInt: true, value: Math.trunc(Number(val)) };
  }

  function unboxVal(v) {
    if (v && v.__jBoxedInt) return v.value;
    if (v && v.__jChar) return v.code;
    return v;
  }

  function asNumber(v) {
    if (v && v.__jChar) return v.code;
    if (v && v.__jBoxedInt) return v.value;
    return Number(v);
  }

  function isNumeric(v) {
    return typeof v === "number" || !!(v && v.__jChar) || !!(v && v.__jBoxedInt);
  }

  function javaEquals(a, b) {
    if (a === b) return true;
    if (isNullish(a) || isNullish(b)) return isNullish(a) && isNullish(b);
    if (a && a.__jChar && b && b.__jChar) return a.code === b.code;
    if (a && a.__jBoxedInt) return javaEquals(a.value, b);
    if (b && b.__jBoxedInt) return javaEquals(a, b.value);
    if (a && a.__jEnum && b && b.__jEnum) return a.enumName === b.enumName && a.name === b.name;
    if (a && a.__jList && b && b.__jList) {
      if (a.items.length !== b.items.length) return false;
      for (var i = 0; i < a.items.length; i++) {
        if (!javaEquals(a.items[i], b.items[i])) return false;
      }
      return true;
    }
    if (a && a.__jSet && b && b.__jSet) {
      if (a.items.length !== b.items.length) return false;
      for (var s = 0; s < a.items.length; s++) {
        if (!b.items.some(function (y) { return javaEquals(y, a.items[s]); })) return false;
      }
      return true;
    }
    if (a && a.__jMap && b && b.__jMap) {
      if (a.entries.length !== b.entries.length) return false;
      for (var m = 0; m < a.entries.length; m++) {
        var pair = a.entries[m];
        var found = b.entries.find(function (e) { return javaEquals(e[0], pair[0]); });
        if (!found || !javaEquals(found[1], pair[1])) return false;
      }
      return true;
    }
    if (a && a.__jOptional && b && b.__jOptional) {
      if (a.present !== b.present) return false;
      return !a.present || javaEquals(a.value, b.value);
    }
    if (a && a.__jInstance && b && b.__jInstance) {
      if (a.__class !== b.__class) return false;
      if (a.__class.isRecord) {
        var rf = a.__class.recordFields || [];
        for (var r = 0; r < rf.length; r++) {
          var fn = rf[r].name;
          if (!javaEquals(a.fields[fn], b.fields[fn])) return false;
        }
        return true;
      }
      return a === b;
    }
    return false;
  }

  function fmtVal(v) {
    if (v === null || v === undefined) return "null";
    if (v && v.__jChar) return v.ch;
    if (v && v.__jBoxedInt) return String(v.value);
    if (typeof v === "boolean" || typeof v === "number" || typeof v === "string") return String(v);
    if (v && v.__jList) return "[" + v.items.map(fmtVal).join(", ") + "]";
    if (v && v.__jSet) return "[" + v.items.map(fmtVal).join(", ") + "]";
    if (v && v.__jMap) {
      return "{" + v.entries.map(function (kv) { return fmtVal(kv[0]) + "=" + fmtVal(kv[1]); }).join(", ") + "}";
    }
    if (v && v.__jMapEntry) return fmtVal(v.key) + "=" + fmtVal(v.value);
    if (v && v.__jArray) return "[Array@" + v.elemType + "]";
    if (v && v.__jOptional) return v.present ? "Optional[" + fmtVal(v.value) + "]" : "Optional.empty";
    if (v && v.__jError) return (v.typeName || "Exception") + (v.message ? ": " + v.message : "");
    if (v && v.__jEnum) {
      if (v.__syncToString) {
        var es = v.__syncToString();
        if (typeof es === "string") return es;
      }
      return v.name;
    }
    if (v && v.__jInstance) {
      if (v.__syncToString) {
        var cs = v.__syncToString();
        if (typeof cs === "string") return cs;
      }
      if (v.__class.isRecord) {
        var rf = v.__class.recordFields || [];
        return v.__class.name + "[" + rf.map(function (f) { return f.name + "=" + fmtVal(v.fields[f.name]); }).join(", ") + "]";
      }
      if (isSubclassOf(v.__class, "Throwable")) {
        var msg = v.fields.detailMessage;
        return v.__class.name + (msg !== null && msg !== undefined ? ": " + fmtVal(msg) : "");
      }
      return v.__class.name + "@instance";
    }
    if (Array.isArray(v)) return "[" + v.map(fmtVal).join(", ") + "]";
    return String(v);
  }

  function javaFormat(fmt, args) {
    var out = "";
    var argIdx = 0;
    for (var i = 0; i < fmt.length; i++) {
      var ch = fmt.charAt(i);
      if (ch !== "%") { out += ch; continue; }
      if (i + 1 < fmt.length && fmt.charAt(i + 1) === "%") { out += "%"; i++; continue; }
      if (i + 1 < fmt.length && fmt.charAt(i + 1) === "n") { out += "\n"; i++; continue; }
      var m = /^%([+0,\s#\-]*)(\d+)?(?:\.(\d+))?([sdfbcxX%n])/.exec(fmt.slice(i));
      if (!m) { out += ch; continue; }
      var flags = m[1] || "";
      var width = m[2] ? parseInt(m[2], 10) : 0;
      var prec = m[3] !== undefined ? parseInt(m[3], 10) : null;
      var spec = m[4];
      i += m[0].length - 1;
      if (spec === "%") { out += "%"; continue; }
      if (spec === "n") { out += "\n"; continue; }
      var val = args[argIdx++];
      var rendered = "";
      if (spec === "s") {
        rendered = fmtVal(val);
        if (prec !== null) rendered = rendered.slice(0, prec);
      } else if (spec === "d") {
        var n = Math.trunc(asNumber(val));
        var sign = n < 0 ? "-" : (flags.indexOf("+") !== -1 ? "+" : "");
        var absStr = String(Math.abs(n));
        if (flags.indexOf(",") !== -1) absStr = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        if (flags.indexOf("0") !== -1 && flags.indexOf("-") === -1 && width > sign.length + absStr.length) {
          while (sign.length + absStr.length < width) absStr = "0" + absStr;
        }
        rendered = sign + absStr;
      } else if (spec === "f") {
        var fn = asNumber(val);
        var p = prec !== null ? prec : 6;
        rendered = fn.toFixed(p);
      } else if (spec === "b") {
        rendered = (val === null || val === undefined) ? "false" : (typeof val === "boolean" ? String(val) : "true");
      } else if (spec === "c") {
        rendered = (val && val.__jChar) ? val.ch : (typeof val === "number" ? String.fromCharCode(val) : fmtVal(val).charAt(0));
      } else if (spec === "x" || spec === "X") {
        var hx = Math.trunc(asNumber(val)).toString(16);
        rendered = spec === "X" ? hx.toUpperCase() : hx;
      }
      if (width > rendered.length) {
        var pad = "";
        for (var pi = 0; pi < width - rendered.length; pi++) pad += " ";
        rendered = flags.indexOf("-") !== -1 ? rendered + pad : pad + rendered;
      }
      out += rendered;
    }
    return out;
  }

  var KEYWORDS = {
    "package":1,"import":1,"public":1,"private":1,"protected":1,"static":1,"final":1,
    "abstract":1,"class":1,"interface":1,"enum":1,"record":1,"extends":1,"implements":1,
    "void":1,"return":1,"if":1,"else":1,"switch":1,"case":1,"default":1,"yield":1,
    "for":1,"while":1,"do":1,"break":1,"continue":1,"new":1,"this":1,"super":1,
    "try":1,"catch":1,"finally":1,"throw":1,"throws":1,"instanceof":1,
    "true":1,"false":1,"null":1,"var":1,
    "int":1,"double":1,"boolean":1,"char":1,"long":1,"float":1,"short":1,"byte":1
  };

  var PRIMITIVES = {
    "int":1,"double":1,"boolean":1,"char":1,"long":1,"float":1,"short":1,"byte":1,"void":1
  };

  // ---- Lexer ----
  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length, line = 1;

    function scanString(textBlock) {
      var cur = "";
      if (textBlock) {
        while (i < len && (src.charAt(i) === " " || src.charAt(i) === "\t")) i++;
        if (src.charAt(i) === "\r") i++;
        if (src.charAt(i) === "\n") { line++; i++; }
      }
      while (i < len) {
        if (textBlock) {
          if (src.slice(i, i + 3) === '"""') {
            i += 3;
            return cur;
          }
        } else {
          if (src.charAt(i) === '"') {
            i++;
            return cur;
          }
          if (src.charAt(i) === "\n") throw jErr("Unterminated string literal on line " + line);
        }
        var c = src.charAt(i);
        if (c === "\n") line++;
        if (c === "\\" && i + 1 < len) {
          var nx = src.charAt(i + 1);
          i += 2;
          cur += nx === "n" ? "\n" : nx === "t" ? "\t" : nx === "r" ? "\r" : nx === "\\" ? "\\" : nx === '"' ? '"' : nx === "'" ? "'" : nx;
          continue;
        }
        cur += c;
        i++;
      }
      throw jErr("Unterminated string literal on line " + line);
    }

    while (i < len) {
      var ch = src.charAt(i);
      if (ch === "\n") { line++; i++; continue; }
      if (/\s/.test(ch)) { i++; continue; }
      if (src.slice(i, i + 2) === "//") {
        while (i < len && src.charAt(i) !== "\n") i++;
        continue;
      }
      if (src.slice(i, i + 2) === "/*") {
        i += 2;
        while (i < len && src.slice(i, i + 2) !== "*/") {
          if (src.charAt(i) === "\n") line++;
          i++;
        }
        i += 2;
        continue;
      }
      if (ch === "@") {
        var am = /^@[A-Za-z_][A-Za-z0-9_.]*/.exec(src.slice(i));
        if (am) {
          tokens.push({ type: "ATTR", value: am[0], line: line });
          i += am[0].length;
          continue;
        }
      }
      if (ch === '"') {
        var isTB = src.slice(i, i + 3) === '"""';
        i += isTB ? 3 : 1;
        tokens.push({ type: "STR", value: scanString(isTB), line: line });
        continue;
      }
      if (ch === "'") {
        i++;
        var cv = "";
        if (src.charAt(i) === "\\") {
          var esc = src.charAt(i + 1);
          i += 2;
          cv = esc === "n" ? "\n" : esc === "t" ? "\t" : esc === "r" ? "\r" : esc === "0" ? "\0" : esc;
        } else {
          cv = src.charAt(i++);
        }
        if (src.charAt(i) !== "'") throw jErr("Unterminated char literal on line " + line);
        i++;
        tokens.push({ type: "CHAR", value: cv, line: line });
        continue;
      }
      if (/[0-9]/.test(ch)) {
        var hm = /^0[xX][0-9a-fA-F_]+[lL]?/.exec(src.slice(i));
        if (hm) {
          var hClean = hm[0].replace(/[_lL]/g, "");
          tokens.push({ type: "NUM", value: parseInt(hClean, 16), isInt: true, line: line });
          i += hm[0].length;
          continue;
        }
        var nm = /^\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?[fFdDlL]?/.exec(src.slice(i));
        var rawNum = nm[0];
        var isInt = !/[.eEfFdD]/.test(rawNum);
        var clean = rawNum.replace(/[_fFdDlL]/g, "");
        tokens.push({ type: "NUM", value: Number(clean), isInt: isInt, line: line });
        i += rawNum.length;
        continue;
      }
      var three = src.slice(i, i + 3);
      if (three === "..." || three === ">>>" || three === ">>=" || three === "<<=") {
        tokens.push({ type: "SYM", value: three, line: line });
        i += 3;
        continue;
      }
      var two = src.slice(i, i + 2);
      if (["==", "!=", "<=", ">=", "&&", "||", "->", "::", "+=", "-=", "*=", "/=", "%=", "++", "--", "<<", ">>"].indexOf(two) !== -1) {
        tokens.push({ type: "SYM", value: two, line: line });
        i += 2;
        continue;
      }
      if ("{}()[];:,.+-*/%<>=!&|?^~".indexOf(ch) !== -1) {
        tokens.push({ type: "SYM", value: ch, line: line });
        i++;
        continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        var im = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i));
        var word = im[0];
        tokens.push({ type: KEYWORDS[word] ? "KW" : "ID", value: word, line: line });
        i += word.length;
        continue;
      }
      throw jErr("Unexpected character '" + ch + "' on line " + line);
    }
    return tokens;
  }

  // ---- Parser ----
  function parseTokens(tokens) {
    var pos = 0;
    var noLambda = false;
    function peek(off) { return tokens[pos + (off || 0)] || null; }
    function isSym(v, off) { var t = peek(off); return !!(t && t.type === "SYM" && t.value === v); }
    function isKw(v, off) { var t = peek(off); return !!(t && t.type === "KW" && t.value === v); }
    function isId(v, off) { var t = peek(off); return !!(t && t.type === "ID" && (v === undefined || t.value === v)); }
    function expect(type, val) {
      var t = peek();
      if (!t || (type && t.type !== type) || (val !== undefined && t.value !== val)) {
        throw jErr("Expected " + (val || type) + (t ? " near '" + t.value + "' line " + t.line : " at end of file"));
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

    function looksLikeGenericAt(start) {
      var idx = start;
      if (!tokens[idx] || tokens[idx].value !== "<") return -1;
      idx++;
      var d = 1;
      while (idx < tokens.length && d > 0) {
        var t = tokens[idx++];
        if (t.value === "<") d++;
        else if (t.value === ">") d--;
        else if (t.value === ">>") { d -= 2; if (d < 0) return -1; }
        else if (t.value === ">>>") { d -= 3; if (d < 0) return -1; }
        else if (t.type === "ID" || t.value === "," || t.value === "?" || t.value === "." || t.value === "[" || t.value === "]" || t.value === "extends" || t.value === "super" || t.value === "&") {}
        else return -1;
      }
      return d === 0 ? idx : -1;
    }

    function parseTypeRef() {
      var t = peek();
      if (!t || (t.type !== "ID" && t.type !== "KW")) return null;
      var base = tokens[pos++].value;
      while (isSym(".") && peek(1)) {
        pos++;
        base += "." + tokens[pos++].value;
      }
      if (isSym("<")) {
        var endG = looksLikeGenericAt(pos);
        if (endG !== -1) pos = endG;
      }
      var dims = 0;
      while (isSym("[") && isSym("]", 1)) {
        pos += 2;
        dims++;
      }
      var isVararg = false;
      if (isSym("...")) {
        pos++;
        isVararg = true;
        dims++;
      }
      return { base: base, dims: dims, isVararg: isVararg };
    }

    function tryParseTypeAt(start) {
      var saved = pos;
      pos = start;
      var t = peek();
      if (!t || !(t.type === "ID" || (t.type === "KW" && (PRIMITIVES[t.value] || t.value === "var")))) {
        pos = saved;
        return null;
      }
      var ref = parseTypeRef();
      var endPos = pos;
      pos = saved;
      return ref ? { ref: ref, next: endPos } : null;
    }

    var MOD_KWS = {
      "public":1,"private":1,"protected":1,"static":1,"final":1,"abstract":1
    };

    function collectMods() {
      var mods = {};
      while (pos < tokens.length) {
        var tk = peek();
        if (tk && tk.type === "ATTR") {
          pos++;
          if (isSym("(")) skipBalanced("(", ")");
          continue;
        }
        if (tk && tk.type === "KW" && MOD_KWS[tk.value]) {
          mods[tk.value] = true;
          pos++;
          continue;
        }
        if (tk && tk.type === "KW" && tk.value === "default" && !isSym(":", 1) && !isSym("->", 1)) {
          mods["default"] = true;
          pos++;
          continue;
        }
        break;
      }
      return mods;
    }

    function parseParamList() {
      expect("SYM", "(");
      var params = [];
      while (pos < tokens.length && !isSym(")")) {
        collectMods();
        var tref = parseTypeRef();
        if (!tref) throw jErr("Expected parameter type near '" + (peek() ? peek().value : "EOF") + "'");
        var pname = expect().value;
        while (isSym("[") && isSym("]", 1)) { pos += 2; tref.dims++; }
        params.push({ name: pname, typeName: tref.base, dims: tref.dims, isVararg: tref.isVararg });
        if (isSym(",")) pos++;
      }
      expect("SYM", ")");
      return params;
    }

    function parseBlock() {
      expect("SYM", "{");
      var stmts = [];
      while (pos < tokens.length && !isSym("}")) {
        stmts.push(parseStmt());
      }
      expect("SYM", "}");
      return stmts;
    }

    function skipThrowsClause() {
      if (isKw("throws")) {
        pos++;
        while (pos < tokens.length) {
          parseTypeRef();
          if (isSym(",")) pos++;
          else break;
        }
      }
    }

    function parseTopLevel() {
      var decls = [];
      while (pos < tokens.length) {
        if (isKw("package") || isKw("import")) {
          pos++;
          while (pos < tokens.length && !isSym(";")) pos++;
          if (isSym(";")) pos++;
          continue;
        }
        if (isSym(";")) { pos++; continue; }
        decls.push(parseTypeDecl());
      }
      return decls;
    }

    function parseTypeDecl() {
      var mods = collectMods();
      if (isKw("class")) return parseClassDecl(mods);
      if (isKw("interface")) return parseInterfaceDecl(mods);
      if (isKw("enum")) return parseEnumDecl(mods);
      if (isKw("record")) return parseRecordDecl(mods);
      throw jErr("Expected class, interface, enum, or record near '" + (peek() ? peek().value : "EOF") + "'");
    }

    function skipOptionalTypeParams() {
      if (isSym("<")) {
        var eg = looksLikeGenericAt(pos);
        if (eg !== -1) pos = eg;
      }
    }

    function parseTypeNameList() {
      var list = [];
      while (pos < tokens.length) {
        var tr = parseTypeRef();
        if (tr) list.push(tr.base);
        if (isSym(",")) pos++;
        else break;
      }
      return list;
    }

    function parseClassBody(className, isInterface) {
      expect("SYM", "{");
      var fields = [];
      var constructors = [];
      var methods = [];
      var staticInits = [];
      var instInits = [];
      var nested = [];
      while (pos < tokens.length && !isSym("}")) {
        if (isSym(";")) { pos++; continue; }
        if (isKw("static") && isSym("{", 1)) {
          pos++;
          staticInits.push(parseBlock());
          continue;
        }
        if (isSym("{")) {
          instInits.push(parseBlock());
          continue;
        }
        var mods = collectMods();
        if (isKw("class") || isKw("interface") || isKw("enum") || isKw("record")) {
          var nd = null;
          if (isKw("class")) nd = parseClassDecl(mods);
          else if (isKw("interface")) nd = parseInterfaceDecl(mods);
          else if (isKw("enum")) nd = parseEnumDecl(mods);
          else nd = parseRecordDecl(mods);
          nested.push(nd);
          continue;
        }
        // Generic method type parameters: <T> ReturnType name(...)
        if (isSym("<")) {
          var eg = looksLikeGenericAt(pos);
          if (eg !== -1) pos = eg;
        }
        // Constructor: ClassName(...)
        if (peek() && peek().value === className && isSym("(", 1)) {
          pos++;
          var cparams = parseParamList();
          skipThrowsClause();
          var cbody = parseBlock();
          constructors.push({ mods: mods, params: cparams, body: cbody });
          continue;
        }
        // Compact record constructor: RecordName { ... }
        if (peek() && peek().value === className && isSym("{", 1)) {
          pos++;
          var ccbody = parseBlock();
          constructors.push({ mods: mods, isCompact: true, params: null, body: ccbody });
          continue;
        }
        // Field or Method
        var tref = parseTypeRef();
        if (!tref) throw jErr("Unexpected member near '" + (peek() ? peek().value : "EOF") + "'");
        var memberName = expect().value;
        if (isSym("(")) {
          var mparams = parseParamList();
          skipThrowsClause();
          var mbody = null;
          if (isSym("{")) mbody = parseBlock();
          else expect("SYM", ";");
          methods.push({
            mods: mods,
            name: memberName,
            retType: tref.base,
            retDims: tref.dims,
            params: mparams,
            body: mbody,
            isInterface: !!isInterface
          });
        } else {
          // Field(s)
          var firstDims = tref.dims;
          while (isSym("[") && isSym("]", 1)) { pos += 2; firstDims++; }
          var initExpr = null;
          if (isSym("=")) {
            pos++;
            initExpr = isSym("{") ? parseArrayInitExpr(tref.base) : parseExpr();
          }
          fields.push({ mods: mods, typeName: tref.base, dims: firstDims, name: memberName, init: initExpr });
          while (isSym(",")) {
            pos++;
            var f2 = expect().value;
            var d2 = tref.dims;
            while (isSym("[") && isSym("]", 1)) { pos += 2; d2++; }
            var i2 = null;
            if (isSym("=")) {
              pos++;
              i2 = isSym("{") ? parseArrayInitExpr(tref.base) : parseExpr();
            }
            fields.push({ mods: mods, typeName: tref.base, dims: d2, name: f2, init: i2 });
          }
          expect("SYM", ";");
        }
      }
      expect("SYM", "}");
      return {
        fields: fields,
        constructors: constructors,
        methods: methods,
        staticInits: staticInits,
        instInits: instInits,
        nested: nested
      };
    }

    function parseClassDecl(mods) {
      expect("KW", "class");
      var name = expect().value;
      skipOptionalTypeParams();
      var superName = null;
      var interfaces = [];
      if (isKw("extends")) {
        pos++;
        var st = parseTypeRef();
        superName = st ? st.base : null;
      }
      if (isKw("implements")) {
        pos++;
        interfaces = parseTypeNameList();
      }
      var body = parseClassBody(name, false);
      return {
        type: "classDecl",
        mods: mods,
        name: name,
        superName: superName,
        interfaces: interfaces,
        body: body
      };
    }

    function parseInterfaceDecl(mods) {
      expect("KW", "interface");
      var name = expect().value;
      skipOptionalTypeParams();
      var interfaces = [];
      if (isKw("extends")) {
        pos++;
        interfaces = parseTypeNameList();
      }
      var body = parseClassBody(name, true);
      return {
        type: "interfaceDecl",
        mods: mods,
        name: name,
        interfaces: interfaces,
        body: body
      };
    }

    function parseEnumDecl(mods) {
      expect("KW", "enum");
      var name = expect().value;
      var interfaces = [];
      if (isKw("implements")) {
        pos++;
        interfaces = parseTypeNameList();
      }
      expect("SYM", "{");
      var entries = [];
      while (pos < tokens.length && !isSym("}") && !isSym(";")) {
        var ename = expect().value;
        var args = [];
        if (isSym("(")) args = parseCallArgs();
        entries.push({ name: ename, args: args });
        if (isSym(",")) pos++;
        else break;
      }
      var body = { fields: [], constructors: [], methods: [], staticInits: [], instInits: [], nested: [] };
      if (isSym(";")) {
        pos++;
        // Parse rest of enum body up to matching }
        var restFields = [];
        var restCtors = [];
        var restMethods = [];
        while (pos < tokens.length && !isSym("}")) {
          if (isSym(";")) { pos++; continue; }
          var mmods = collectMods();
          if (isSym("<")) { var eg = looksLikeGenericAt(pos); if (eg !== -1) pos = eg; }
          if (peek() && peek().value === name && isSym("(", 1)) {
            pos++;
            var cp = parseParamList();
            skipThrowsClause();
            restCtors.push({ mods: mmods, params: cp, body: parseBlock() });
            continue;
          }
          var tr = parseTypeRef();
          var mn = expect().value;
          if (isSym("(")) {
            var mp = parseParamList();
            skipThrowsClause();
            var mb = isSym("{") ? parseBlock() : (expect("SYM", ";"), null);
            restMethods.push({ mods: mmods, name: mn, retType: tr.base, retDims: tr.dims, params: mp, body: mb });
          } else {
            var ie = isSym("=") ? (pos++, isSym("{") ? parseArrayInitExpr(tr.base) : parseExpr()) : null;
            restFields.push({ mods: mmods, typeName: tr.base, dims: tr.dims, name: mn, init: ie });
            expect("SYM", ";");
          }
        }
        body.fields = restFields;
        body.constructors = restCtors;
        body.methods = restMethods;
      }
      expect("SYM", "}");
      return {
        type: "enumDecl",
        mods: mods,
        name: name,
        interfaces: interfaces,
        entries: entries,
        body: body
      };
    }

    function parseRecordDecl(mods) {
      expect("KW", "record");
      var name = expect().value;
      skipOptionalTypeParams();
      var recordFields = parseParamList();
      var interfaces = [];
      if (isKw("implements")) {
        pos++;
        interfaces = parseTypeNameList();
      }
      var body = parseClassBody(name, false);
      return {
        type: "recordDecl",
        mods: mods,
        name: name,
        recordFields: recordFields,
        interfaces: interfaces,
        body: body
      };
    }

    function looksLikeLocalVarDecl() {
      var saved = pos;
      if (isKw("final")) pos++;
      var tk = peek();
      if (!tk) { pos = saved; return false; }
      if (tk.type === "KW" && (PRIMITIVES[tk.value] || tk.value === "var")) {
        pos = saved;
        return true;
      }
      var parsed = tryParseTypeAt(pos);
      if (!parsed) { pos = saved; return false; }
      pos = parsed.next;
      var nextTok = peek();
      if (!nextTok || nextTok.type !== "ID") { pos = saved; return false; }
      pos++;
      while (isSym("[") && isSym("]", 1)) pos += 2;
      var after = peek();
      var ok = !!(after && (after.value === "=" || after.value === ";" || after.value === "," || after.value === ":"));
      pos = saved;
      return ok;
    }

    function parseLocalVarDecl(noSemicolon) {
      var isFinal = false;
      if (isKw("final")) { isFinal = true; pos++; }
      var tref = parseTypeRef();
      var decls = [];
      while (true) {
        var vname = expect().value;
        var vdims = tref.dims;
        while (isSym("[") && isSym("]", 1)) { pos += 2; vdims++; }
        var init = null;
        if (isSym("=")) {
          pos++;
          init = isSym("{") ? parseArrayInitExpr(tref.base) : parseExpr();
        }
        decls.push({ name: vname, typeName: tref.base, dims: vdims, isFinal: isFinal, init: init });
        if (isSym(",")) { pos++; continue; }
        break;
      }
      if (!noSemicolon) expect("SYM", ";");
      return { type: "varDeclList", decls: decls };
    }

    function parseStmt() {
      if (isSym(";")) { pos++; return { type: "noop" }; }
      if (isSym("{")) return { type: "block", stmts: parseBlock() };
      if (isKw("if")) {
        pos++;
        expect("SYM", "(");
        var cond = parseExpr();
        expect("SYM", ")");
        var thenB = parseStmt();
        var elseB = isKw("else") ? (pos++, parseStmt()) : null;
        return { type: "if", cond: cond, thenB: thenB, elseB: elseB };
      }
      if (isKw("while")) {
        pos++;
        expect("SYM", "(");
        var wc = parseExpr();
        expect("SYM", ")");
        return { type: "while", cond: wc, body: parseStmt() };
      }
      if (isKw("do")) {
        pos++;
        var db = parseStmt();
        expect("KW", "while");
        expect("SYM", "(");
        var dc = parseExpr();
        expect("SYM", ")");
        expect("SYM", ";");
        return { type: "doWhile", cond: dc, body: db };
      }
      if (isKw("for")) {
        pos++;
        expect("SYM", "(");
        // Check enhanced for: for ([final] Type name : expr)
        var savedFor = pos;
        var isEnh = false;
        if (isKw("final")) pos++;
        var ftr = tryParseTypeAt(pos);
        if (ftr) {
          pos = ftr.next;
          if (peek() && peek().type === "ID" && isSym(":", 1)) isEnh = true;
        }
        pos = savedFor;
        if (isEnh) {
          if (isKw("final")) pos++;
          var et = parseTypeRef();
          var ename = expect().value;
          expect("SYM", ":");
          var eiter = parseExpr();
          expect("SYM", ")");
          return { type: "forEach", varName: ename, varType: et.base, iter: eiter, body: parseStmt() };
        }
        var finit = null;
        if (!isSym(";")) {
          if (looksLikeLocalVarDecl()) finit = parseLocalVarDecl(true);
          else finit = { type: "exprList", exprs: parseExprList() };
        }
        expect("SYM", ";");
        var fcond = isSym(";") ? null : parseExpr();
        expect("SYM", ";");
        var fupd = isSym(")") ? [] : parseExprList();
        expect("SYM", ")");
        return { type: "for", init: finit, cond: fcond, update: fupd, body: parseStmt() };
      }
      if (isKw("switch")) {
        return parseSwitchNode(false);
      }
      if (isKw("break")) { pos++; expect("SYM", ";"); return { type: "break" }; }
      if (isKw("continue")) { pos++; expect("SYM", ";"); return { type: "continue" }; }
      if (isKw("return")) {
        pos++;
        var rex = isSym(";") ? null : parseExpr();
        expect("SYM", ";");
        return { type: "return", expr: rex };
      }
      if (isKw("yield")) {
        pos++;
        var yex = parseExpr();
        expect("SYM", ";");
        return { type: "yield", expr: yex };
      }
      if (isKw("throw")) {
        pos++;
        var tex = parseExpr();
        expect("SYM", ";");
        return { type: "throw", expr: tex };
      }
      if (isKw("try")) {
        pos++;
        var resources = [];
        if (isSym("(")) {
          pos++;
          while (pos < tokens.length && !isSym(")")) {
            if (looksLikeLocalVarDecl()) {
              var rv = parseLocalVarDecl(true);
              resources.push(rv);
            } else {
              resources.push({ type: "exprStmt", expr: parseExpr() });
            }
            if (isSym(";")) pos++;
            else break;
          }
          expect("SYM", ")");
        }
        var tblock = parseBlock();
        var catches = [];
        while (isKw("catch")) {
          pos++;
          expect("SYM", "(");
          if (isKw("final")) pos++;
          var exTypes = [];
          while (true) {
            var etr = parseTypeRef();
            if (etr) exTypes.push(etr.base);
            if (isSym("|")) pos++;
            else break;
          }
          var evar = expect().value;
          expect("SYM", ")");
          var cblock = parseBlock();
          catches.push({ types: exTypes, varName: evar, block: cblock });
        }
        var fblock = isKw("finally") ? (pos++, parseBlock()) : null;
        return { type: "try", resources: resources, block: tblock, catches: catches, finallyBlock: fblock };
      }
      if (looksLikeLocalVarDecl()) {
        return parseLocalVarDecl(false);
      }
      var ex = parseExpr();
      expect("SYM", ";");
      return { type: "exprStmt", expr: ex };
    }

    function parseSwitchNode(isExpr) {
      expect("KW", "switch");
      expect("SYM", "(");
      var subj = parseExpr();
      expect("SYM", ")");
      expect("SYM", "{");
      var arms = [];
      var isArrowStyle = false;
      while (pos < tokens.length && !isSym("}")) {
        var labels = [];
        var isDef = false;
        while (isKw("case") || isKw("default")) {
          if (isKw("default")) {
            pos++;
            isDef = true;
            if (isSym(":")) { pos++; break; }
            if (isSym("->")) { isArrowStyle = true; pos++; break; }
          } else {
            pos++;
            var prevNL = noLambda;
            noLambda = true;
            labels.push(parseExpr());
            while (isSym(",")) { pos++; labels.push(parseExpr()); }
            noLambda = prevNL;
            if (isSym(":")) { pos++; break; }
            if (isSym("->")) { isArrowStyle = true; pos++; break; }
          }
        }
        if (isArrowStyle) {
          var armBody = null;
          if (isSym("{")) {
            armBody = { type: "block", stmts: parseBlock() };
          } else if (isKw("throw")) {
            pos++;
            var thEx = parseExpr();
            expect("SYM", ";");
            armBody = { type: "throw", expr: thEx };
          } else {
            var aex = parseExpr();
            if (isSym(";")) pos++;
            armBody = isExpr ? { type: "yield", expr: aex } : { type: "exprStmt", expr: aex };
          }
          arms.push({ isDefault: isDef, labels: labels, arrow: true, body: [armBody] });
        } else {
          var stmts = [];
          while (pos < tokens.length && !isSym("}") && !isKw("case") && !isKw("default")) {
            stmts.push(parseStmt());
          }
          arms.push({ isDefault: isDef, labels: labels, arrow: false, body: stmts });
        }
      }
      expect("SYM", "}");
      return { type: "switch", subject: subj, arms: arms, isExpr: isExpr, arrowStyle: isArrowStyle };
    }

    function parseExprList() {
      var list = [parseExpr()];
      while (isSym(",")) { pos++; list.push(parseExpr()); }
      return list;
    }

    function parseArrayInitExpr(elemType) {
      expect("SYM", "{");
      var items = [];
      while (pos < tokens.length && !isSym("}")) {
        if (isSym("{")) items.push(parseArrayInitExpr(elemType));
        else items.push(parseExpr());
        if (isSym(",")) pos++;
        else break;
      }
      expect("SYM", "}");
      return { type: "arrayInit", elemType: elemType || "Object", items: items };
    }

    function parseCallArgs() {
      expect("SYM", "(");
      var args = [];
      while (pos < tokens.length && !isSym(")")) {
        args.push(parseExpr());
        if (isSym(",")) pos++;
        else break;
      }
      expect("SYM", ")");
      return args;
    }

    function looksLikeLambdaAt(start) {
      var idx = start;
      if (!tokens[idx]) return false;
      if (tokens[idx].type === "ID" && tokens[idx + 1] && tokens[idx + 1].value === "->") return true;
      if (tokens[idx].value === "(") {
        var d = 1; idx++;
        while (idx < tokens.length && d > 0) {
          if (tokens[idx].value === "(") d++;
          else if (tokens[idx].value === ")") d--;
          idx++;
        }
        if (d === 0 && tokens[idx] && tokens[idx].value === "->") return true;
      }
      return false;
    }

    function parseLambda() {
      var params = [];
      if (isSym("(")) {
        pos++;
        while (pos < tokens.length && !isSym(")")) {
          var p2 = peek(1);
          if (p2 && p2.type === "ID") {
            // Typed param: (Type name)
            parseTypeRef();
            params.push(expect().value);
          } else {
            params.push(expect().value);
          }
          if (isSym(",")) pos++;
          else break;
        }
        expect("SYM", ")");
      } else {
        params.push(expect().value);
      }
      expect("SYM", "->");
      if (isSym("{")) {
        return { type: "lambda", params: params, body: parseBlock(), isBlock: true };
      }
      return { type: "lambda", params: params, expr: parseExpr(), isBlock: false };
    }

    function parseExpr() { return parseAssign(); }

    function parseAssign() {
      var left = parseTernary();
      var tk = peek();
      if (tk && tk.type === "SYM" && ["=", "+=", "-=", "*=", "/=", "%="].indexOf(tk.value) !== -1) {
        pos++;
        var right = parseAssign();
        return { type: "assign", op: tk.value, target: left, value: right };
      }
      return left;
    }

    function parseTernary() {
      var cond = parseOr();
      if (isSym("?")) {
        pos++;
        var t = parseExpr();
        expect("SYM", ":");
        var f = parseTernary();
        return { type: "ternary", cond: cond, thenExpr: t, elseExpr: f };
      }
      return cond;
    }

    function parseOr() {
      var l = parseAnd();
      while (isSym("||")) { pos++; l = { type: "bin", op: "||", left: l, right: parseAnd() }; }
      return l;
    }

    function parseAnd() {
      var l = parseBitOr();
      while (isSym("&&")) { pos++; l = { type: "bin", op: "&&", left: l, right: parseBitOr() }; }
      return l;
    }

    function parseBitOr() {
      var l = parseBitXor();
      while (isSym("|")) { pos++; l = { type: "bin", op: "|", left: l, right: parseBitXor() }; }
      return l;
    }

    function parseBitXor() {
      var l = parseBitAnd();
      while (isSym("^")) { pos++; l = { type: "bin", op: "^", left: l, right: parseBitAnd() }; }
      return l;
    }

    function parseBitAnd() {
      var l = parseEq();
      while (isSym("&")) { pos++; l = { type: "bin", op: "&", left: l, right: parseEq() }; }
      return l;
    }

    function parseEq() {
      var l = parseRel();
      while (isSym("==") || isSym("!=")) {
        var op = tokens[pos++].value;
        l = { type: "bin", op: op, left: l, right: parseRel() };
      }
      return l;
    }

    function parseRel() {
      var l = parseShift();
      while (isSym("<") || isSym("<=") || isSym(">") || isSym(">=") || isKw("instanceof")) {
        if (isKw("instanceof")) {
          pos++;
          var tr = parseTypeRef();
          var patVar = null;
          if (peek() && peek().type === "ID") patVar = tokens[pos++].value;
          l = { type: "instanceof", expr: l, typeName: tr.base, patVar: patVar };
        } else {
          var op = tokens[pos++].value;
          l = { type: "bin", op: op, left: l, right: parseShift() };
        }
      }
      return l;
    }

    function parseShift() {
      var l = parseAdd();
      while (isSym("<<") || isSym(">>") || isSym(">>>")) {
        var op = tokens[pos++].value;
        l = { type: "bin", op: op, left: l, right: parseAdd() };
      }
      return l;
    }

    function parseAdd() {
      var l = parseMul();
      while (isSym("+") || isSym("-")) {
        var op = tokens[pos++].value;
        l = { type: "bin", op: op, left: l, right: parseMul() };
      }
      return l;
    }

    function parseMul() {
      var l = parseUnary();
      while (isSym("*") || isSym("/") || isSym("%")) {
        var op = tokens[pos++].value;
        l = { type: "bin", op: op, left: l, right: parseUnary() };
      }
      return l;
    }

    function looksLikeCastAt(start) {
      if (!tokens[start] || tokens[start].value !== "(") return null;
      var saved = pos;
      pos = start + 1;
      var tk = peek();
      if (!tk) { pos = saved; return null; }
      var isPrim = tk.type === "KW" && PRIMITIVES[tk.value] && tk.value !== "void";
      var tr = tryParseTypeAt(pos);
      if (!tr) { pos = saved; return null; }
      pos = tr.next;
      if (!isSym(")")) { pos = saved; return null; }
      pos++;
      var after = peek();
      var endPos = pos;
      pos = saved;
      if (!after) return null;
      if (isPrim) {
        if (["+", "-", "!", "~", "++", "--", "("].indexOf(after.value) !== -1 ||
            after.type === "ID" || after.type === "NUM" || after.type === "STR" || after.type === "CHAR" ||
            (after.type === "KW" && ["new", "this", "super", "true", "false", "null"].indexOf(after.value) !== -1)) {
          return { typeName: tr.ref.base, dims: tr.ref.dims, afterParen: endPos };
        }
      } else {
        if (["!", "~", "("].indexOf(after.value) !== -1 ||
            after.type === "ID" || after.type === "NUM" || after.type === "STR" || after.type === "CHAR" ||
            (after.type === "KW" && ["new", "this", "super", "true", "false", "null"].indexOf(after.value) !== -1)) {
          return { typeName: tr.ref.base, dims: tr.ref.dims, afterParen: endPos };
        }
      }
      return null;
    }

    function parseUnary() {
      if (isSym("!") || isSym("-") || isSym("+") || isSym("~") || isSym("++") || isSym("--")) {
        var op = tokens[pos++].value;
        return { type: "unary", op: op, expr: parseUnary() };
      }
      if (isSym("(") && !looksLikeLambdaAt(pos)) {
        var castInfo = looksLikeCastAt(pos);
        if (castInfo) {
          pos = castInfo.afterParen;
          return { type: "cast", targetType: castInfo.typeName, dims: castInfo.dims, expr: parseUnary() };
        }
      }
      return parsePostfix();
    }

    function parsePostfix() {
      var expr = parsePrimary();
      while (pos < tokens.length) {
        if (isSym(".")) {
          pos++;
          if (isKw("class")) { pos++; expr = { type: "member", obj: expr, name: "class" }; continue; }
          var mname = expect().value;
          expr = { type: "member", obj: expr, name: mname };
        } else if (isSym("[")) {
          pos++;
          var idx = parseExpr();
          expect("SYM", "]");
          expr = { type: "index", obj: expr, index: idx };
        } else if (isSym("(")) {
          var args = parseCallArgs();
          expr = { type: "call", callee: expr, args: args };
        } else if (isSym("::")) {
          pos++;
          var rname = isKw("new") ? (pos++, "new") : expect().value;
          expr = { type: "methodRef", target: expr, name: rname };
        } else if (isSym("++") || isSym("--")) {
          var pop = tokens[pos++].value;
          expr = { type: "postInc", op: pop, expr: expr };
        } else {
          break;
        }
      }
      return expr;
    }

    function parsePrimary() {
      if (!noLambda && looksLikeLambdaAt(pos)) return parseLambda();
      if (isKw("switch")) return parseSwitchNode(true);
      var tk = peek();
      if (!tk) throw jErr("Unexpected end of file");
      if (tk.type === "NUM") { pos++; return { type: "lit", value: tk.value, isInt: tk.isInt }; }
      if (tk.type === "STR") { pos++; return { type: "lit", value: tk.value, isStr: true }; }
      if (tk.type === "CHAR") { pos++; return { type: "charLit", value: tk.value }; }
      if (isKw("true")) { pos++; return { type: "lit", value: true }; }
      if (isKw("false")) { pos++; return { type: "lit", value: false }; }
      if (isKw("null")) { pos++; return { type: "lit", value: null }; }
      if (isKw("this")) { pos++; return { type: "this" }; }
      if (isKw("super")) { pos++; return { type: "super" }; }
      if (isKw("new")) {
        pos++;
        var tref = parseTypeRef();
        if (isSym("[")) {
          // Array creation: new int[5] or new int[2][3]
          var sizes = [];
          while (isSym("[") && !isSym("]", 1)) {
            pos++;
            sizes.push(parseExpr());
            expect("SYM", "]");
          }
          while (isSym("[") && isSym("]", 1)) { pos += 2; }
          if (isSym("{")) return parseArrayInitExpr(tref.base);
          return { type: "newArray", elemType: tref.base, sizes: sizes };
        }
        if (tref.dims > 0 && isSym("{")) {
          return parseArrayInitExpr(tref.base);
        }
        var args = parseCallArgs();
        var anonBody = null;
        if (isSym("{")) {
          anonBody = parseClassBody("$Anon", false);
        }
        return { type: "newObj", className: tref.base, args: args, anonBody: anonBody };
      }
      if (isSym("(")) {
        pos++;
        var inner = parseExpr();
        expect("SYM", ")");
        return { type: "paren", expr: inner };
      }
      if (tk.type === "ID") {
        pos++;
        return { type: "id", name: tk.value };
      }
      throw jErr("Unexpected token '" + tk.value + "' on line " + tk.line);
    }

    return { topLevel: parseTopLevel, expr: parseExpr };
  }

  // ---- Runtime ----
  var classes = {};
  var globalScope = newScope(null);
  var steps = 0;
  var MAX_STEPS = 250000;

  function tick() {
    steps++;
    if (steps > MAX_STEPS) throw jErr("Execution limit exceeded (possible infinite loop)");
  }

  function newScope(parent, thisObj) {
    return { parent: parent, vars: {}, types: {}, consts: {}, thisObj: thisObj || null };
  }

  function readVar(scope, name) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) return cur.vars[name];
      if (cur.thisObj && cur.thisObj.__jInstance) {
        if (Object.prototype.hasOwnProperty.call(cur.thisObj.fields, name)) return cur.thisObj.fields[name];
        var m = findMethodInHierarchy(cur.thisObj.__class, name);
        if (m) return bindMethod(cur.thisObj, m);
        if (Object.prototype.hasOwnProperty.call(cur.thisObj.__class.staticFields, name)) {
          return cur.thisObj.__class.staticFields[name];
        }
        if (cur.thisObj.__class.staticMethods[name]) {
          return bindStaticMethod(cur.thisObj.__class, cur.thisObj.__class.staticMethods[name]);
        }
      }
      if (cur.thisObj && cur.thisObj.__jEnum) {
        if (Object.prototype.hasOwnProperty.call(cur.thisObj.fields, name)) return cur.thisObj.fields[name];
        var em = cur.thisObj.__enumCls.methods[name];
        if (em) return bindMethod(cur.thisObj, em);
      }
      if (cur.ownerCls) {
        var oc = cur.ownerCls;
        while (oc) {
          if (Object.prototype.hasOwnProperty.call(oc.staticFields, name)) return oc.staticFields[name];
          if (oc.staticMethods && oc.staticMethods[name]) return bindStaticMethod(oc, oc.staticMethods[name]);
          oc = oc.superClass;
        }
      }
      cur = cur.parent;
    }
    if (Object.prototype.hasOwnProperty.call(classes, name)) return classes[name];
    throw jErr("Cannot find symbol: " + name);
  }

  function lookupVarType(scope, name) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.types, name)) return cur.types[name];
      if (cur.thisObj && cur.thisObj.__jInstance && cur.thisObj.__class.fieldTypes[name]) {
        return cur.thisObj.__class.fieldTypes[name];
      }
      if (cur.thisObj && cur.thisObj.__jInstance && cur.thisObj.__class.staticFieldTypes[name]) {
        return cur.thisObj.__class.staticFieldTypes[name];
      }
      cur = cur.parent;
    }
    return null;
  }

  function writeVar(scope, name, val) {
    var cur = scope;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) {
        if (cur.consts[name]) throw jErr("Cannot reassign final variable '" + name + "'");
        cur.vars[name] = coerceType(val, cur.types[name]);
        return cur.vars[name];
      }
      if (cur.thisObj && cur.thisObj.__jInstance) {
        if (Object.prototype.hasOwnProperty.call(cur.thisObj.fields, name)) {
          cur.thisObj.fields[name] = coerceType(val, cur.thisObj.__class.fieldTypes[name]);
          return cur.thisObj.fields[name];
        }
        if (Object.prototype.hasOwnProperty.call(cur.thisObj.__class.staticFields, name)) {
          cur.thisObj.__class.staticFields[name] = val;
          return val;
        }
      }
      if (cur.thisObj && cur.thisObj.__jEnum && Object.prototype.hasOwnProperty.call(cur.thisObj.__enumCls.fieldTypes, name)) {
        cur.thisObj.fields[name] = coerceType(val, cur.thisObj.__enumCls.fieldTypes[name]);
        return cur.thisObj.fields[name];
      }
      if (cur.ownerCls) {
        var oc2 = cur.ownerCls;
        while (oc2) {
          if (Object.prototype.hasOwnProperty.call(oc2.staticFields, name)) {
            oc2.staticFields[name] = coerceType(val, oc2.staticFieldTypes[name]);
            return oc2.staticFields[name];
          }
          oc2 = oc2.superClass;
        }
      }
      cur = cur.parent;
    }
    throw jErr("Cannot find symbol to assign: " + name);
  }

  function coerceType(val, typeName) {
    if (!typeName || val === null || val === undefined) return val;
    if (typeName === "int" || typeName === "long" || typeName === "short" || typeName === "byte") {
      if (typeof val === "number") return Math.trunc(val);
      if (val && val.__jChar) return val.code;
      if (val && val.__jBoxedInt) return val.value;
    }
    if (typeName === "char") {
      if (typeof val === "number") return makeChar(String.fromCharCode(val));
      if (typeof val === "string") return makeChar(val);
    }
    if (typeName === "double" || typeName === "float") {
      if (val && val.__jChar) return val.code;
      if (val && val.__jBoxedInt) return val.value;
    }
    return val;
  }

  function isFloatExpr(node, scope) {
    if (!node) return false;
    if (node.type === "lit") return node.isInt === false && typeof node.value === "number";
    if (node.type === "id") {
      var tp = lookupVarType(scope, node.name);
      return tp === "double" || tp === "float";
    }
    if (node.type === "cast") return node.targetType === "double" || node.targetType === "float";
    if (node.type === "paren" || node.type === "unary") return isFloatExpr(node.expr, scope);
    if (node.type === "bin") return isFloatExpr(node.left, scope) || isFloatExpr(node.right, scope);
    if (node.type === "ternary") return isFloatExpr(node.thenExpr, scope) || isFloatExpr(node.elseExpr, scope);
    if (node.type === "member" && node.obj && node.obj.type === "id" && node.obj.name === "Math" && node.name === "PI") return true;
    if (node.type === "call" && node.callee.type === "member") {
      var mn = node.callee.name;
      if (node.callee.obj.type === "id" && node.callee.obj.name === "Double" && (mn === "parseDouble" || mn === "valueOf")) return true;
      if (node.callee.obj.type === "id" && node.callee.obj.name === "Math" && ["sqrt", "pow", "sin", "cos", "tan", "log", "exp", "ceil", "floor"].indexOf(mn) !== -1) return true;
    }
    return false;
  }

  function isSubclassOf(cls, targetName) {
    var cur = cls;
    while (cur) {
      if (cur.name === targetName) return true;
      if (cur.interfaces) {
        for (var i = 0; i < cur.interfaces.length; i++) {
          if (isSubclassOf(cur.interfaces[i], targetName)) return true;
        }
      }
      cur = cur.superClass;
    }
    return false;
  }

  function isTypeMatch(val, typeName) {
    if (val === null || val === undefined) return false;
    if (typeName === "Object") return true;
    if (typeName === "String") return typeof val === "string";
    if (typeName === "Integer" || typeName === "int") return (typeof val === "number" && Number.isInteger(val)) || !!(val && val.__jBoxedInt);
    if (typeName === "Double" || typeName === "double") return typeof val === "number";
    if (typeName === "Boolean" || typeName === "boolean") return typeof val === "boolean";
    if (typeName === "Character" || typeName === "char") return !!(val && val.__jChar);
    if (typeName === "List" || typeName === "ArrayList" || typeName === "Collection" || typeName === "Iterable") return !!(val && val.__jList);
    if (typeName === "Set" || typeName === "HashSet") return !!(val && val.__jSet);
    if (typeName === "Map" || typeName === "HashMap") return !!(val && val.__jMap);
    if (typeName === "Optional") return !!(val && val.__jOptional);
    if (val && val.__jEnum) return val.enumName === typeName;
    if (val && val.__jInstance) return isSubclassOf(val.__class, typeName);
    if (val && val.__jError) return val.typeName === typeName || typeName === "Exception" || typeName === "RuntimeException" || typeName === "Throwable";
    return false;
  }

  function findMethodInHierarchy(cls, name) {
    var cur = cls;
    var ifaces = [];
    while (cur) {
      if (cur.methods && cur.methods[name] && cur.methods[name].length) {
        var impls = cur.methods[name].filter(function (fn) { return !!fn.body; });
        if (impls.length) return impls;
      }
      if (cur.interfaces) ifaces = ifaces.concat(cur.interfaces);
      cur = cur.superClass;
    }
    var seen = {};
    while (ifaces.length) {
      var ic = ifaces.shift();
      if (!ic || seen[ic.name]) continue;
      seen[ic.name] = true;
      if (ic.methods && ic.methods[name] && ic.methods[name].length) {
        var dimpls = ic.methods[name].filter(function (fn) { return !!fn.body; });
        if (dimpls.length) return dimpls;
      }
      if (ic.interfaces) ifaces = ifaces.concat(ic.interfaces);
    }
    return null;
  }

  function resolveOverload(candidates, args) {
    if (!candidates || !candidates.length) return null;
    if (candidates.length === 1) return candidates[0];
    // 1. Exact arity + type match score
    var best = null, bestScore = -1;
    for (var i = 0; i < candidates.length; i++) {
      var fn = candidates[i];
      var params = fn.params || [];
      var hasVar = params.length > 0 && params[params.length - 1].isVararg;
      var exactArity = !hasVar && params.length === args.length;
      var varArity = hasVar && args.length >= params.length - 1;
      if (!exactArity && !varArity) continue;
      var score = exactArity ? 10 : 1;
      var checkCount = Math.min(args.length, params.length - (hasVar ? 1 : 0));
      for (var j = 0; j < checkCount; j++) {
        var pt = params[j].typeName;
        if (isTypeMatch(args[j], pt)) score += 5;
      }
      if (score > bestScore) { bestScore = score; best = fn; }
    }
    return best || candidates[0];
  }

  function createJavaFn(decl, closureScope) {
    return {
      __jFn: true,
      name: decl.name,
      params: decl.params || [],
      body: decl.body,
      retType: decl.retType,
      closureScope: closureScope
    };
  }

  function invokeJavaFn(fn, args, thisObj) {
    var sc = newScope(fn.closureScope || globalScope, thisObj || null);
    var params = fn.params || [];
    for (var i = 0; i < params.length; i++) {
      var p = params[i];
      var val;
      if (p.isVararg) {
        val = makeArray(p.typeName, args.slice(i));
      } else {
        val = i < args.length ? args[i] : undefined;
      }
      sc.vars[p.name] = coerceType(val, p.typeName);
      sc.types[p.name] = p.typeName;
    }
    if (!fn.body) throw jErr("Cannot call abstract method " + fn.name);
    var res = evalStmts(fn.body, sc);
    if (res && res.__signal === "return") return res.value;
    return undefined;
  }

  function bindMethod(inst, candidates) {
    return function (args) {
      var fn = resolveOverload(candidates, args);
      if (!fn) throw jErr("No matching overload for method");
      return invokeJavaFn(fn, args, inst);
    };
  }

  function bindStaticMethod(cls, candidates) {
    return function (args) {
      var fn = resolveOverload(candidates, args);
      if (!fn) throw jErr("No matching static overload on " + cls.name);
      return invokeJavaFn(fn, args, null);
    };
  }

  function bindCallable(fn) {
    if (typeof fn === "function") return fn;
    return function (args) { return invokeCallable(fn, args); };
  }

  function invokeCallable(fn, args) {
    if (typeof fn === "function") return fn(args);
    if (fn && fn.__jLambda) {
      var sc = newScope(fn.scope);
      for (var i = 0; i < fn.params.length; i++) {
        sc.vars[fn.params[i]] = args[i];
      }
      if (fn.isBlock) {
        var r = evalStmts(fn.body, sc);
        if (r && r.__signal === "return") return r.value;
        return undefined;
      }
      return evalExpr(fn.expr, sc);
    }
    if (fn && fn.__jMethodRef) {
      if (fn.name === "new") {
        return constructClass(fn.target, args);
      }
      if (fn.target && fn.target.__jClass) {
        // Static method or unbound instance method (e.g. String::toUpperCase or TaskItem::isDone)
        var sm = fn.target.staticMethods && fn.target.staticMethods[fn.name];
        if (sm) return bindStaticMethod(fn.target, sm)(args);
        if (args.length >= 1) return callMethod(args[0], fn.name, args.slice(1));
      }
      if (fn.target && fn.target.__jBuiltinClass) {
        var bname = fn.target.__jBuiltinClass;
        if (bname === "String" && fn.name !== "format" && fn.name !== "join" && fn.name !== "valueOf" && args.length >= 1) {
          return callMethod(args[0], fn.name, args.slice(1));
        }
        return callStaticBuiltin(bname, fn.name, args);
      }
      if (fn.target && fn.target.__jSystemOut) {
        if (fn.name === "println") { emitPrint(args.length ? fmtVal(args[0]) : "", true); return undefined; }
        if (fn.name === "print") { emitPrint(args.length ? fmtVal(args[0]) : "", false); return undefined; }
      }
      return callMethod(fn.target, fn.name, args);
    }
    if (fn && fn.__jFn) return invokeJavaFn(fn, args, null);
    throw jErr("Value is not callable");
  }

  function defaultValFor(typeName, dims) {
    if (dims > 0) return null;
    if (typeName === "int" || typeName === "long" || typeName === "short" || typeName === "byte" || typeName === "double" || typeName === "float") return 0;
    if (typeName === "boolean") return false;
    if (typeName === "char") return makeChar("\0");
    return null;
  }

  function initInstanceFields(cls, inst) {
    if (cls.superClass) initInstanceFields(cls.superClass, inst);
    (cls.fieldDecls || []).forEach(function (fd) {
      if (fd.mods.static) return;
      var sc = newScope(cls.declScope || globalScope, inst);
      var val = fd.init ? evalExpr(fd.init, sc) : defaultValFor(fd.typeName, fd.dims);
      inst.fields[fd.name] = coerceType(val, fd.typeName);
    });
    (cls.instInits || []).forEach(function (blk) {
      evalStmts(blk, newScope(cls.declScope || globalScope, inst));
    });
  }

  function runConstructor(cls, inst, args) {
    if (cls.isRecord) {
      var rf = cls.recordFields || [];
      if (args.length !== rf.length) throw jErr("Record " + cls.name + " expects " + rf.length + " arguments");
      var compact = (cls.constructors || []).find(function (c) { return c.isCompact; });
      if (compact) {
        var csc = newScope(cls.declScope || globalScope, inst);
        for (var k = 0; k < rf.length; k++) {
          csc.vars[rf[k].name] = args[k];
          csc.types[rf[k].name] = rf[k].typeName;
        }
        evalStmts(compact.body, csc);
      }
      for (var i = 0; i < rf.length; i++) {
        inst.fields[rf[i].name] = coerceType(args[i], rf[i].typeName);
      }
      return;
    }

    var ctors = cls.constructors || [];
    if (!ctors.length) {
      if (cls.superClass) runConstructor(cls.superClass, inst, []);
      initInstanceFields(cls, inst);
      return;
    }
    var chosen = resolveOverload(ctors, args);
    var body = chosen.body || [];
    var idx = 0;
    var sc = newScope(cls.declScope || globalScope, inst);
    for (var pi = 0; pi < (chosen.params || []).length; pi++) {
      var pr = chosen.params[pi];
      sc.vars[pr.name] = coerceType(args[pi], pr.typeName);
      sc.types[pr.name] = pr.typeName;
    }
    // Check for explicit this(...) or super(...) as first statement
    var didDelegate = false;
    if (body.length > 0 && body[0].type === "exprStmt" && body[0].expr.type === "call") {
      var cal = body[0].expr.callee;
      if (cal.type === "this") {
        var tArgs = body[0].expr.args.map(function (a) { return evalExpr(a, sc); });
        runConstructor(cls, inst, tArgs);
        didDelegate = true;
        idx = 1;
      } else if (cal.type === "super") {
        if (!cls.superClass) throw jErr("No superclass for super()");
        var sArgs = body[0].expr.args.map(function (a) { return evalExpr(a, sc); });
        runConstructor(cls.superClass, inst, sArgs);
        initOwnFields(cls, inst);
        didDelegate = true;
        idx = 1;
      }
    }
    if (!didDelegate) {
      if (cls.superClass) runConstructor(cls.superClass, inst, []);
      initOwnFields(cls, inst);
    }
    for (var s = idx; s < body.length; s++) {
      var sr = evalStmt(body[s], sc);
      if (sr && sr.__signal === "return") break;
    }
  }

  function initOwnFields(cls, inst) {
    (cls.fieldDecls || []).forEach(function (fd) {
      if (fd.mods.static) return;
      var sc = newScope(cls.declScope || globalScope, inst);
      var val = fd.init ? evalExpr(fd.init, sc) : defaultValFor(fd.typeName, fd.dims);
      inst.fields[fd.name] = coerceType(val, fd.typeName);
    });
    (cls.instInits || []).forEach(function (blk) {
      evalStmts(blk, newScope(cls.declScope || globalScope, inst));
    });
  }

  function constructClass(cls, args) {
    if (cls.__jBuiltinClass) {
      var bn = cls.__jBuiltinClass;
      if (bn === "ArrayList") {
        if (args.length === 1 && args[0] && (args[0].__jList || args[0].__jSet)) return makeList(args[0].items, true);
        return makeList([], true);
      }
      if (bn === "HashSet") {
        if (args.length === 1 && args[0] && (args[0].__jList || args[0].__jSet)) return makeSet(args[0].items, true);
        return makeSet([], true);
      }
      if (bn === "HashMap") {
        if (args.length === 1 && args[0] && args[0].__jMap) return makeMap(args[0].entries, true);
        return makeMap([], true);
      }
      if (bn === "StringBuilder") {
        return { __jStringBuilder: true, buf: args.length ? fmtVal(args[0]) : "" };
      }
    }
    if (cls.mods && cls.mods.abstract) throw jErr("Cannot instantiate abstract class " + cls.name);
    if (cls.isInterface) throw jErr("Cannot instantiate interface " + cls.name);
    var inst = {
      __jInstance: true,
      __class: cls,
      fields: {},
      __syncToString: null
    };
    var ts = findMethodInHierarchy(cls, "toString");
    if (ts) {
      inst.__syncToString = function () { return bindMethod(inst, ts)([]); };
    }
    runConstructor(cls, inst, args);
    return inst;
  }

  // ---- Stream & Comparator helpers ----
  function makeStream(items) {
    return { __jStream: true, items: items.slice() };
  }

  function makeComparator(fn, reversed) {
    return {
      __jComparator: true,
      cmp: function (a, b) {
        var r = fn(a, b);
        return reversed ? -r : r;
      }
    };
  }

  function defaultCompare(a, b) {
    var ua = unboxVal(a), ub = unboxVal(b);
    if (typeof ua === "number" && typeof ub === "number") return ua - ub;
    var sa = fmtVal(a), sb = fmtVal(b);
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  }

  function compareWith(cmpObj, a, b) {
    if (!cmpObj) return defaultCompare(a, b);
    if (cmpObj.__jComparator) return cmpObj.cmp(a, b);
    return asNumber(invokeCallable(cmpObj, [a, b]));
  }

  function evalCollector(streamItems, col) {
    if (!col || !col.__jCollector) throw jErr("Expected Collector argument");
    if (col.kind === "toList") return makeList(streamItems, true);
    if (col.kind === "toSet") return makeSet(streamItems, true);
    if (col.kind === "counting") return streamItems.length;
    if (col.kind === "joining") {
      return col.prefix + streamItems.map(fmtVal).join(col.delim) + col.suffix;
    }
    if (col.kind === "groupingBy") {
      var groups = [];
      streamItems.forEach(function (item) {
        var key = invokeCallable(col.keyFn, [item]);
        var found = groups.find(function (e) { return javaEquals(e[0], key); });
        if (found) found[1].items.push(item);
        else groups.push([key, makeList([item], true)]);
      });
      return makeMap(groups, true);
    }
    throw jErr("Unknown collector: " + col.kind);
  }

  function callMethod(obj, name, args) {
    if (isNullish(obj)) throw jErr("Cannot invoke '" + name + "' on null", "NullPointerException");

    if (obj.__jLambda || obj.__jMethodRef) {
      return invokeCallable(obj, args);
    }

    if (obj.__jSuperProxy) {
      var sm = findMethodInHierarchy(obj.cls, name);
      if (!sm) throw jErr("Super method '" + name + "' not found");
      return bindMethod(obj.inst, sm)(args);
    }

    if (obj.__jSystemOut) {
      if (name === "println") { emitPrint(args.length ? fmtVal(args[0]) : "", true); return undefined; }
      if (name === "print") { emitPrint(args.length ? fmtVal(args[0]) : "", false); return undefined; }
      if (name === "printf") { emitPrint(javaFormat(fmtVal(args[0]), args.slice(1)), false); return obj; }
    }

    if (obj.__jBuiltinClass) return callStaticBuiltin(obj.__jBuiltinClass, name, args);

    if (obj.__jClass) {
      if (obj.isEnum) {
        if (name === "values") return makeArray(obj.name, obj.enumEntries.slice());
        if (name === "valueOf") {
          var target = String(args[0]);
          var foundE = obj.enumEntries.find(function (e) { return e.name === target; });
          if (!foundE) throw jErr("No enum constant " + obj.name + "." + target, "IllegalArgumentException");
          return foundE;
        }
      }
      var sm2 = obj.staticMethods && obj.staticMethods[name];
      if (sm2) return bindStaticMethod(obj, sm2)(args);
      throw jErr("Static method '" + name + "' not found on " + obj.name);
    }

    if (obj.__jEnum) {
      if (name === "name") return obj.name;
      if (name === "ordinal") return obj.ordinal;
      if (name === "toString") return obj.__syncToString ? obj.__syncToString() : obj.name;
      var em = obj.__enumCls.methods[name];
      if (em) return bindMethod(obj, em)(args);
    }

    if (obj.__jStringBuilder) {
      if (name === "append") { obj.buf += fmtVal(args[0]); return obj; }
      if (name === "toString") return obj.buf;
      if (name === "length") return obj.buf.length;
    }

    if (obj.__jComparator) {
      if (name === "reversed") return makeComparator(function (a, b) { return -obj.cmp(a, b); }, false);
      if (name === "thenComparing") {
        var nextFn = args[0];
        return makeComparator(function (a, b) {
          var r = obj.cmp(a, b);
          if (r !== 0) return r;
          return defaultCompare(invokeCallable(nextFn, [a]), invokeCallable(nextFn, [b]));
        }, false);
      }
    }

    if (obj.__jStream) {
      if (name === "filter") return makeStream(obj.items.filter(function (x) { return !!invokeCallable(args[0], [x]); }));
      if (name === "map") return makeStream(obj.items.map(function (x) { return invokeCallable(args[0], [x]); }));
      if (name === "flatMap") {
        var outFM = [];
        obj.items.forEach(function (x) {
          var sub = invokeCallable(args[0], [x]);
          if (sub && sub.__jStream) outFM = outFM.concat(sub.items);
          else if (sub && sub.__jList) outFM = outFM.concat(sub.items);
        });
        return makeStream(outFM);
      }
      if (name === "sorted") {
        var scopy = obj.items.slice();
        scopy.sort(function (a, b) { return compareWith(args[0], a, b); });
        return makeStream(scopy);
      }
      if (name === "distinct") {
        var dist = [];
        obj.items.forEach(function (x) { if (!dist.some(function (y) { return javaEquals(x, y); })) dist.push(x); });
        return makeStream(dist);
      }
      if (name === "limit") return makeStream(obj.items.slice(0, args[0]));
      if (name === "skip") return makeStream(obj.items.slice(args[0]));
      if (name === "peek") { obj.items.forEach(function (x) { invokeCallable(args[0], [x]); }); return obj; }
      if (name === "toList") return makeList(obj.items, false);
      if (name === "collect") return evalCollector(obj.items, args[0]);
      if (name === "forEach") { obj.items.forEach(function (x) { invokeCallable(args[0], [x]); }); return undefined; }
      if (name === "count") return obj.items.length;
      if (name === "anyMatch") return obj.items.some(function (x) { return !!invokeCallable(args[0], [x]); });
      if (name === "allMatch") return obj.items.every(function (x) { return !!invokeCallable(args[0], [x]); });
      if (name === "noneMatch") return !obj.items.some(function (x) { return !!invokeCallable(args[0], [x]); });
      if (name === "findFirst" || name === "findAny") return obj.items.length ? makeOptional(true, obj.items[0]) : makeOptional(false, null);
      if (name === "min") {
        if (!obj.items.length) return makeOptional(false, null);
        var mval = obj.items[0];
        for (var mi = 1; mi < obj.items.length; mi++) if (compareWith(args[0], obj.items[mi], mval) < 0) mval = obj.items[mi];
        return makeOptional(true, mval);
      }
      if (name === "max") {
        if (!obj.items.length) return makeOptional(false, null);
        var xval = obj.items[0];
        for (var xi = 1; xi < obj.items.length; xi++) if (compareWith(args[0], obj.items[xi], xval) > 0) xval = obj.items[xi];
        return makeOptional(true, xval);
      }
      if (name === "reduce") {
        if (args.length === 2) {
          var acc = args[0];
          for (var ri = 0; ri < obj.items.length; ri++) acc = invokeCallable(args[1], [acc, obj.items[ri]]);
          return acc;
        }
        if (!obj.items.length) return makeOptional(false, null);
        var acc2 = obj.items[0];
        for (var r2 = 1; r2 < obj.items.length; r2++) acc2 = invokeCallable(args[0], [acc2, obj.items[r2]]);
        return makeOptional(true, acc2);
      }
      if (name === "mapToInt") return obj;
      if (name === "sum") return obj.items.reduce(function (a, b) { return a + asNumber(b); }, 0);
    }

    if (obj.__jOptional) {
      if (name === "isPresent") return obj.present;
      if (name === "isEmpty") return !obj.present;
      if (name === "get") {
        if (!obj.present) throw jErr("No value present", "NoSuchElementException");
        return obj.value;
      }
      if (name === "orElse") return obj.present ? obj.value : args[0];
      if (name === "orElseGet") return obj.present ? obj.value : invokeCallable(args[0], []);
      if (name === "orElseThrow") {
        if (obj.present) return obj.value;
        if (args.length) {
          var th = invokeCallable(args[0], []);
          throw th;
        }
        throw jErr("No value present", "NoSuchElementException");
      }
      if (name === "map") return obj.present ? makeOptional(true, invokeCallable(args[0], [obj.value])) : makeOptional(false, null);
      if (name === "flatMap") return obj.present ? invokeCallable(args[0], [obj.value]) : makeOptional(false, null);
      if (name === "filter") return (obj.present && invokeCallable(args[0], [obj.value])) ? obj : makeOptional(false, null);
      if (name === "ifPresent") { if (obj.present) invokeCallable(args[0], [obj.value]); return undefined; }
      if (name === "ifPresentOrElse") {
        if (obj.present) invokeCallable(args[0], [obj.value]);
        else invokeCallable(args[1], []);
        return undefined;
      }
    }

    if (obj.__jList) {
      if (name === "size") return obj.items.length;
      if (name === "isEmpty") return obj.items.length === 0;
      if (name === "get") {
        var gi = asNumber(args[0]);
        if (gi < 0 || gi >= obj.items.length) throw jErr("Index " + gi + " out of bounds", "IndexOutOfBoundsException");
        return obj.items[gi];
      }
      if (name === "set") {
        if (!obj.mutable) throw jErr("Immutable list", "UnsupportedOperationException");
        var si = asNumber(args[0]);
        if (si < 0 || si >= obj.items.length) throw jErr("Index " + si + " out of bounds", "IndexOutOfBoundsException");
        var old = obj.items[si];
        obj.items[si] = args[1];
        return old;
      }
      if (name === "add") {
        if (!obj.mutable) throw jErr("Immutable list", "UnsupportedOperationException");
        if (args.length === 2) {
          obj.items.splice(asNumber(args[0]), 0, args[1]);
          return undefined;
        }
        obj.items.push(args[0]);
        return true;
      }
      if (name === "addAll") {
        if (!obj.mutable) throw jErr("Immutable list", "UnsupportedOperationException");
        var srcL = args[0] && (args[0].__jList || args[0].__jSet) ? args[0].items : [];
        srcL.forEach(function (x) { obj.items.push(x); });
        return true;
      }
      if (name === "remove") {
        if (!obj.mutable) throw jErr("Immutable list", "UnsupportedOperationException");
        if (typeof args[0] === "number" && !(args[0] && args[0].__jBoxedInt)) {
          var ri = args[0];
          if (ri < 0 || ri >= obj.items.length) throw jErr("Index " + ri + " out of bounds", "IndexOutOfBoundsException");
          return obj.items.splice(ri, 1)[0];
        }
        var idx = obj.items.findIndex(function (x) { return javaEquals(x, args[0]); });
        if (idx === -1) return false;
        obj.items.splice(idx, 1);
        return true;
      }
      if (name === "removeIf") {
        if (!obj.mutable) throw jErr("Immutable list", "UnsupportedOperationException");
        var beforeLen = obj.items.length;
        obj.items = obj.items.filter(function (x) { return !invokeCallable(args[0], [x]); });
        return obj.items.length !== beforeLen;
      }
      if (name === "clear") {
        if (!obj.mutable) throw jErr("Immutable list", "UnsupportedOperationException");
        obj.items.length = 0;
        return undefined;
      }
      if (name === "contains") return obj.items.some(function (x) { return javaEquals(x, args[0]); });
      if (name === "indexOf") return obj.items.findIndex(function (x) { return javaEquals(x, args[0]); });
      if (name === "subList") return makeList(obj.items.slice(args[0], args[1]), obj.mutable);
      if (name === "sort") {
        if (!obj.mutable) throw jErr("Immutable list", "UnsupportedOperationException");
        obj.items.sort(function (a, b) { return compareWith(args[0], a, b); });
        return undefined;
      }
      if (name === "forEach") { obj.items.forEach(function (x) { invokeCallable(args[0], [x]); }); return undefined; }
      if (name === "stream") return makeStream(obj.items);
      if (name === "equals") return javaEquals(obj, args[0]);
      if (name === "toString") return fmtVal(obj);
    }

    if (obj.__jSet) {
      if (name === "size") return obj.items.length;
      if (name === "isEmpty") return obj.items.length === 0;
      if (name === "contains") return obj.items.some(function (x) { return javaEquals(x, args[0]); });
      if (name === "add") {
        if (!obj.mutable) throw jErr("Immutable set", "UnsupportedOperationException");
        if (obj.items.some(function (x) { return javaEquals(x, args[0]); })) return false;
        obj.items.push(args[0]);
        return true;
      }
      if (name === "remove") {
        if (!obj.mutable) throw jErr("Immutable set", "UnsupportedOperationException");
        var sidx = obj.items.findIndex(function (x) { return javaEquals(x, args[0]); });
        if (sidx === -1) return false;
        obj.items.splice(sidx, 1);
        return true;
      }
      if (name === "clear") { obj.items.length = 0; return undefined; }
      if (name === "forEach") { obj.items.forEach(function (x) { invokeCallable(args[0], [x]); }); return undefined; }
      if (name === "stream") return makeStream(obj.items);
      if (name === "equals") return javaEquals(obj, args[0]);
      if (name === "toString") return fmtVal(obj);
    }

    if (obj.__jMap) {
      if (name === "size") return obj.entries.length;
      if (name === "isEmpty") return obj.entries.length === 0;
      if (name === "put") {
        if (!obj.mutable) throw jErr("Immutable map", "UnsupportedOperationException");
        var mi = obj.entries.findIndex(function (e) { return javaEquals(e[0], args[0]); });
        if (mi >= 0) { var prev = obj.entries[mi][1]; obj.entries[mi][1] = args[1]; return prev; }
        obj.entries.push([args[0], args[1]]);
        return null;
      }
      if (name === "putIfAbsent") {
        if (!obj.mutable) throw jErr("Immutable map", "UnsupportedOperationException");
        var pi = obj.entries.findIndex(function (e) { return javaEquals(e[0], args[0]); });
        if (pi >= 0) return obj.entries[pi][1];
        obj.entries.push([args[0], args[1]]);
        return null;
      }
      if (name === "get") {
        var fg = obj.entries.find(function (e) { return javaEquals(e[0], args[0]); });
        return fg ? fg[1] : null;
      }
      if (name === "getOrDefault") {
        var fd = obj.entries.find(function (e) { return javaEquals(e[0], args[0]); });
        return fd ? fd[1] : args[1];
      }
      if (name === "containsKey") return obj.entries.some(function (e) { return javaEquals(e[0], args[0]); });
      if (name === "containsValue") return obj.entries.some(function (e) { return javaEquals(e[1], args[0]); });
      if (name === "remove") {
        if (!obj.mutable) throw jErr("Immutable map", "UnsupportedOperationException");
        var rmi = obj.entries.findIndex(function (e) { return javaEquals(e[0], args[0]); });
        if (rmi === -1) return null;
        var rem = obj.entries[rmi][1];
        obj.entries.splice(rmi, 1);
        return rem;
      }
      if (name === "clear") { obj.entries.length = 0; return undefined; }
      if (name === "keySet") return makeSet(obj.entries.map(function (e) { return e[0]; }), false);
      if (name === "values") return makeList(obj.entries.map(function (e) { return e[1]; }), false);
      if (name === "entrySet") {
        return makeSet(obj.entries.map(function (e) { return { __jMapEntry: true, key: e[0], value: e[1] }; }), false);
      }
      if (name === "forEach") {
        obj.entries.forEach(function (e) { invokeCallable(args[0], [e[0], e[1]]); });
        return undefined;
      }
      if (name === "equals") return javaEquals(obj, args[0]);
      if (name === "toString") return fmtVal(obj);
    }

    if (obj.__jMapEntry) {
      if (name === "getKey") return obj.key;
      if (name === "getValue") return obj.value;
    }

    if (typeof obj === "string") {
      var s0 = function (v) { return (v && v.__jChar) ? v.ch : String(v); };
      if (name === "length") return obj.length;
      if (name === "isEmpty") return obj.length === 0;
      if (name === "isBlank") return obj.trim().length === 0;
      if (name === "trim" || name === "strip") return obj.trim();
      if (name === "toUpperCase") return obj.toUpperCase();
      if (name === "toLowerCase") return obj.toLowerCase();
      if (name === "charAt") {
        var ci = asNumber(args[0]);
        if (ci < 0 || ci >= obj.length) throw jErr("String index out of range: " + ci, "IndexOutOfBoundsException");
        return makeChar(obj.charAt(ci));
      }
      if (name === "toCharArray") return makeArray("char", obj.split("").map(makeChar));
      if (name === "substring") return args.length >= 2 ? obj.slice(args[0], args[1]) : obj.slice(args[0]);
      if (name === "contains") return obj.indexOf(s0(args[0])) !== -1;
      if (name === "startsWith") return obj.indexOf(s0(args[0])) === 0;
      if (name === "endsWith") {
        var sf = s0(args[0]);
        return obj.slice(obj.length - sf.length) === sf;
      }
      if (name === "indexOf") return obj.indexOf(s0(args[0]), args[1] || 0);
      if (name === "lastIndexOf") return obj.lastIndexOf(s0(args[0]));
      if (name === "replace") return obj.split(s0(args[0])).join(s0(args[1]));
      if (name === "replaceAll") return obj.replace(new RegExp(s0(args[0]), "g"), s0(args[1]));
      if (name === "split") {
        var parts = obj.split(new RegExp(s0(args[0])));
        return makeArray("String", parts);
      }
      if (name === "equals") return obj === args[0];
      if (name === "equalsIgnoreCase") return typeof args[0] === "string" && obj.toLowerCase() === args[0].toLowerCase();
      if (name === "compareTo") return obj < args[0] ? -1 : obj > args[0] ? 1 : 0;
      if (name === "repeat") return obj.repeat(args[0]);
      if (name === "toString") return obj;
    }

    if (obj.__jInstance) {
      var m = findMethodInHierarchy(obj.__class, name);
      if (m) return bindMethod(obj, m)(args);
      if (name === "getMessage" && isSubclassOf(obj.__class, "Throwable")) {
        return obj.fields.detailMessage !== undefined ? obj.fields.detailMessage : null;
      }
      if (name === "toString") return fmtVal(obj);
      if (name === "equals") return javaEquals(obj, args[0]);
      if (name === "printStackTrace" && isSubclassOf(obj.__class, "Throwable")) return undefined;
      if (obj.__class.isRecord) {
        var rf = (obj.__class.recordFields || []).find(function (f) { return f.name === name; });
        if (rf && args.length === 0) return obj.fields[name];
      }
    }

    if (obj.__jError) {
      if (name === "getMessage") return obj.message || null;
      if (name === "toString") return fmtVal(obj);
    }

    if (typeof obj === "number" || typeof obj === "boolean" || (obj && obj.__jBoxedInt) || (obj && obj.__jChar)) {
      if (name === "toString") return fmtVal(obj);
      if (name === "equals") return javaEquals(obj, args[0]);
    }

    throw jErr("Method '" + name + "' not found on " + fmtVal(obj));
  }

  function callStaticBuiltin(bname, name, args) {
    if (bname === "String") {
      if (name === "format") return javaFormat(fmtVal(args[0]), args.slice(1));
      if (name === "valueOf") return fmtVal(args[0]);
      if (name === "join") {
        var delim = fmtVal(args[0]);
        if (args.length === 2 && args[1] && (args[1].__jList || args[1].__jSet || args[1].__jArray)) {
          return args[1].items.map(fmtVal).join(delim);
        }
        return args.slice(1).map(fmtVal).join(delim);
      }
    }
    if (bname === "Integer") {
      if (name === "parseInt") {
        var p = parseInt(String(args[0]).trim(), args[1] || 10);
        if (isNaN(p) || !/^[+-]?[0-9a-zA-Z]+$/.test(String(args[0]).trim())) {
          throw jErr("For input string: \"" + args[0] + "\"", "NumberFormatException");
        }
        return p;
      }
      if (name === "valueOf") return makeBoxedInt(typeof args[0] === "string" ? callStaticBuiltin("Integer", "parseInt", [args[0]]) : args[0]);
      if (name === "toString") return String(Math.trunc(asNumber(args[0])));
      if (name === "max") return Math.max(args[0], args[1]);
      if (name === "min") return Math.min(args[0], args[1]);
      if (name === "compare") return args[0] < args[1] ? -1 : args[0] > args[1] ? 1 : 0;
    }
    if (bname === "Double") {
      if (name === "parseDouble") {
        var d = Number(String(args[0]).trim());
        if (isNaN(d) || String(args[0]).trim() === "") throw jErr("For input string: \"" + args[0] + "\"", "NumberFormatException");
        return d;
      }
      if (name === "valueOf") return typeof args[0] === "string" ? callStaticBuiltin("Double", "parseDouble", [args[0]]) : Number(args[0]);
      if (name === "toString") return String(args[0]);
    }
    if (bname === "Boolean") {
      if (name === "parseBoolean") return String(args[0]).trim().toLowerCase() === "true";
    }
    if (bname === "Character") {
      var cc = args[0] && args[0].__jChar ? args[0].ch : String(args[0]).charAt(0);
      if (name === "isDigit") return /^[0-9]$/.test(cc);
      if (name === "isLetter") return /^[A-Za-z]$/.test(cc);
      if (name === "isLetterOrDigit") return /^[A-Za-z0-9]$/.test(cc);
      if (name === "isWhitespace") return /^\s$/.test(cc);
      if (name === "isUpperCase") return /^[A-Z]$/.test(cc);
      if (name === "isLowerCase") return /^[a-z]$/.test(cc);
      if (name === "toUpperCase") return makeChar(cc.toUpperCase());
      if (name === "toLowerCase") return makeChar(cc.toLowerCase());
    }
    if (bname === "Math") {
      if (name === "abs") return Math.abs(args[0]);
      if (name === "max") return Math.max(args[0], args[1]);
      if (name === "min") return Math.min(args[0], args[1]);
      if (name === "round") return Math.round(args[0]);
      if (name === "floor") return Math.floor(args[0]);
      if (name === "ceil") return Math.ceil(args[0]);
      if (name === "pow") return Math.pow(args[0], args[1]);
      if (name === "sqrt") return Math.sqrt(args[0]);
    }
    if (bname === "Arrays") {
      if (name === "toString") {
        var arr = args[0];
        if (!arr) return "null";
        return "[" + arr.items.map(fmtVal).join(", ") + "]";
      }
      if (name === "sort") {
        var arrS = args[0];
        arrS.items.sort(function (a, b) { return compareWith(args[1], a, b); });
        return undefined;
      }
      if (name === "copyOf") {
        var src = args[0], newLen = args[1], out = [];
        for (var i = 0; i < newLen; i++) out.push(i < src.items.length ? src.items[i] : defaultValFor(src.elemType, 0));
        return makeArray(src.elemType, out);
      }
      if (name === "asList") return makeList(args.length === 1 && args[0] && args[0].__jArray ? args[0].items : args, true);
      if (name === "stream") return makeStream(args[0] ? args[0].items : []);
    }
    if (bname === "List") {
      if (name === "of") return makeList(args, false);
      if (name === "copyOf") return makeList(args[0].items, false);
    }
    if (bname === "Set") {
      if (name === "of") return makeSet(args, false);
      if (name === "copyOf") return makeSet(args[0].items, false);
    }
    if (bname === "Map") {
      if (name === "of") {
        var pairs = [];
        for (var i = 0; i + 1 < args.length; i += 2) pairs.push([args[i], args[i + 1]]);
        return makeMap(pairs, false);
      }
    }
    if (bname === "Collections") {
      if (name === "sort") { args[0].items.sort(function (a, b) { return compareWith(args[1], a, b); }); return undefined; }
      if (name === "reverse") { args[0].items.reverse(); return undefined; }
      if (name === "min") {
        var mn = args[0].items[0];
        args[0].items.forEach(function (x) { if (defaultCompare(x, mn) < 0) mn = x; });
        return mn;
      }
      if (name === "max") {
        var mx = args[0].items[0];
        args[0].items.forEach(function (x) { if (defaultCompare(x, mx) > 0) mx = x; });
        return mx;
      }
      if (name === "frequency") {
        return args[0].items.filter(function (x) { return javaEquals(x, args[1]); }).length;
      }
      if (name === "emptyList") return makeList([], false);
      if (name === "emptySet") return makeSet([], false);
      if (name === "emptyMap") return makeMap([], false);
    }
    if (bname === "Optional") {
      if (name === "of") {
        if (isNullish(args[0])) throw jErr("Optional.of value cannot be null", "NullPointerException");
        return makeOptional(true, args[0]);
      }
      if (name === "ofNullable") return isNullish(args[0]) ? makeOptional(false, null) : makeOptional(true, args[0]);
      if (name === "empty") return makeOptional(false, null);
    }
    if (bname === "Stream") {
      if (name === "of") return makeStream(args);
      if (name === "empty") return makeStream([]);
    }
    if (bname === "Collectors") {
      if (name === "toList") return { __jCollector: true, kind: "toList" };
      if (name === "toSet") return { __jCollector: true, kind: "toSet" };
      if (name === "counting") return { __jCollector: true, kind: "counting" };
      if (name === "joining") return { __jCollector: true, kind: "joining", delim: args[0] !== undefined ? fmtVal(args[0]) : "", prefix: args[1] !== undefined ? fmtVal(args[1]) : "", suffix: args[2] !== undefined ? fmtVal(args[2]) : "" };
      if (name === "groupingBy") return { __jCollector: true, kind: "groupingBy", keyFn: args[0] };
    }
    if (bname === "Comparator") {
      if (name === "comparing") {
        var kf = args[0];
        return makeComparator(function (a, b) { return defaultCompare(invokeCallable(kf, [a]), invokeCallable(kf, [b])); }, false);
      }
      if (name === "naturalOrder") return makeComparator(defaultCompare, false);
      if (name === "reverseOrder") return makeComparator(defaultCompare, true);
    }
    if (bname === "Objects") {
      if (name === "equals") return javaEquals(args[0], args[1]);
      if (name === "requireNonNull") {
        if (isNullish(args[0])) throw jErr(args[1] ? fmtVal(args[1]) : "NullPointerException", "NullPointerException");
        return args[0];
      }
    }
    throw jErr("Static method '" + name + "' not found on " + bname);
  }

  function readProperty(obj, name) {
    if (isNullish(obj)) throw jErr("Cannot read '" + name + "' on null", "NullPointerException");
    if (obj.__jSystem && name === "out") return { __jSystemOut: true };
    if (obj.__jBuiltinClass) {
      if (obj.__jBuiltinClass === "Integer" && name === "MAX_VALUE") return 2147483647;
      if (obj.__jBuiltinClass === "Integer" && name === "MIN_VALUE") return -2147483648;
      if (obj.__jBuiltinClass === "Math" && name === "PI") return Math.PI;
    }
    if (obj.__jArray && name === "length") return obj.items.length;
    if (obj.__jClass) {
      if (obj.isEnum && Object.prototype.hasOwnProperty.call(obj.enumMap, name)) return obj.enumMap[name];
      if (Object.prototype.hasOwnProperty.call(obj.staticFields, name)) return obj.staticFields[name];
      if (obj.nested && Object.prototype.hasOwnProperty.call(obj.nested, name)) return obj.nested[name];
      if (name === "class") return obj;
    }
    if (obj.__jInstance) {
      var cur = obj.__class;
      while (cur) {
        if (Object.prototype.hasOwnProperty.call(obj.fields, name)) return obj.fields[name];
        if (Object.prototype.hasOwnProperty.call(cur.staticFields, name)) return cur.staticFields[name];
        cur = cur.superClass;
      }
    }
    if (obj.__jEnum) {
      if (Object.prototype.hasOwnProperty.call(obj.fields, name)) return obj.fields[name];
    }
    throw jErr("Field '" + name + "' not found on " + fmtVal(obj));
  }

  function writeProperty(obj, name, val) {
    if (isNullish(obj)) throw jErr("Cannot set '" + name + "' on null", "NullPointerException");
    if (obj.__jClass) {
      obj.staticFields[name] = val;
      return val;
    }
    if (obj.__jInstance) {
      obj.fields[name] = coerceType(val, obj.__class.fieldTypes[name]);
      return obj.fields[name];
    }
    if (obj.__jEnum) {
      obj.fields[name] = coerceType(val, obj.__enumCls.fieldTypes[name]);
      return obj.fields[name];
    }
    throw jErr("Cannot assign field '" + name + "'");
  }

  function applyMutate(target, scope, fn, returnOld) {
    if (target.type === "id") {
      var old = readVar(scope, target.name);
      var nv = fn(old);
      writeVar(scope, target.name, nv);
      return returnOld ? old : nv;
    }
    if (target.type === "member") {
      var mo = evalExpr(target.obj, scope);
      var oldM = readProperty(mo, target.name);
      var nvM = fn(oldM);
      writeProperty(mo, target.name, nvM);
      return returnOld ? oldM : nvM;
    }
    if (target.type === "index") {
      var io = evalExpr(target.obj, scope);
      var ii = asNumber(evalExpr(target.index, scope));
      if (!io || !io.__jArray) throw jErr("Indexing requires an array");
      var oldI = io.items[ii];
      var nvI = fn(oldI);
      io.items[ii] = nvI;
      return returnOld ? oldI : nvI;
    }
    throw jErr("Invalid assignment target");
  }

  function evalExpr(node, scope) {
    tick();
    if (!node) return undefined;
    if (node.type === "lit") return node.value;
    if (node.type === "charLit") return makeChar(node.value);
    if (node.type === "paren") return evalExpr(node.expr, scope);
    if (node.type === "id") return readVar(scope, node.name);
    if (node.type === "this") {
      if (!scope.thisObj) throw jErr("'this' cannot be referenced from a static context");
      return scope.thisObj;
    }
    if (node.type === "super") {
      if (!scope.thisObj || !scope.thisObj.__class || !scope.thisObj.__class.superClass) {
        throw jErr("No superclass available");
      }
      return { __jSuperProxy: true, inst: scope.thisObj, cls: scope.thisObj.__class.superClass };
    }
    if (node.type === "lambda") {
      return { __jLambda: true, params: node.params, expr: node.expr, body: node.body, isBlock: node.isBlock, scope: scope };
    }
    if (node.type === "methodRef") {
      var tgt = evalExpr(node.target, scope);
      return { __jMethodRef: true, target: tgt, name: node.name };
    }
    if (node.type === "arrayInit") {
      return makeArray(node.elemType, node.items.map(function (it) { return evalExpr(it, scope); }));
    }
    if (node.type === "newArray") {
      function buildDim(dIdx) {
        var sz = Math.trunc(asNumber(evalExpr(node.sizes[dIdx], scope)));
        if (sz < 0) throw jErr("NegativeArraySizeException", "NegativeArraySizeException");
        var arr = [];
        for (var i = 0; i < sz; i++) {
          arr.push(dIdx + 1 < node.sizes.length ? buildDim(dIdx + 1) : defaultValFor(node.elemType, 0));
        }
        return makeArray(node.elemType, arr);
      }
      return buildDim(0);
    }
    if (node.type === "newObj") {
      var cls = classes[node.className];
      if (!cls) throw jErr("Class not found: " + node.className);
      var cargs = node.args.map(function (a) { return evalExpr(a, scope); });
      if (node.anonBody) {
        var anonCls = buildClassSkeleton({
          type: "classDecl",
          mods: {},
          name: node.className + "$Anon",
          superName: cls.isInterface ? null : cls.name,
          interfaces: cls.isInterface ? [cls.name] : [],
          body: node.anonBody
        }, scope);
        linkClassSkeleton(anonCls);
        return constructClass(anonCls, cargs);
      }
      return constructClass(cls, cargs);
    }
    if (node.type === "cast") {
      var cv = evalExpr(node.expr, scope);
      return coerceType(cv, node.targetType);
    }
    if (node.type === "instanceof") {
      var iv = evalExpr(node.expr, scope);
      var ok = isTypeMatch(iv, node.typeName);
      if (ok && node.patVar) {
        scope.vars[node.patVar] = iv;
        scope.types[node.patVar] = node.typeName;
      }
      return ok;
    }
    if (node.type === "ternary") {
      return evalExpr(node.cond, scope) ? evalExpr(node.thenExpr, scope) : evalExpr(node.elseExpr, scope);
    }
    if (node.type === "switch") {
      return evalSwitchExpr(node, scope);
    }
    if (node.type === "assign") {
      if (node.op === "=") {
        var rv = evalExpr(node.value, scope);
        if (node.target.type === "id") return writeVar(scope, node.target.name, rv);
        if (node.target.type === "member") return writeProperty(evalExpr(node.target.obj, scope), node.target.name, rv);
        if (node.target.type === "index") {
          var arrObj = evalExpr(node.target.obj, scope);
          var arrIdx = asNumber(evalExpr(node.target.index, scope));
          if (!arrObj || !arrObj.__jArray) throw jErr("Index assignment requires array");
          if (arrIdx < 0 || arrIdx >= arrObj.items.length) throw jErr("Index " + arrIdx + " out of bounds", "IndexOutOfBoundsException");
          arrObj.items[arrIdx] = rv;
          return rv;
        }
        throw jErr("Invalid assignment target");
      }
      var baseOp = node.op.charAt(0);
      var rhs = evalExpr(node.value, scope);
      var rhsFloat = isFloatExpr(node.value, scope);
      return applyMutate(node.target, scope, function (cur) {
        if (baseOp === "+") return (typeof cur === "string" || typeof rhs === "string") ? fmtVal(cur) + fmtVal(rhs) : asNumber(cur) + asNumber(rhs);
        if (baseOp === "-") return asNumber(cur) - asNumber(rhs);
        if (baseOp === "*") return asNumber(cur) * asNumber(rhs);
        if (baseOp === "/") {
          if (asNumber(rhs) === 0) throw jErr("/ by zero", "ArithmeticException");
          return (!rhsFloat && Number.isInteger(cur)) ? Math.trunc(asNumber(cur) / asNumber(rhs)) : asNumber(cur) / asNumber(rhs);
        }
        if (baseOp === "%") return asNumber(cur) % asNumber(rhs);
        return cur;
      }, false);
    }
    if (node.type === "unary") {
      if (node.op === "++" || node.op === "--") {
        var delta = node.op === "++" ? 1 : -1;
        return applyMutate(node.expr, scope, function (v) { return v && v.__jChar ? makeChar(String.fromCharCode(v.code + delta)) : asNumber(v) + delta; }, false);
      }
      var uv = evalExpr(node.expr, scope);
      if (node.op === "!") return !uv;
      if (node.op === "-") return -asNumber(uv);
      if (node.op === "+") return +asNumber(uv);
      if (node.op === "~") return ~Math.trunc(asNumber(uv));
    }
    if (node.type === "postInc") {
      var dp = node.op === "++" ? 1 : -1;
      return applyMutate(node.expr, scope, function (v) { return v && v.__jChar ? makeChar(String.fromCharCode(v.code + dp)) : asNumber(v) + dp; }, true);
    }
    if (node.type === "bin") {
      if (node.op === "&&") return !!evalExpr(node.left, scope) && !!evalExpr(node.right, scope);
      if (node.op === "||") return !!evalExpr(node.left, scope) || !!evalExpr(node.right, scope);
      var l = evalExpr(node.left, scope), r = evalExpr(node.right, scope);
      if (node.op === "==") {
        if (l && l.__jChar && r && r.__jChar) return l.code === r.code;
        if (isNumeric(l) && isNumeric(r)) return asNumber(l) === asNumber(r);
        return l === r;
      }
      if (node.op === "!=") {
        if (l && l.__jChar && r && r.__jChar) return l.code !== r.code;
        if (isNumeric(l) && isNumeric(r)) return asNumber(l) !== asNumber(r);
        return l !== r;
      }
      if (node.op === "<") return asNumber(l) < asNumber(r);
      if (node.op === "<=") return asNumber(l) <= asNumber(r);
      if (node.op === ">") return asNumber(l) > asNumber(r);
      if (node.op === ">=") return asNumber(l) >= asNumber(r);
      if (node.op === "+") {
        if (typeof l === "string" || typeof r === "string") return fmtVal(l) + fmtVal(r);
        return asNumber(l) + asNumber(r);
      }
      if (node.op === "-") return asNumber(l) - asNumber(r);
      if (node.op === "*") return asNumber(l) * asNumber(r);
      if (node.op === "/") {
        var rn = asNumber(r);
        if (rn === 0 && !isFloatExpr(node.left, scope) && !isFloatExpr(node.right, scope)) {
          throw jErr("/ by zero", "ArithmeticException");
        }
        if (!isFloatExpr(node.left, scope) && !isFloatExpr(node.right, scope)) {
          return Math.trunc(asNumber(l) / rn);
        }
        return asNumber(l) / rn;
      }
      if (node.op === "%") return asNumber(l) % asNumber(r);
      if (node.op === "&") return Math.trunc(asNumber(l)) & Math.trunc(asNumber(r));
      if (node.op === "|") return Math.trunc(asNumber(l)) | Math.trunc(asNumber(r));
      if (node.op === "^") return Math.trunc(asNumber(l)) ^ Math.trunc(asNumber(r));
      if (node.op === "<<") return Math.trunc(asNumber(l)) << Math.trunc(asNumber(r));
      if (node.op === ">>") return Math.trunc(asNumber(l)) >> Math.trunc(asNumber(r));
      if (node.op === ">>>") return Math.trunc(asNumber(l)) >>> Math.trunc(asNumber(r));
    }
    if (node.type === "member") {
      return readProperty(evalExpr(node.obj, scope), node.name);
    }
    if (node.type === "index") {
      var io = evalExpr(node.obj, scope);
      var ii = asNumber(evalExpr(node.index, scope));
      if (!io || !io.__jArray) throw jErr("Index operator requires an array");
      if (ii < 0 || ii >= io.items.length) throw jErr("Index " + ii + " out of bounds", "IndexOutOfBoundsException");
      return io.items[ii];
    }
    if (node.type === "call") {
      if (node.callee.type === "member") {
        var recv = evalExpr(node.callee.obj, scope);
        var mArgs = node.args.map(function (a) { return evalExpr(a, scope); });
        return callMethod(recv, node.callee.name, mArgs);
      }
      if (node.callee.type === "id") {
        var cname = node.callee.name;
        var cargs = node.args.map(function (a) { return evalExpr(a, scope); });
        // Search enclosing instance/class methods first, then scope vars
        var cur = scope;
        while (cur) {
          if (cur.thisObj && cur.thisObj.__jInstance) {
            var im = findMethodInHierarchy(cur.thisObj.__class, cname);
            if (im) return bindMethod(cur.thisObj, im)(cargs);
            var sm = cur.thisObj.__class.staticMethods[cname];
            if (sm) return bindStaticMethod(cur.thisObj.__class, sm)(cargs);
          }
          if (cur.thisObj && cur.thisObj.__jEnum) {
            var em = cur.thisObj.__enumCls.methods[cname];
            if (em) return bindMethod(cur.thisObj, em)(cargs);
          }
          if (Object.prototype.hasOwnProperty.call(cur.vars, cname)) {
            return invokeCallable(cur.vars[cname], cargs);
          }
          if (cur.ownerCls) {
            var oc3 = cur.ownerCls;
            while (oc3) {
              if (oc3.staticMethods && oc3.staticMethods[cname]) {
                return bindStaticMethod(oc3, oc3.staticMethods[cname])(cargs);
              }
              oc3 = oc3.superClass;
            }
          }
          cur = cur.parent;
        }
        throw jErr("Cannot find method: " + cname);
      }
      var fnVal = evalExpr(node.callee, scope);
      var fargs = node.args.map(function (a) { return evalExpr(a, scope); });
      return invokeCallable(fnVal, fargs);
    }
    throw jErr("Unsupported expression node: " + node.type);
  }

  function evalSwitchExpr(node, scope) {
    var subj = evalExpr(node.subject, scope);
    var matchedIdx = -1, defIdx = -1;
    for (var i = 0; i < node.arms.length; i++) {
      var arm = node.arms[i];
      if (arm.isDefault) { defIdx = i; continue; }
      for (var j = 0; j < arm.labels.length; j++) {
        var lblVal;
        if (subj && subj.__jEnum && arm.labels[j].type === "id" && Object.prototype.hasOwnProperty.call(subj.__enumCls.enumMap, arm.labels[j].name)) {
          lblVal = subj.__enumCls.enumMap[arm.labels[j].name];
        } else {
          lblVal = evalExpr(arm.labels[j], scope);
        }
        if (javaEquals(subj, lblVal)) { matchedIdx = i; break; }
      }
      if (matchedIdx !== -1) break;
    }
    var start = matchedIdx !== -1 ? matchedIdx : defIdx;
    if (start === -1) return undefined;
    var swScope = newScope(scope);
    if (node.arrowStyle) {
      var r = evalStmts(node.arms[start].body, swScope);
      if (r && r.__signal === "yield") return r.value;
      if (r && r.__signal) throw r;
      return undefined;
    }
    for (var k = start; k < node.arms.length; k++) {
      var res = evalStmts(node.arms[k].body, swScope);
      if (res && res.__signal === "break") break;
      if (res && res.__signal === "yield") return res.value;
      if (res && res.__signal) return res;
    }
    return undefined;
  }

  function evalStmts(stmts, scope) {
    for (var i = 0; i < stmts.length; i++) {
      var r = evalStmt(stmts[i], scope);
      if (r && r.__signal) return r;
    }
    return null;
  }

  function matchException(err, typeNames) {
    for (var i = 0; i < typeNames.length; i++) {
      var tn = typeNames[i];
      if (err && err.__jInstance && isSubclassOf(err.__class, tn)) return true;
      var et = (err && err.__jType) || "RuntimeException";
      if (classes[et] && isSubclassOf(classes[et], tn)) return true;
      if (tn === "Throwable" || tn === "Exception" || tn === et) return true;
      if (tn === "RuntimeException" && et !== "Exception") return true;
    }
    return false;
  }

  function wrapErrorObj(err) {
    if (err && err.__jInstance) return err;
    var msg = err && err.message ? err.message : String(err);
    var tname = (err && err.__jType) || "RuntimeException";
    return { __jError: true, typeName: tname, message: msg };
  }

  function evalStmt(st, scope) {
    tick();
    if (!st || st.type === "noop") return null;
    if (st.type === "block") return evalStmts(st.stmts, newScope(scope));
    if (st.type === "varDeclList") {
      for (var i = 0; i < st.decls.length; i++) {
        var d = st.decls[i];
        var v = d.init ? evalExpr(d.init, scope) : undefined;
        var inferred = d.typeName;
        if (inferred === "var" && isFloatExpr(d.init, scope)) inferred = "double";
        scope.vars[d.name] = coerceType(v, inferred);
        scope.types[d.name] = inferred;
        scope.consts[d.name] = !!d.isFinal;
      }
      return null;
    }
    if (st.type === "exprList") {
      for (var e = 0; e < st.exprs.length; e++) evalExpr(st.exprs[e], scope);
      return null;
    }
    if (st.type === "exprStmt") {
      evalExpr(st.expr, scope);
      return null;
    }
    if (st.type === "if") {
      if (evalExpr(st.cond, scope)) return evalStmt(st.thenB, newScope(scope));
      if (st.elseB) return evalStmt(st.elseB, newScope(scope));
      return null;
    }
    if (st.type === "while") {
      while (evalExpr(st.cond, scope)) {
        tick();
        var wr = evalStmt(st.body, newScope(scope));
        if (wr && (wr.__signal === "return" || wr.__signal === "yield")) return wr;
        if (wr && wr.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "doWhile") {
      do {
        tick();
        var dr = evalStmt(st.body, newScope(scope));
        if (dr && (dr.__signal === "return" || dr.__signal === "yield")) return dr;
        if (dr && dr.__signal === "break") break;
      } while (evalExpr(st.cond, scope));
      return null;
    }
    if (st.type === "for") {
      var fs = newScope(scope);
      if (st.init) evalStmt(st.init, fs);
      while (!st.cond || evalExpr(st.cond, fs)) {
        tick();
        var fr = evalStmt(st.body, newScope(fs));
        if (fr && (fr.__signal === "return" || fr.__signal === "yield")) return fr;
        if (fr && fr.__signal === "break") break;
        for (var u = 0; u < st.update.length; u++) evalExpr(st.update[u], fs);
      }
      return null;
    }
    if (st.type === "forEach") {
      var iv = evalExpr(st.iter, scope);
      var arr = [];
      if (iv && (iv.__jArray || iv.__jList || iv.__jSet)) arr = iv.items.slice();
      else if (Array.isArray(iv)) arr = iv.slice();
      else throw jErr("Enhanced for loop requires an array or Iterable");
      for (var fi = 0; fi < arr.length; fi++) {
        tick();
        var ls = newScope(scope);
        ls.vars[st.varName] = arr[fi];
        ls.types[st.varName] = st.varType;
        var er = evalStmt(st.body, ls);
        if (er && (er.__signal === "return" || er.__signal === "yield")) return er;
        if (er && er.__signal === "break") break;
      }
      return null;
    }
    if (st.type === "switch") {
      var subj = evalExpr(st.subject, scope);
      var matchedIdx = -1, defIdx = -1;
      for (var si = 0; si < st.arms.length; si++) {
        var arm = st.arms[si];
        if (arm.isDefault) { defIdx = si; continue; }
        for (var lj = 0; lj < arm.labels.length; lj++) {
          var lv = (subj && subj.__jEnum && arm.labels[lj].type === "id" && Object.prototype.hasOwnProperty.call(subj.__enumCls.enumMap, arm.labels[lj].name))
            ? subj.__enumCls.enumMap[arm.labels[lj].name]
            : evalExpr(arm.labels[lj], scope);
          if (javaEquals(subj, lv)) { matchedIdx = si; break; }
        }
        if (matchedIdx !== -1) break;
      }
      var start = matchedIdx !== -1 ? matchedIdx : defIdx;
      if (start === -1) return null;
      var sws = newScope(scope);
      if (st.arrowStyle) {
        var ar = evalStmts(st.arms[start].body, sws);
        if (ar && ar.__signal) return ar;
        return null;
      }
      for (var sk = start; sk < st.arms.length; sk++) {
        var sr = evalStmts(st.arms[sk].body, sws);
        if (sr && sr.__signal === "break") break;
        if (sr && sr.__signal) return sr;
      }
      return null;
    }
    if (st.type === "break") return { __signal: "break" };
    if (st.type === "continue") return { __signal: "continue" };
    if (st.type === "return") return { __signal: "return", value: st.expr ? evalExpr(st.expr, scope) : undefined };
    if (st.type === "yield") return { __signal: "yield", value: evalExpr(st.expr, scope) };
    if (st.type === "throw") {
      var tv = evalExpr(st.expr, scope);
      throw tv;
    }
    if (st.type === "try") {
      var tryScope = newScope(scope);
      var sig = null;
      try {
        for (var ri = 0; ri < (st.resources || []).length; ri++) evalStmt(st.resources[ri], tryScope);
        sig = evalStmts(st.block, tryScope);
      } catch (e) {
        var handled = false;
        for (var ci = 0; ci < st.catches.length; ci++) {
          var ct = st.catches[ci];
          if (matchException(e, ct.types)) {
            var cs = newScope(scope);
            cs.vars[ct.varName] = wrapErrorObj(e);
            sig = evalStmts(ct.block, cs);
            handled = true;
            break;
          }
        }
        if (!handled) {
          if (st.finallyBlock) evalStmts(st.finallyBlock, newScope(scope));
          throw e;
        }
      }
      if (st.finallyBlock) {
        var fsig = evalStmts(st.finallyBlock, newScope(scope));
        if (fsig && fsig.__signal) return fsig;
      }
      return sig;
    }
    return null;
  }

  // ---- Class Registration & Linking ----
  function buildClassSkeleton(decl, parentScope) {
    var cls = {
      __jClass: true,
      name: decl.name,
      mods: decl.mods || {},
      isInterface: decl.type === "interfaceDecl",
      isEnum: decl.type === "enumDecl",
      isRecord: decl.type === "recordDecl",
      superName: decl.superName || null,
      interfaceNames: decl.interfaces || [],
      superClass: null,
      interfaces: [],
      recordFields: decl.recordFields || [],
      fieldDecls: decl.body.fields || [],
      fieldTypes: Object.create(null),
      staticFields: Object.create(null),
      staticFieldTypes: Object.create(null),
      staticInits: decl.body.staticInits || [],
      instInits: decl.body.instInits || [],
      constructors: decl.body.constructors || [],
      methods: Object.create(null),
      staticMethods: Object.create(null),
      enumEntriesDecl: decl.entries || [],
      enumEntries: [],
      enumMap: Object.create(null),
      nested: Object.create(null),
      declScope: newScope(parentScope),
      staticInitialized: false
    };
    cls.declScope.ownerCls = cls;
    if (cls.isRecord) {
      cls.recordFields.forEach(function (rf) { cls.fieldTypes[rf.name] = rf.typeName; });
    }
    cls.fieldDecls.forEach(function (fd) {
      if (fd.mods.static) cls.staticFieldTypes[fd.name] = fd.typeName;
      else cls.fieldTypes[fd.name] = fd.typeName;
    });
    (decl.body.methods || []).forEach(function (md) {
      var fn = createJavaFn(md, cls.declScope);
      if (md.mods.static) {
        cls.staticMethods[md.name] = cls.staticMethods[md.name] || [];
        cls.staticMethods[md.name].push(fn);
      } else {
        cls.methods[md.name] = cls.methods[md.name] || [];
        cls.methods[md.name].push(fn);
      }
    });
    (decl.body.nested || []).forEach(function (nd) {
      var nc = buildClassSkeleton(nd, cls.declScope);
      cls.nested[nd.name] = nc;
      classes[nd.name] = nc;
    });
    return cls;
  }

  function linkClassSkeleton(cls) {
    if (cls.superName && classes[cls.superName]) cls.superClass = classes[cls.superName];
    cls.interfaces = cls.interfaceNames.map(function (n) { return classes[n]; }).filter(Boolean);
    Object.keys(cls.nested).forEach(function (k) { linkClassSkeleton(cls.nested[k]); });
  }

  function initStaticClass(cls) {
    if (cls.staticInitialized) return;
    cls.staticInitialized = true;
    if (cls.superClass) initStaticClass(cls.superClass);
    cls.declScope.vars[cls.name] = cls;
    if (cls.isEnum) {
      cls.enumEntriesDecl.forEach(function (ed, idx) {
        var eObj = {
          __jEnum: true,
          __enumCls: cls,
          enumName: cls.name,
          name: ed.name,
          ordinal: idx,
          fields: {},
          __syncToString: null
        };
        var ts = cls.methods["toString"];
        if (ts) eObj.__syncToString = function () { return bindMethod(eObj, ts)([]); };
        cls.fieldDecls.forEach(function (fd) {
          if (fd.mods.static) return;
          eObj.fields[fd.name] = fd.init ? evalExpr(fd.init, newScope(cls.declScope, eObj)) : defaultValFor(fd.typeName, fd.dims);
        });
        if (ed.args.length || (cls.constructors && cls.constructors.length)) {
          var cargs = ed.args.map(function (a) { return evalExpr(a, cls.declScope); });
          var ctor = resolveOverload(cls.constructors, cargs);
          if (ctor) {
            var csc = newScope(cls.declScope, eObj);
            for (var pi = 0; pi < (ctor.params || []).length; pi++) {
              csc.vars[ctor.params[pi].name] = cargs[pi];
              csc.types[ctor.params[pi].name] = ctor.params[pi].typeName;
            }
            evalStmts(ctor.body, csc);
          }
        }
        cls.enumEntries.push(eObj);
        cls.enumMap[ed.name] = eObj;
        cls.staticFields[ed.name] = eObj;
      });
    }
    cls.fieldDecls.forEach(function (fd) {
      if (!fd.mods.static) return;
      var val = fd.init ? evalExpr(fd.init, cls.declScope) : defaultValFor(fd.typeName, fd.dims);
      cls.staticFields[fd.name] = coerceType(val, fd.typeName);
    });
    cls.staticInits.forEach(function (blk) {
      evalStmts(blk, newScope(cls.declScope));
    });
    Object.keys(cls.nested).forEach(function (k) { initStaticClass(cls.nested[k]); });
  }

  function installBuiltins() {
    globalScope.vars["System"] = { __jSystem: true };
    ["String", "Integer", "Double", "Boolean", "Character", "Math", "Arrays", "List", "ArrayList", "Set", "HashSet", "Map", "HashMap", "Collections", "Optional", "Stream", "Collectors", "Comparator", "Objects", "StringBuilder"].forEach(function (bn) {
      classes[bn] = { __jBuiltinClass: bn, name: bn };
    });

    // Built-in Exception hierarchy
    var exTree = [
      ["Throwable", null],
      ["Exception", "Throwable"],
      ["RuntimeException", "Exception"],
      ["IllegalArgumentException", "RuntimeException"],
      ["IllegalStateException", "RuntimeException"],
      ["NullPointerException", "RuntimeException"],
      ["IndexOutOfBoundsException", "RuntimeException"],
      ["NoSuchElementException", "RuntimeException"],
      ["NumberFormatException", "IllegalArgumentException"],
      ["ArithmeticException", "RuntimeException"],
      ["UnsupportedOperationException", "RuntimeException"],
      ["ClassCastException", "RuntimeException"]
    ];
    exTree.forEach(function (pair) {
      var ename = pair[0], sname = pair[1];
      classes[ename] = {
        __jClass: true,
        name: ename,
        mods: {},
        superName: sname,
        superClass: sname ? classes[sname] : null,
        interfaces: [],
        fieldDecls: [],
        fieldTypes: { detailMessage: "String" },
        staticFields: {},
        staticFieldTypes: {},
        staticInits: [],
        instInits: [],
        constructors: [
          {
            mods: { public: true },
            params: [],
            body: [{ type: "exprStmt", expr: { type: "assign", op: "=", target: { type: "member", obj: { type: "this" }, name: "detailMessage" }, value: { type: "lit", value: null } } }]
          },
          {
            mods: { public: true },
            params: [{ name: "message", typeName: "String", dims: 0 }],
            body: [{ type: "exprStmt", expr: { type: "assign", op: "=", target: { type: "member", obj: { type: "this" }, name: "detailMessage" }, value: { type: "id", name: "message" } } }]
          }
        ],
        methods: {},
        staticMethods: {},
        nested: {},
        declScope: globalScope,
        staticInitialized: true
      };
    });
  }

  installBuiltins();

  return {
    run: async function () {
      var javaFiles = (inputFiles || []).filter(function (f) { return /\.java$/.test(f.name); });
      if (!javaFiles.length) javaFiles = [{ name: "Main.java", content: source || "" }];

      var fileEntries = [];
      javaFiles.forEach(function (f) {
        var decls = parseTokens(tokenize(f.content)).topLevel();
        decls.forEach(function (d) {
          var sk = buildClassSkeleton(d, globalScope);
          classes[sk.name] = sk;
          fileEntries.push({ fileName: f.name, cls: sk });
        });
      });

      fileEntries.forEach(function (fe) { linkClassSkeleton(fe.cls); });
      fileEntries.forEach(function (fe) { initStaticClass(fe.cls); });

      // Find entry class with main(String[] args)
      var entryCls = null;
      var mainFileEntry = fileEntries.find(function (fe) {
        return fe.fileName === "Main.java" && fe.cls.staticMethods["main"];
      });
      if (mainFileEntry) entryCls = mainFileEntry.cls;
      if (!entryCls) {
        var anyMain = fileEntries.find(function (fe) { return !!fe.cls.staticMethods["main"]; });
        if (anyMain) entryCls = anyMain.cls;
      }
      if (!entryCls) throw jErr("No main(String[] args) method found");

      var mainOverloads = entryCls.staticMethods["main"];
      var mainFn = mainOverloads[0];
      var mainArgs = mainFn.params.length ? [makeArray("String", [])] : [];
      invokeJavaFn(mainFn, mainArgs, null);

      flushPrint();
      return {
        classes: classes,
        entryCls: entryCls,
        globalScope: globalScope,
        callStatic: function (fnName, jsArgs) {
          var targetCls = entryCls;
          var method = fnName;
          if (fnName.indexOf(".") !== -1) {
            var parts = fnName.split(".");
            targetCls = classes[parts[0]];
            method = parts[1];
          }
          if (!targetCls || !targetCls.staticMethods || !targetCls.staticMethods[method]) {
            throw jErr("Static method not found: " + fnName);
          }
          var cands = targetCls.staticMethods[method];
          var firstCand = cands[0];
          var wrappedArgs = (jsArgs || []).map(function (a, idx) {
            if (Array.isArray(a)) {
              var p = firstCand && firstCand.params && firstCand.params[idx];
              if (p && p.dims > 0) return makeArray(p.typeName, a);
              return makeList(a, true);
            }
            return a;
          });
          return bindStaticMethod(targetCls, cands)(wrappedArgs);
        }
      };
    }
  };
}
`;

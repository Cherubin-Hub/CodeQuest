/**
 * Shared Ruby lexer, recursive-descent AST parser, and interpreter.
 * Used by Ruby console lessons (rubyHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside RUBY_ENGINE_SOURCE.
 */
export const RUBY_ENGINE_SOURCE = String.raw`
function __cq_ruby_engine(inputFiles, source, hostEnv) {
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

  var stepCount = 0;
  var MAX_STEPS = 250000;
  function tick() {
    stepCount++;
    if (stepCount > MAX_STEPS) {
      throw makeRubyError("RuntimeError", "Execution exceeded maximum step limit");
    }
  }

  // ---- Value Constructors & Type Helpers ----
  function mkFloat(n) {
    return { __rbFloat: true, value: Number(n) };
  }
  function isFloatObj(v) {
    return !!(v && v.__rbFloat);
  }
  function isNum(v) {
    return typeof v === "number" || isFloatObj(v);
  }
  function numVal(v) {
    return isFloatObj(v) ? v.value : Number(v);
  }
  function isIntVal(v) {
    return typeof v === "number" && Number.isInteger(v);
  }
  function mkSym(name) {
    return { __rbSym: true, name: String(name) };
  }
  function isSym(v) {
    return !!(v && v.__rbSym);
  }
  function mkRange(start, end, exclusive) {
    return { __rbRange: true, start: start, end: end, exclusive: !!exclusive };
  }
  function mkHash(entries, defaultVal) {
    var out = [];
    if (entries) {
      for (var i = 0; i < entries.length; i++) {
        hashSetEntry(out, entries[i][0], entries[i][1]);
      }
    }
    return { __rbHash: true, entries: out, defaultVal: defaultVal === undefined ? null : defaultVal };
  }
  function hashKeyEquals(a, b) {
    if (isSym(a) && isSym(b)) return a.name === b.name;
    if (isSym(a) || isSym(b)) return false;
    return deepEqual(a, b);
  }
  function hashFindIndex(entries, key) {
    for (var i = 0; i < entries.length; i++) {
      if (hashKeyEquals(entries[i][0], key)) return i;
    }
    return -1;
  }
  function hashSetEntry(entries, key, val) {
    var idx = hashFindIndex(entries, key);
    if (idx >= 0) entries[idx][1] = val;
    else entries.push([key, val]);
  }
  function mkRegex(pattern, flags) {
    return { __rbRegex: true, pattern: pattern, flags: flags || "", re: new RegExp(pattern, flags || "") };
  }
  function mkMatchData(m) {
    return { __rbMatch: true, full: m[0], groups: m.slice(0) };
  }
  function isTruthy(v) {
    return v !== null && v !== undefined && v !== false;
  }
  function deepEqual(a, b) {
    if (a === b) return true;
    if ((a === null || a === undefined) && (b === null || b === undefined)) return true;
    if (a === null || a === undefined || b === null || b === undefined) return false;
    if (isNum(a) && isNum(b)) return numVal(a) === numVal(b);
    if (isSym(a) && isSym(b)) return a.name === b.name;
    if (isSym(a) || isSym(b)) return false;
    if (a.__rbRange && b.__rbRange) {
      return deepEqual(a.start, b.start) && deepEqual(a.end, b.end) && a.exclusive === b.exclusive;
    }
    if (a.__rbRegex && b.__rbRegex) {
      return a.pattern === b.pattern && a.flags === b.flags;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    if (a.__rbHash && b.__rbHash) {
      if (a.entries.length !== b.entries.length) return false;
      for (var j = 0; j < a.entries.length; j++) {
        var idx = hashFindIndex(b.entries, a.entries[j][0]);
        if (idx < 0 || !deepEqual(a.entries[j][1], b.entries[idx][1])) return false;
      }
      return true;
    }
    if (a.__rbInstance && b.__rbInstance) {
      if (a.__class !== b.__class) return false;
      if (a.__class && a.__class.isStruct) {
        var mems = a.__class.structMembers || [];
        for (var k = 0; k < mems.length; k++) {
          if (!deepEqual(a.ivars["@" + mems[k]], b.ivars["@" + mems[k]])) return false;
        }
        return true;
      }
      if (a.methods && a.methods["=="]) {
        return isTruthy(callInstanceMethod(a, "==", [b], null));
      }
      return a === b;
    }
    return false;
  }

  function toS(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "number") return String(v);
    if (isFloatObj(v)) {
      var s = String(v.value);
      if (s.indexOf(".") === -1 && isFinite(v.value)) s += ".0";
      return s;
    }
    if (typeof v === "string") return v;
    if (isSym(v)) return v.name;
    if (v.__rbRange) return toS(v.start) + (v.exclusive ? "..." : "..") + toS(v.end);
    if (v.__rbRegex) return "(?-mix:" + v.pattern + ")";
    if (v.__rbClass) return v.name;
    if (v.__rbProc) return "#<Proc>";
    if (v.__rbMatch) return v.full;
    if (Array.isArray(v)) return "[" + v.map(inspectVal).join(", ") + "]";
    if (v.__rbHash) {
      return "{" + v.entries.map(function (kv) {
        if (isSym(kv[0])) return kv[0].name + ": " + inspectVal(kv[1]);
        return inspectVal(kv[0]) + " => " + inspectVal(kv[1]);
      }).join(", ") + "}";
    }
    if (v.__rbInstance) {
      if (hasMethodOnClass(v.__class, "to_s")) {
        return String(callInstanceMethod(v, "to_s", [], null));
      }
      if (v.__rbError) return v.message || v.__class.name;
      return inspectVal(v);
    }
    return String(v);
  }

  function inspectVal(v) {
    if (v === null || v === undefined) return "nil";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "number") return String(v);
    if (isFloatObj(v)) return toS(v);
    if (typeof v === "string") {
      return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\t/g, "\\t") + '"';
    }
    if (isSym(v)) return ":" + v.name;
    if (v.__rbRange) return inspectVal(v.start) + (v.exclusive ? "..." : "..") + inspectVal(v.end);
    if (v.__rbRegex) return "/" + v.pattern + "/" + v.flags;
    if (v.__rbClass) return v.name;
    if (v.__rbProc) return "#<Proc>";
    if (Array.isArray(v)) return "[" + v.map(inspectVal).join(", ") + "]";
    if (v.__rbHash) {
      return "{" + v.entries.map(function (kv) {
        if (isSym(kv[0])) return kv[0].name + ": " + inspectVal(kv[1]);
        return inspectVal(kv[0]) + " => " + inspectVal(kv[1]);
      }).join(", ") + "}";
    }
    if (v.__rbInstance) {
      if (hasMethodOnClass(v.__class, "inspect")) {
        return String(callInstanceMethod(v, "inspect", [], null));
      }
      if (v.__class && v.__class.isStruct) {
        var mems = v.__class.structMembers || [];
        return "#<struct " + (v.__class.name || "") + " " + mems.map(function (m) {
          return m + "=" + inspectVal(v.ivars["@" + m]);
        }).join(", ") + ">";
      }
      if (v.__rbError) return "#<" + v.__class.name + ": " + (v.message || "") + ">";
      return "#<" + v.__class.name + ">";
    }
    return String(v);
  }

  function expandRange(r) {
    var out = [];
    if (isNum(r.start) && isNum(r.end)) {
      var s = Math.floor(numVal(r.start));
      var e = Math.floor(numVal(r.end));
      var endLimit = r.exclusive ? e - 1 : e;
      for (var i = s; i <= endLimit; i++) {
        if (out.length > 100000) throw makeRubyError("RangeError", "Range too large");
        out.push(i);
      }
      return out;
    }
    if (typeof r.start === "string" && typeof r.end === "string" && r.start.length === 1 && r.end.length === 1) {
      var sc = r.start.charCodeAt(0);
      var ec = r.end.charCodeAt(0);
      var limit = r.exclusive ? ec - 1 : ec;
      for (var c = sc; c <= limit; c++) {
        out.push(String.fromCharCode(c));
      }
      return out;
    }
    return out;
  }

  function rangeIncludes(r, v) {
    if (isNum(r.start) && isNum(r.end) && isNum(v)) {
      var s = numVal(r.start), e = numVal(r.end), n = numVal(v);
      return r.exclusive ? (n >= s && n < e) : (n >= s && n <= e);
    }
    if (typeof r.start === "string" && typeof r.end === "string" && typeof v === "string") {
      return r.exclusive ? (v >= r.start && v < r.end) : (v >= r.start && v <= r.end);
    }
    return false;
  }

  // ---- Class & Exception Hierarchy ----
  function makeClass(name, superclass, opts) {
    opts = opts || {};
    return {
      __rbClass: true,
      name: name,
      superclass: superclass || null,
      isModule: !!opts.isModule,
      isStruct: !!opts.isStruct,
      structMembers: opts.structMembers || null,
      methods: {},
      privateMethods: {},
      classMethods: {},
      mixins: [],
      constants: {},
      cvars: {},
      ivars: {}
    };
  }

  var BasicObjectClass = makeClass("BasicObject", null);
  var ObjectClass = makeClass("Object", BasicObjectClass);
  var NumericClass = makeClass("Numeric", ObjectClass);
  var IntegerClass = makeClass("Integer", NumericClass);
  var FloatClass = makeClass("Float", NumericClass);
  var StringClass = makeClass("String", ObjectClass);
  var SymbolClass = makeClass("Symbol", ObjectClass);
  var ArrayClass = makeClass("Array", ObjectClass);
  var HashClass = makeClass("Hash", ObjectClass);
  var RangeClass = makeClass("Range", ObjectClass);
  var RegexpClass = makeClass("Regexp", ObjectClass);
  var TrueClass = makeClass("TrueClass", ObjectClass);
  var FalseClass = makeClass("FalseClass", ObjectClass);
  var NilClass = makeClass("NilClass", ObjectClass);
  var ProcClass = makeClass("Proc", ObjectClass);
  var StructClass = makeClass("Struct", ObjectClass);
  var MathModule = makeClass("Math", null, { isModule: true });
  MathModule.constants["PI"] = mkFloat(Math.PI);
  MathModule.constants["E"] = mkFloat(Math.E);

  var ExceptionClass = makeClass("Exception", ObjectClass);
  var StandardErrorClass = makeClass("StandardError", ExceptionClass);
  var RuntimeErrorClass = makeClass("RuntimeError", StandardErrorClass);
  var ArgumentErrorClass = makeClass("ArgumentError", StandardErrorClass);
  var KeyErrorClass = makeClass("KeyError", StandardErrorClass);
  var IndexErrorClass = makeClass("IndexError", StandardErrorClass);
  var NoMethodErrorClass = makeClass("NoMethodError", StandardErrorClass);
  var NameErrorClass = makeClass("NameError", StandardErrorClass);
  var TypeErrorClass = makeClass("TypeError", StandardErrorClass);
  var ZeroDivisionErrorClass = makeClass("ZeroDivisionError", StandardErrorClass);
  var LoadErrorClass = makeClass("LoadError", ExceptionClass);

  var BUILTIN_CLASSES = {
    BasicObject: BasicObjectClass,
    Object: ObjectClass,
    Numeric: NumericClass,
    Integer: IntegerClass,
    Float: FloatClass,
    String: StringClass,
    Symbol: SymbolClass,
    Array: ArrayClass,
    Hash: HashClass,
    Range: RangeClass,
    Regexp: RegexpClass,
    TrueClass: TrueClass,
    FalseClass: FalseClass,
    NilClass: NilClass,
    Proc: ProcClass,
    Struct: StructClass,
    Math: MathModule,
    Exception: ExceptionClass,
    StandardError: StandardErrorClass,
    RuntimeError: RuntimeErrorClass,
    ArgumentError: ArgumentErrorClass,
    KeyError: KeyErrorClass,
    IndexError: IndexErrorClass,
    NoMethodError: NoMethodErrorClass,
    NameError: NameErrorClass,
    TypeError: TypeErrorClass,
    ZeroDivisionError: ZeroDivisionErrorClass,
    LoadError: LoadErrorClass
  };

  function getClassOf(v) {
    if (v === null || v === undefined) return NilClass;
    if (v === true) return TrueClass;
    if (v === false) return FalseClass;
    if (typeof v === "number") return IntegerClass;
    if (isFloatObj(v)) return FloatClass;
    if (typeof v === "string") return StringClass;
    if (isSym(v)) return SymbolClass;
    if (Array.isArray(v)) return ArrayClass;
    if (v.__rbHash) return HashClass;
    if (v.__rbRange) return RangeClass;
    if (v.__rbRegex) return RegexpClass;
    if (v.__rbProc) return ProcClass;
    if (v.__rbClass) return v;
    if (v.__rbInstance) return v.__class;
    return ObjectClass;
  }

  function isSubclassOf(cls, target) {
    var cur = cls;
    while (cur) {
      if (cur === target) return true;
      if (cur.mixins) {
        for (var i = cur.mixins.length - 1; i >= 0; i--) {
          if (isSubclassOf(cur.mixins[i], target)) return true;
        }
      }
      cur = cur.superclass;
    }
    return false;
  }

  function makeRubyError(clsOrName, msg) {
    var cls = typeof clsOrName === "string" ? (BUILTIN_CLASSES[clsOrName] || RuntimeErrorClass) : (clsOrName || RuntimeErrorClass);
    var inst = {
      __rbInstance: true,
      __rbError: true,
      __class: cls,
      ivars: { "@message": msg || cls.name },
      message: msg || cls.name
    };
    var err = new Error(inst.message);
    err.__rbErrorObj = inst;
    return err;
  }

  function toRubyException(jsErr) {
    if (jsErr && jsErr.__rbErrorObj) return jsErr.__rbErrorObj;
    if (jsErr && jsErr.__signal) throw jsErr;
    return makeRubyError(RuntimeErrorClass, jsErr && jsErr.message ? jsErr.message : String(jsErr)).__rbErrorObj;
  }

  // ---- Lexer ----
  var KEYWORDS = {
    "def": 1, "end": 1, "class": 1, "module": 1, "if": 1, "elsif": 1, "else": 1,
    "unless": 1, "case": 1, "when": 1, "then": 1, "while": 1, "until": 1, "for": 1,
    "in": 1, "do": 1, "break": 1, "next": 1, "return": 1, "yield": 1, "begin": 1,
    "rescue": 1, "ensure": 1, "raise": 1, "true": 1, "false": 1, "nil": 1, "self": 1,
    "super": 1, "and": 1, "or": 1, "not": 1
  };

  function tokenize(src) {
    var tokens = [];
    var i = 0;
    var n = src.length;
    var line = 1;

    function isIdentStart(c) {
      return /[a-zA-Z_]/.test(c);
    }
    function isIdentChar(c) {
      return /[a-zA-Z0-9_]/.test(c);
    }
    function isDigit(c) {
      return /[0-9]/.test(c);
    }
    function lastToken() {
      return tokens.length ? tokens[tokens.length - 1] : null;
    }
    function canBeRegexAfter(tok) {
      if (!tok) return true;
      var t = tok.type;
      if (t === "NUM" || t === "FLOAT" || t === "STR" || t === "DSTR" || t === "SYM" ||
          t === "IDENT" || t === "CONST" || t === "IVAR" || t === "CVAR" ||
          t === "RPAREN" || t === "RBRACK" || t === "RBRACE" || t === "REGEX" ||
          t === "TRUE" || t === "FALSE" || t === "NIL" || t === "SELF" || t === "ARR_W") {
        return false;
      }
      return true;
    }

    function readDoubleString() {
      var startLine = line;
      i++; // skip opening "
      var parts = [];
      var buf = "";
      var hasInterp = false;
      while (i < n) {
        var ch = src.charAt(i);
        if (ch === '"') {
          i++;
          if (!hasInterp) return { type: "STR", value: buf, line: startLine };
          if (buf.length) parts.push({ kind: "lit", value: buf });
          return { type: "DSTR", parts: parts, line: startLine };
        }
        if (ch === "\\") {
          i++;
          if (i >= n) break;
          var esc = src.charAt(i++);
          if (esc === "n") buf += "\n";
          else if (esc === "t") buf += "\t";
          else if (esc === "r") buf += "\r";
          else if (esc === "\\") buf += "\\";
          else if (esc === '"') buf += '"';
          else if (esc === "'") buf += "'";
          else if (esc === "#") buf += "#";
          else { if (esc === "\n") line++; buf += esc; }
          continue;
        }
        if (ch === "#" && src.charAt(i + 1) === "{") {
          hasInterp = true;
          if (buf.length) { parts.push({ kind: "lit", value: buf }); buf = ""; }
          i += 2; // skip #{
          var exprStart = i;
          var depth = 1;
          while (i < n && depth > 0) {
            var c2 = src.charAt(i);
            if (c2 === "\n") { line++; i++; continue; }
            if (c2 === "'") {
              i++;
              while (i < n) {
                if (src.charAt(i) === "\\") { i += 2; continue; }
                if (src.charAt(i) === "'") { i++; break; }
                if (src.charAt(i) === "\n") line++;
                i++;
              }
              continue;
            }
            if (c2 === '"') {
              readDoubleString();
              continue;
            }
            if (c2 === "{") depth++;
            else if (c2 === "}") {
              depth--;
              if (depth === 0) break;
            }
            i++;
          }
          var innerSrc = src.slice(exprStart, i);
          if (src.charAt(i) === "}") i++;
          parts.push({ kind: "expr", tokens: tokenize(innerSrc) });
          continue;
        }
        if (ch === "\n") line++;
        buf += ch;
        i++;
      }
      throw makeRubyError("SyntaxError", "Unterminated string literal");
    }

    function readSingleString() {
      var startLine = line;
      i++; // skip '
      var buf = "";
      while (i < n) {
        var ch = src.charAt(i);
        if (ch === "'") {
          i++;
          return { type: "STR", value: buf, line: startLine };
        }
        if (ch === "\\") {
          var next = src.charAt(i + 1);
          if (next === "\\" || next === "'") {
            buf += next;
            i += 2;
            continue;
          }
        }
        if (ch === "\n") line++;
        buf += ch;
        i++;
      }
      throw makeRubyError("SyntaxError", "Unterminated single-quoted string");
    }

    while (i < n) {
      var ch = src.charAt(i);
      var hadSpace = false;

      // Whitespace (excluding newline)
      if (ch === " " || ch === "\t" || ch === "\r") {
        while (i < n && (src.charAt(i) === " " || src.charAt(i) === "\t" || src.charAt(i) === "\r")) i++;
        if (tokens.length) tokens[tokens.length - 1].spaceAfter = true;
        continue;
      }

      // Newline
      if (ch === "\n") {
        tokens.push({ type: "NEWLINE", value: "\n", line: line });
        line++;
        i++;
        continue;
      }

      // Line continuation backslash
      if (ch === "\\" && src.charAt(i + 1) === "\n") {
        line++;
        i += 2;
        continue;
      }

      // Comment #
      if (ch === "#") {
        while (i < n && src.charAt(i) !== "\n") i++;
        continue;
      }

      // =begin ... =end block comment
      if (ch === "=" && src.slice(i, i + 6) === "=begin" && (i === 0 || src.charAt(i - 1) === "\n")) {
        var endIdx = src.indexOf("\n=end", i + 6);
        if (endIdx === -1) { i = n; break; }
        var skipped = src.slice(i, endIdx + 5);
        for (var si = 0; si < skipped.length; si++) if (skipped.charAt(si) === "\n") line++;
        i = endIdx + 5;
        while (i < n && src.charAt(i) !== "\n") i++;
        continue;
      }

      // %w[...] / %W[...] / %i[...] / %I[...]
      if (ch === "%" && (src.charAt(i + 1) === "w" || src.charAt(i + 1) === "W" || src.charAt(i + 1) === "i" || src.charAt(i + 1) === "I")) {
        var kindPct = src.charAt(i + 1);
        var openD = src.charAt(i + 2);
        var closeD = openD === "[" ? "]" : openD === "(" ? ")" : openD === "{" ? "}" : openD === "<" ? ">" : openD;
        if (openD) {
          i += 3;
          var pctStart = i;
          while (i < n && src.charAt(i) !== closeD) {
            if (src.charAt(i) === "\n") line++;
            i++;
          }
          var rawList = src.slice(pctStart, i);
          if (src.charAt(i) === closeD) i++;
          var items = rawList.trim() ? rawList.trim().split(/\s+/) : [];
          tokens.push({ type: "ARR_W", items: items, isSym: kindPct === "i" || kindPct === "I", line: line });
          continue;
        }
      }

      // Strings
      if (ch === '"') {
        tokens.push(readDoubleString());
        continue;
      }
      if (ch === "'") {
        tokens.push(readSingleString());
        continue;
      }

      // Stabby lambda ->
      if (ch === "-" && src.charAt(i + 1) === ">") {
        tokens.push({ type: "ARROW_LAMBDA", value: "->", line: line });
        i += 2;
        continue;
      }

      // Regex literal /pattern/flags
      if (ch === "/") {
        var prev = lastToken();
        var prevSpace = prev ? !!prev.spaceAfter : true;
        var nextC = src.charAt(i + 1);
        var isRegex = canBeRegexAfter(prev) || (prev && (prev.type === "IDENT" || prev.type === "CONST") && prevSpace && nextC !== " " && nextC !== "\t" && nextC !== "=" && nextC !== "\n");
        if (isRegex && nextC !== "=") {
          var j = i + 1;
          var closed = false;
          var pat = "";
          while (j < n && src.charAt(j) !== "\n") {
            var rc = src.charAt(j);
            if (rc === "\\") {
              pat += rc + (src.charAt(j + 1) || "");
              j += 2;
              continue;
            }
            if (rc === "/") {
              closed = true;
              j++;
              break;
            }
            pat += rc;
            j++;
          }
          if (closed) {
            var flags = "";
            while (j < n && /[imx]/.test(src.charAt(j))) {
              if (src.charAt(j) === "i") flags += "i";
              if (src.charAt(j) === "m") flags += "m";
              j++;
            }
            i = j;
            tokens.push({ type: "REGEX", pattern: pat, flags: flags, line: line });
            continue;
          }
        }
      }

      // Numbers (including 1_000 underscores and floats 3.14)
      if (isDigit(ch)) {
        var numStart = i;
        while (i < n && (isDigit(src.charAt(i)) || src.charAt(i) === "_")) i++;
        var isF = false;
        if (src.charAt(i) === "." && isDigit(src.charAt(i + 1))) {
          isF = true;
          i++;
          while (i < n && (isDigit(src.charAt(i)) || src.charAt(i) === "_")) i++;
        }
        var rawN = src.slice(numStart, i).replace(/_/g, "");
        tokens.push({ type: isF ? "FLOAT" : "NUM", value: Number(rawN), line: line });
        continue;
      }

      // Class variables @@foo and instance variables @foo
      if (ch === "@") {
        if (src.charAt(i + 1) === "@" && isIdentStart(src.charAt(i + 2))) {
          i += 2;
          var cs = i;
          while (i < n && isIdentChar(src.charAt(i))) i++;
          tokens.push({ type: "CVAR", value: "@@" + src.slice(cs, i), line: line });
          continue;
        }
        if (isIdentStart(src.charAt(i + 1))) {
          i++;
          var is = i;
          while (i < n && isIdentChar(src.charAt(i))) i++;
          tokens.push({ type: "IVAR", value: "@" + src.slice(is, i), line: line });
          continue;
        }
      }

      // Symbols :foo or :"foo" or :'foo'
      if (ch === ":") {
        if (src.charAt(i + 1) === ":") {
          tokens.push({ type: "COLON2", value: "::", line: line });
          i += 2;
          continue;
        }
        var prevT = lastToken();
        var spaceBeforeColon = !prevT || !!prevT.spaceAfter || prevT.type === "NEWLINE" || prevT.type === "LPAREN" || prevT.type === "LBRACK" || prevT.type === "LBRACE" || prevT.type === "COMMA" || prevT.type === "OP" || prevT.type === "ASSIGN" || prevT.type === "ARROW" || prevT.type === "LABEL" || prevT.type === "QMARK" || prevT.type === "COLON" || prevT.type === "SEMI";
        if (spaceBeforeColon && isIdentStart(src.charAt(i + 1))) {
          i++;
          var ss = i;
          while (i < n && isIdentChar(src.charAt(i))) i++;
          if (src.charAt(i) === "?" || src.charAt(i) === "!") i++;
          tokens.push({ type: "SYM", value: src.slice(ss, i), line: line });
          continue;
        }
        if (spaceBeforeColon && (src.charAt(i + 1) === '"' || src.charAt(i + 1) === "'")) {
          i++;
          var quoted = src.charAt(i) === '"' ? readDoubleString() : readSingleString();
          tokens.push({ type: "SYM", value: quoted.value || "", line: line });
          continue;
        }
        if (spaceBeforeColon) {
          var opSym = null;
          var r3 = src.slice(i + 1, i + 4);
          var r2 = src.slice(i + 1, i + 3);
          var r1 = src.charAt(i + 1);
          if (r3 === "<=>" || r3 === "===" || r3 === "[]=") opSym = r3;
          else if (r2 === "**" || r2 === "<<" || r2 === ">>" || r2 === "==" || r2 === "!=" || r2 === "<=" || r2 === ">=" || r2 === "[]") opSym = r2;
          else if ("+-*/%<>&|^~".indexOf(r1) !== -1) opSym = r1;
          if (opSym) {
            i += 1 + opSym.length;
            tokens.push({ type: "SYM", value: opSym, line: line });
            continue;
          }
        }
        tokens.push({ type: "COLON", value: ":", line: line });
        i++;
        continue;
      }

      // Identifiers, Constants, Keywords, Labels (key:)
      if (isIdentStart(ch)) {
        var idStart = i;
        while (i < n && isIdentChar(src.charAt(i))) i++;
        var word = src.slice(idStart, i);

        // Check label syntax key: (followed by whitespace or delimiter, not ::)
        if (src.charAt(i) === ":" && src.charAt(i + 1) !== ":") {
          var afterC = src.charAt(i + 1);
          if (!afterC || /[\s,)\]}\n]/.test(afterC)) {
            i++;
            tokens.push({ type: "LABEL", value: word, line: line });
            continue;
          }
        }

        // Check ? or ! suffix BEFORE keyword check so .nil?, .empty?, etc. lex as IDENT
        if (src.charAt(i) === "?" || src.charAt(i) === "!") {
          if (!(src.charAt(i) === "!" && src.charAt(i + 1) === "=")) {
            word += src.charAt(i);
            i++;
          }
        }

        if (KEYWORDS[word]) {
          if (word === "true") tokens.push({ type: "TRUE", value: true, line: line });
          else if (word === "false") tokens.push({ type: "FALSE", value: false, line: line });
          else if (word === "nil") tokens.push({ type: "NIL", value: null, line: line });
          else if (word === "self") tokens.push({ type: "SELF", value: "self", line: line });
          else tokens.push({ type: word.toUpperCase(), value: word, line: line });
        } else if (/^[A-Z]/.test(word) && !/[?!]$/.test(word)) {
          tokens.push({ type: "CONST", value: word, line: line });
        } else {
          tokens.push({ type: "IDENT", value: word, line: line });
        }
        continue;
      }

      // Multi-char operators
      var three = src.slice(i, i + 3);
      var two = src.slice(i, i + 2);
      if (three === "===" || three === "<=>" || three === "..." || three === "**=") {
        var tt = three === "..." ? "RANGE_EXCL" : three === "**=" ? "OP_ASSIGN" : "OP";
        tokens.push({ type: tt, value: three, line: line });
        i += 3;
        continue;
      }
      if (two === "||=" || two === "&&=") {
        // handled below via 3-char check
      }
      if (three === "||=" || three === "&&=") {
        tokens.push({ type: "OP_ASSIGN", value: three, line: line });
        i += 3;
        continue;
      }
      if (two === ".." || two === "**" || two === "==" || two === "!=" || two === "<=" ||
          two === ">=" || two === "&&" || two === "||" || two === "<<" || two === ">>" ||
          two === "=~" || two === "!~" || two === "=>") {
        var t2 = two === ".." ? "RANGE_INCL" : two === "=>" ? "ARROW" : "OP";
        tokens.push({ type: t2, value: two, line: line });
        i += 2;
        continue;
      }
      if (two === "+=" || two === "-=" || two === "*=" || two === "/=" || two === "%=") {
        tokens.push({ type: "OP_ASSIGN", value: two, line: line });
        i += 2;
        continue;
      }
      if (two === "&.") {
        tokens.push({ type: "SAFE_DOT", value: "&.", line: line });
        i += 2;
        continue;
      }

      // Single-char punctuation & operators
      var singleMap = {
        "(": "LPAREN", ")": "RPAREN",
        "[": "LBRACK", "]": "RBRACK",
        "{": "LBRACE", "}": "RBRACE",
        ",": "COMMA", ".": "DOT", ";": "SEMI", "?": "QMARK", "=": "ASSIGN"
      };
      if (singleMap[ch]) {
        tokens.push({ type: singleMap[ch], value: ch, line: line });
        i++;
        continue;
      }
      if ("+-*/%<>!&|^~".indexOf(ch) !== -1) {
        tokens.push({ type: "OP", value: ch, line: line });
        i++;
        continue;
      }

      throw makeRubyError("SyntaxError", "Unexpected character '" + ch + "' at line " + line);
    }

    return tokens;
  }

  // ---- Parser ----
  function parseTokens(tokens) {
    var pos = 0;
    var scopeStack = [{ isMethod: true, locals: {} }];

    function pushLocalScope(initNames, isMethod) {
      var s = { isMethod: !!isMethod, locals: {} };
      if (initNames) {
        for (var i = 0; i < initNames.length; i++) s.locals[initNames[i]] = true;
      }
      scopeStack.push(s);
    }
    function popLocalScope() {
      scopeStack.pop();
    }
    function addLocal(name) {
      scopeStack[scopeStack.length - 1].locals[name] = true;
    }
    function isLocalVar(name) {
      for (var i = scopeStack.length - 1; i >= 0; i--) {
        if (scopeStack[i].locals[name]) return true;
        if (scopeStack[i].isMethod) break;
      }
      return false;
    }

    function peek(offset) {
      return tokens[pos + (offset || 0)] || null;
    }
    function skipNewlines() {
      while (pos < tokens.length && (tokens[pos].type === "NEWLINE" || tokens[pos].type === "SEMI")) pos++;
    }
    function skipNewlinesOnly() {
      while (pos < tokens.length && tokens[pos].type === "NEWLINE") pos++;
    }
    function atSep() {
      var t = peek();
      return !t || t.type === "NEWLINE" || t.type === "SEMI" || t.type === "END" || t.type === "ELSIF" || t.type === "ELSE" || t.type === "WHEN" || t.type === "RESCUE" || t.type === "ENSURE" || t.type === "RBRACE" || t.type === "RPAREN";
    }
    function expect(type, msg) {
      var t = peek();
      if (!t || t.type !== type) {
        throw makeRubyError("SyntaxError", msg || ("Expected " + type + ", got " + (t ? t.type + " (" + t.value + ")" : "EOF")));
      }
      pos++;
      return t;
    }
    function match(type, value) {
      var t = peek();
      if (!t || t.type !== type) return false;
      if (value !== undefined && t.value !== value) return false;
      pos++;
      return t;
    }

    function parseBody(stopTypes) {
      var stmts = [];
      skipNewlines();
      while (pos < tokens.length) {
        var t = peek();
        if (!t || stopTypes.indexOf(t.type) !== -1) break;
        stmts.push(parseStmt());
        while (pos < tokens.length && (tokens[pos].type === "NEWLINE" || tokens[pos].type === "SEMI")) pos++;
      }
      return stmts;
    }

    function parseStmt() {
      var t = peek();
      if (!t) return { type: "noop" };
      if (t.type === "DEF") return parseDef();
      if (t.type === "CLASS") return parseClass();
      if (t.type === "MODULE") return parseModule();

      var stmt = parseCoreStmt();

      // Postfix modifiers: if, unless, while, until
      while (peek() && (peek().type === "IF" || peek().type === "UNLESS" || peek().type === "WHILE" || peek().type === "UNTIL")) {
        var mod = tokens[pos++];
        var cond = parseExpr();
        stmt = { type: "modifier", kind: mod.value, cond: cond, body: stmt };
      }
      return stmt;
    }

    function parseCoreStmt() {
      var t = peek();
      if (t.type === "RETURN") {
        pos++;
        if (atSep() || peek().type === "IF" || peek().type === "UNLESS") {
          return { type: "return", expr: null };
        }
        var vals = [parseExpr()];
        while (match("COMMA")) vals.push(parseExpr());
        return { type: "return", expr: vals.length === 1 ? vals[0] : { type: "array", items: vals } };
      }
      if (t.type === "BREAK") {
        pos++;
        var bVal = (!atSep() && peek().type !== "IF" && peek().type !== "UNLESS") ? parseExpr() : null;
        return { type: "break", expr: bVal };
      }
      if (t.type === "NEXT") {
        pos++;
        var nVal = (!atSep() && peek().type !== "IF" && peek().type !== "UNLESS") ? parseExpr() : null;
        return { type: "next", expr: nVal };
      }
      if (t.type === "RAISE") {
        pos++;
        if (atSep() || peek().type === "IF" || peek().type === "UNLESS") {
          return { type: "raise", args: [] };
        }
        var rArgs = [parseExpr()];
        while (match("COMMA")) rArgs.push(parseExpr());
        return { type: "raise", args: rArgs };
      }

      // Check multiple assignment: a, b = ... or a, *rest = ...
      if (isMultiAssignAhead()) {
        return parseMultiAssign();
      }

      var expr = parseExpr();
      return { type: "exprStmt", expr: expr };
    }

    function isMultiAssignAhead() {
      var k = pos;
      var count = 0;
      while (k < tokens.length) {
        var tk = tokens[k];
        if (tk.type === "OP" && tk.value === "*") k++;
        var nt = tokens[k];
        if (!nt || (nt.type !== "IDENT" && nt.type !== "IVAR" && nt.type !== "CVAR" && nt.type !== "CONST")) return false;
        k++;
        count++;
        if (tokens[k] && tokens[k].type === "COMMA") { k++; continue; }
        if (tokens[k] && tokens[k].type === "ASSIGN" && count >= 2) return true;
        return false;
      }
      return false;
    }

    function parseMultiAssign() {
      var targets = [];
      do {
        var splat = !!match("OP", "*");
        var tk = tokens[pos++];
        if (tk.type === "IDENT") addLocal(tk.value);
        targets.push({ kind: tk.type, name: tk.value, splat: splat });
      } while (match("COMMA"));
      expect("ASSIGN");
      var rhs = [parseExpr()];
      while (match("COMMA")) rhs.push(parseExpr());
      return { type: "multiAssign", targets: targets, values: rhs };
    }

    function parseParams(closeType) {
      var params = [];
      var paramNames = [];
      skipNewlinesOnly();
      while (peek() && peek().type !== closeType) {
        if (match("OP", "**")) {
          var kwRest = expect("IDENT");
          paramNames.push(kwRest.value);
          params.push({ name: kwRest.value, kind: "kwrest" });
        } else if (match("OP", "*")) {
          var rest = expect("IDENT");
          paramNames.push(rest.value);
          params.push({ name: rest.value, kind: "rest" });
        } else if (match("OP", "&")) {
          var blk = expect("IDENT");
          paramNames.push(blk.value);
          params.push({ name: blk.value, kind: "block" });
        } else if (peek().type === "LABEL") {
          var lbl = tokens[pos++];
          paramNames.push(lbl.value);
          var defVal = null;
          var hasDef = false;
          if (peek() && peek().type !== "COMMA" && peek().type !== closeType && peek().type !== "NEWLINE") {
            defVal = parseExpr();
            hasDef = true;
          }
          params.push({ name: lbl.value, kind: "kw", defaultExpr: defVal, hasDefault: hasDef });
        } else {
          var p = expect("IDENT");
          paramNames.push(p.value);
          var dExpr = null;
          if (match("ASSIGN")) dExpr = parseExpr();
          params.push({ name: p.value, kind: "pos", defaultExpr: dExpr });
        }
        skipNewlinesOnly();
        if (!match("COMMA")) break;
        skipNewlinesOnly();
      }
      return { params: params, paramNames: paramNames };
    }

    function parseDef() {
      expect("DEF");
      var onSelf = false;
      var targetObj = null;
      var nameTok = peek();
      if (nameTok && nameTok.type === "SELF" && peek(1) && peek(1).type === "DOT") {
        pos += 2;
        onSelf = true;
      } else if (nameTok && nameTok.type === "CONST" && peek(1) && peek(1).type === "DOT") {
        targetObj = tokens[pos++].value;
        pos++; // dot
      }
      var fnNameTok = tokens[pos++];
      var fnName = fnNameTok.value;
      if (match("ASSIGN")) fnName += "=";

      var params = [];
      var paramNames = [];
      if (match("LPAREN")) {
        var res = parseParams("RPAREN");
        params = res.params;
        paramNames = res.paramNames;
        expect("RPAREN");
      } else if (peek() && (peek().type === "IDENT" || peek().type === "LABEL" || (peek().type === "OP" && (peek().value === "*" || peek().value === "&" || peek().value === "**")))) {
        var res2 = parseParams("NEWLINE");
        params = res2.params;
        paramNames = res2.paramNames;
      }

      pushLocalScope(paramNames, true);
      var body;
      if (match("ASSIGN")) {
        // Endless method syntax: def square(x) = x * x
        body = [{ type: "exprStmt", expr: parseExpr() }];
      } else {
        body = parseMethodOrBeginBody(["END"]);
        expect("END");
      }
      popLocalScope();
      return { type: "def", name: fnName, onSelf: onSelf, targetObj: targetObj, params: params, body: body };
    }

    function parseMethodOrBeginBody(endTypes) {
      var tryBody = parseBody(endTypes.concat(["RESCUE", "ELSE", "ENSURE"]));
      if (!peek() || (peek().type !== "RESCUE" && peek().type !== "ENSURE")) {
        return tryBody;
      }
      var rescues = [];
      while (match("RESCUE")) {
        var classes = [];
        var varName = null;
        if (peek() && peek().type !== "ARROW" && peek().type !== "NEWLINE" && peek().type !== "SEMI" && peek().type !== "THEN") {
          classes.push(parseConstPath());
          while (match("COMMA")) classes.push(parseConstPath());
        }
        if (match("OP", "=>") || match("ARROW")) {
          var vTok = expect("IDENT");
          varName = vTok.value;
          addLocal(varName);
        }
        match("THEN");
        var rBody = parseBody(endTypes.concat(["RESCUE", "ELSE", "ENSURE"]));
        rescues.push({ classes: classes, varName: varName, body: rBody });
      }
      var elseBody = null;
      if (match("ELSE")) {
        elseBody = parseBody(endTypes.concat(["ENSURE"]));
      }
      var ensureBody = null;
      if (match("ENSURE")) {
        ensureBody = parseBody(endTypes);
      }
      return [{ type: "begin", tryBody: tryBody, rescues: rescues, elseBody: elseBody, ensureBody: ensureBody }];
    }

    function parseConstPath() {
      var parts = [expect("CONST").value];
      while (match("COLON2")) parts.push(expect("CONST").value);
      return parts;
    }

    function parseClass() {
      expect("CLASS");
      var name = expect("CONST").value;
      var superPath = null;
      if (match("OP", "<")) {
        superPath = parseConstPath();
      }
      pushLocalScope([], true);
      var body = parseBody(["END"]);
      expect("END");
      popLocalScope();
      return { type: "class", name: name, superPath: superPath, body: body };
    }

    function parseModule() {
      expect("MODULE");
      var name = expect("CONST").value;
      pushLocalScope([], true);
      var body = parseBody(["END"]);
      expect("END");
      popLocalScope();
      return { type: "module", name: name, body: body };
    }

    // Expressions
    function parseExpr() {
      return parseKeywordLogic();
    }

    function parseKeywordLogic() {
      var left = parseAssign();
      while (peek() && (peek().type === "AND" || peek().type === "OR")) {
        var op = tokens[pos++].value;
        var right = parseAssign();
        left = { type: "logic", op: op === "and" ? "&&" : "||", left: left, right: right };
      }
      return left;
    }

    function parseAssign() {
      var left = parseTernary();
      var t = peek();
      if (t && (t.type === "ASSIGN" || t.type === "OP_ASSIGN")) {
        pos++;
        if (left.type === "var") addLocal(left.name);
        var val = parseAssign();
        return { type: "assign", op: t.value, target: left, value: val };
      }
      return left;
    }

    function parseTernary() {
      var cond = parseRange();
      if (match("QMARK")) {
        var tBranch = parseAssign();
        expect("COLON", "Expected ':' in ternary expression");
        var fBranch = parseAssign();
        return { type: "if", cond: cond, thenBody: [{ type: "exprStmt", expr: tBranch }], elseBody: [{ type: "exprStmt", expr: fBranch }] };
      }
      return cond;
    }

    function parseRange() {
      var left = parseOr();
      if (peek() && (peek().type === "RANGE_INCL" || peek().type === "RANGE_EXCL")) {
        var rTok = tokens[pos++];
        var right = parseOr();
        return { type: "range", start: left, end: right, exclusive: rTok.type === "RANGE_EXCL" };
      }
      return left;
    }

    function parseOr() {
      var left = parseAnd();
      while (match("OP", "||")) {
        left = { type: "logic", op: "||", left: left, right: parseAnd() };
      }
      return left;
    }

    function parseAnd() {
      var left = parseEquality();
      while (match("OP", "&&")) {
        left = { type: "logic", op: "&&", left: left, right: parseEquality() };
      }
      return left;
    }

    function parseEquality() {
      var left = parseComparison();
      while (peek() && peek().type === "OP" && (peek().value === "==" || peek().value === "!=" || peek().value === "===" || peek().value === "<=>" || peek().value === "=~" || peek().value === "!~")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseComparison() };
      }
      return left;
    }

    function parseComparison() {
      var left = parseBitOr();
      while (peek() && peek().type === "OP" && (peek().value === "<" || peek().value === "<=" || peek().value === ">" || peek().value === ">=")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseBitOr() };
      }
      return left;
    }

    function parseBitOr() {
      var left = parseShift();
      while (peek() && peek().type === "OP" && (peek().value === "|" || peek().value === "^" || peek().value === "&")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseShift() };
      }
      return left;
    }

    function parseShift() {
      var left = parseAdd();
      while (peek() && peek().type === "OP" && (peek().value === "<<" || peek().value === ">>")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseAdd() };
      }
      return left;
    }

    function parseAdd() {
      var left = parseMul();
      while (peek() && peek().type === "OP" && (peek().value === "+" || peek().value === "-")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseMul() };
      }
      return left;
    }

    function parseMul() {
      var left = parseUnary();
      while (peek() && peek().type === "OP" && (peek().value === "*" || peek().value === "/" || peek().value === "%")) {
        var op = tokens[pos++].value;
        left = { type: "bin", op: op, left: left, right: parseUnary() };
      }
      return left;
    }

    function parseUnary() {
      if (peek() && ((peek().type === "OP" && (peek().value === "!" || peek().value === "-" || peek().value === "+" || peek().value === "~")) || peek().type === "NOT")) {
        var op = tokens[pos++].value;
        if (op === "not") op = "!";
        return { type: "unary", op: op, expr: parseUnary() };
      }
      return parsePower();
    }

    function parsePower() {
      var base = parsePostfix(true);
      if (match("OP", "**")) {
        return { type: "bin", op: "**", left: base, right: parseUnary() };
      }
      return base;
    }

    function canStartCmdArg(prevTok, nextTok) {
      if (!nextTok) return false;
      var t = nextTok.type;
      if (t === "NEWLINE" || t === "SEMI" || t === "END" || t === "ELSIF" || t === "ELSE" ||
          t === "WHEN" || t === "RESCUE" || t === "ENSURE" || t === "THEN" || t === "DO" ||
          t === "RPAREN" || t === "RBRACK" || t === "RBRACE" || t === "LBRACE" || t === "COMMA" ||
          t === "DOT" || t === "SAFE_DOT" || t === "COLON2" || t === "ASSIGN" || t === "OP_ASSIGN" ||
          t === "QMARK" || t === "COLON" || t === "RANGE_INCL" || t === "RANGE_EXCL" ||
          t === "IF" || t === "UNLESS" || t === "WHILE" || t === "UNTIL" || t === "AND" || t === "OR") {
        return false;
      }
      if (t === "OP") {
        // Unary ! or &block or *splat or -5 (no space after operator) can start command arg
        if (nextTok.value === "!") return true;
        if ((nextTok.value === "&" || nextTok.value === "*" || nextTok.value === "-") && prevTok && prevTok.spaceAfter && !nextTok.spaceAfter) return true;
        return false;
      }
      if (t === "LBRACK") {
        // Only command arg if there was space before [ (otherwise arr[0])
        return !!(prevTok && prevTok.spaceAfter);
      }
      if (t === "LPAREN") {
        return false;
      }
      return true;
    }

    function parseCallArgs(closeType) {
      var args = [];
      var kwArgs = [];
      var blockArg = null;
      skipNewlinesOnly();
      while (peek() && peek().type !== closeType) {
        if (peek().type === "OP" && peek().value === "&") {
          pos++;
          blockArg = parseExpr();
        } else if (peek().type === "OP" && peek().value === "*") {
          pos++;
          args.push({ splat: true, expr: parseExpr() });
        } else if (peek().type === "LABEL") {
          var lbl = tokens[pos++];
          kwArgs.push({ key: lbl.value, value: parseExpr() });
        } else {
          var argE = parseExpr();
          if (match("ARROW")) {
            // Hash rocket arg k => v
            var valE = parseExpr();
            args.push({ rocket: true, key: argE, value: valE });
          } else {
            args.push({ expr: argE });
          }
        }
        skipNewlinesOnly();
        if (!match("COMMA")) break;
        skipNewlinesOnly();
      }
      return { args: args, kwArgs: kwArgs, blockArg: blockArg };
    }

    function parseCmdArgs() {
      var args = [];
      var kwArgs = [];
      var blockArg = null;
      while (peek()) {
        if (peek().type === "OP" && peek().value === "&") {
          pos++;
          blockArg = parseExpr();
        } else if (peek().type === "OP" && peek().value === "*") {
          pos++;
          args.push({ splat: true, expr: parseExpr() });
        } else if (peek().type === "LABEL") {
          var lbl = tokens[pos++];
          kwArgs.push({ key: lbl.value, value: parseExpr() });
        } else {
          var argE = parseExprNoDo();
          if (match("ARROW")) {
            kwArgs.push({ rocket: true, key: argE, value: parseExprNoDo() });
          } else {
            args.push({ expr: argE });
          }
        }
        if (!match("COMMA")) break;
        skipNewlinesOnly();
      }
      return { args: args, kwArgs: kwArgs, blockArg: blockArg };
    }

    var allowDoBlockDepth = 0;
    function parseExprNoDo() {
      allowDoBlockDepth++;
      try {
        return parseExpr();
      } finally {
        allowDoBlockDepth--;
      }
    }

    function parseBlock(isBrace) {
      var closeT = isBrace ? "RBRACE" : "END";
      pos++; // consume { or do
      var blockParams = [];
      var localNames = [];
      if (match("OP", "|")) {
        while (peek() && !(peek().type === "OP" && peek().value === "|")) {
          if (match("LPAREN")) {
            var sub = [];
            while (peek() && peek().type !== "RPAREN") {
              var sp = expect("IDENT");
              sub.push(sp.value);
              localNames.push(sp.value);
              if (!match("COMMA")) break;
            }
            expect("RPAREN");
            blockParams.push({ destructure: sub });
          } else {
            var pTok = expect("IDENT");
            localNames.push(pTok.value);
            blockParams.push({ name: pTok.value });
          }
          if (!match("COMMA")) break;
        }
        expect("OP", "Expected '|' to close block parameters");
      }
      pushLocalScope(localNames, false);
      var body = parseBody([closeT]);
      expect(closeT);
      popLocalScope();
      return { type: "block", params: blockParams, body: body };
    }

    function parsePostfix(allowCmd) {
      var node = parsePrimary();

      // Handle bare identifier call with command args or block
      if (node.type === "var" && !isLocalVar(node.name)) {
        var prevT = tokens[pos - 1];
        if (match("LPAREN")) {
          var ca = parseCallArgs("RPAREN");
          expect("RPAREN");
          var blk = maybeParseTrailingBlock();
          node = { type: "call", receiver: null, name: node.name, args: ca.args, kwArgs: ca.kwArgs, blockArg: ca.blockArg, block: blk };
        } else if (allowCmd && canStartCmdArg(prevT, peek())) {
          var cmd = parseCmdArgs();
          var cmdBlk = maybeParseTrailingBlock();
          node = { type: "call", receiver: null, name: node.name, args: cmd.args, kwArgs: cmd.kwArgs, blockArg: cmd.blockArg, block: cmdBlk };
        } else if (peek() && (peek().type === "LBRACE" || (peek().type === "DO" && allowDoBlockDepth === 0))) {
          var bOnly = parseBlock(peek().type === "LBRACE");
          node = { type: "call", receiver: null, name: node.name, args: [], kwArgs: [], blockArg: null, block: bOnly };
        }
      }

      while (true) {
        // Support multi-line method chaining: expr \n .method
        if (peek() && peek().type === "NEWLINE" && peek(1) && (peek(1).type === "DOT" || peek(1).type === "SAFE_DOT")) {
          pos++;
        }
        if (match("DOT") || match("SAFE_DOT")) {
          var safe = tokens[pos - 1].type === "SAFE_DOT";
          skipNewlinesOnly();
          // Lambda shorthand call: fn.(1, 2)
          if (match("LPAREN")) {
            var lArgs = parseCallArgs("RPAREN");
            expect("RPAREN");
            var lBlk = maybeParseTrailingBlock();
            node = { type: "call", receiver: node, name: "call", safe: safe, args: lArgs.args, kwArgs: lArgs.kwArgs, blockArg: lArgs.blockArg, block: lBlk };
            continue;
          }
          var mTok = tokens[pos++];
          var mName = mTok.value;
          var mPrev = mTok;
          if (match("LPAREN")) {
            var ma = parseCallArgs("RPAREN");
            expect("RPAREN");
            var mb = maybeParseTrailingBlock();
            node = { type: "call", receiver: node, name: mName, safe: safe, args: ma.args, kwArgs: ma.kwArgs, blockArg: ma.blockArg, block: mb };
          } else if (allowCmd && canStartCmdArg(mPrev, peek())) {
            var mCmd = parseCmdArgs();
            var mCmdBlk = maybeParseTrailingBlock();
            node = { type: "call", receiver: node, name: mName, safe: safe, args: mCmd.args, kwArgs: mCmd.kwArgs, blockArg: mCmd.blockArg, block: mCmdBlk };
          } else {
            var propBlk = maybeParseTrailingBlock();
            node = { type: "call", receiver: node, name: mName, safe: safe, args: [], kwArgs: [], blockArg: null, block: propBlk };
          }
          continue;
        }
        if (match("COLON2")) {
          var cTok = tokens[pos++];
          if (cTok.type === "CONST") {
            node = { type: "constAccess", receiver: node, name: cTok.value };
          } else {
            var cArgs = [];
            var cKw = [];
            var cBlkArg = null;
            if (match("LPAREN")) {
              var ca2 = parseCallArgs("RPAREN");
              cArgs = ca2.args; cKw = ca2.kwArgs; cBlkArg = ca2.blockArg;
              expect("RPAREN");
            }
            node = { type: "call", receiver: node, name: cTok.value, args: cArgs, kwArgs: cKw, blockArg: cBlkArg, block: maybeParseTrailingBlock() };
          }
          continue;
        }
        if (match("LBRACK")) {
          var idx1 = parseExpr();
          var idx2 = null;
          if (match("COMMA")) idx2 = parseExpr();
          expect("RBRACK");
          node = { type: "index", obj: node, index: idx1, lengthExpr: idx2 };
          continue;
        }
        break;
      }
      return node;
    }

    function maybeParseTrailingBlock() {
      if (peek() && peek().type === "LBRACE") {
        return parseBlock(true);
      }
      if (peek() && peek().type === "DO" && allowDoBlockDepth === 0) {
        return parseBlock(false);
      }
      return null;
    }

    function parsePrimary() {
      var t = peek();
      if (!t) throw makeRubyError("SyntaxError", "Unexpected end of input");

      if (t.type === "NUM") { pos++; return { type: "lit", value: t.value }; }
      if (t.type === "FLOAT") { pos++; return { type: "lit", value: mkFloat(t.value) }; }
      if (t.type === "STR") { pos++; return { type: "lit", value: t.value }; }
      if (t.type === "DSTR") {
        pos++;
        var astParts = t.parts.map(function (p) {
          if (p.kind === "lit") return { kind: "lit", value: p.value };
          var subP = parseTokens(p.tokens);
          return { kind: "expr", expr: subP.exprOnly() };
        });
        return { type: "dstr", parts: astParts };
      }
      if (t.type === "SYM") { pos++; return { type: "lit", value: mkSym(t.value) }; }
      if (t.type === "REGEX") { pos++; return { type: "lit", value: mkRegex(t.pattern, t.flags) }; }
      if (t.type === "TRUE") { pos++; return { type: "lit", value: true }; }
      if (t.type === "FALSE") { pos++; return { type: "lit", value: false }; }
      if (t.type === "NIL") { pos++; return { type: "lit", value: null }; }
      if (t.type === "SELF") { pos++; return { type: "self" }; }
      if (t.type === "IVAR") { pos++; return { type: "ivar", name: t.value }; }
      if (t.type === "CVAR") { pos++; return { type: "cvar", name: t.value }; }
      if (t.type === "CONST") { pos++; return { type: "const", name: t.value }; }
      if (t.type === "IDENT") { pos++; return { type: "var", name: t.value }; }
      if (t.type === "ARR_W") {
        pos++;
        return { type: "lit", value: t.isSym ? t.items.map(mkSym) : t.items.slice() };
      }

      if (t.type === "LPAREN") {
        pos++;
        skipNewlines();
        if (match("RPAREN")) return { type: "lit", value: null };
        var inner = parseExpr();
        skipNewlines();
        expect("RPAREN");
        return inner;
      }

      if (t.type === "LBRACK") {
        pos++;
        var arrItems = [];
        skipNewlinesOnly();
        while (peek() && peek().type !== "RBRACK") {
          if (match("OP", "*")) arrItems.push({ splat: true, expr: parseExpr() });
          else arrItems.push({ expr: parseExpr() });
          skipNewlinesOnly();
          if (!match("COMMA")) break;
          skipNewlinesOnly();
        }
        expect("RBRACK");
        return { type: "array", items: arrItems };
      }

      if (t.type === "LBRACE") {
        pos++;
        var hEntries = [];
        skipNewlinesOnly();
        while (peek() && peek().type !== "RBRACE") {
          if (peek().type === "LABEL") {
            var lbl = tokens[pos++];
            hEntries.push({ key: { type: "lit", value: mkSym(lbl.value) }, value: parseExpr() });
          } else {
            var kExpr = parseExpr();
            expect("ARROW", "Expected '=>' in hash literal");
            var vExpr = parseExpr();
            hEntries.push({ key: kExpr, value: vExpr });
          }
          skipNewlinesOnly();
          if (!match("COMMA")) break;
          skipNewlinesOnly();
        }
        expect("RBRACE");
        return { type: "hash", entries: hEntries };
      }

      if (t.type === "ARROW_LAMBDA") {
        pos++;
        var lParams = [];
        var lNames = [];
        if (match("LPAREN")) {
          var pr = parseParams("RPAREN");
          lParams = pr.params; lNames = pr.paramNames;
          expect("RPAREN");
        } else if (peek() && peek().type === "IDENT") {
          var pr2 = parseParams("LBRACE");
          lParams = pr2.params; lNames = pr2.paramNames;
        }
        var isB = !!match("LBRACE");
        if (!isB) expect("DO", "Expected '{' or 'do' for lambda body");
        pushLocalScope(lNames, false);
        var lBody = parseBody([isB ? "RBRACE" : "END"]);
        expect(isB ? "RBRACE" : "END");
        popLocalScope();
        return { type: "lambda", params: lParams, body: lBody };
      }

      if (t.type === "IF" || t.type === "UNLESS") {
        return parseIfExpr();
      }
      if (t.type === "CASE") {
        return parseCaseExpr();
      }
      if (t.type === "WHILE" || t.type === "UNTIL") {
        return parseWhileExpr();
      }
      if (t.type === "FOR") {
        return parseForExpr();
      }
      if (t.type === "BEGIN") {
        pos++;
        var bNodes = parseMethodOrBeginBody(["END"]);
        expect("END");
        return bNodes.length === 1 ? bNodes[0] : { type: "begin", tryBody: bNodes, rescues: [], elseBody: null, ensureBody: null };
      }
      if (t.type === "YIELD") {
        pos++;
        var yArgs = [];
        if (match("LPAREN")) {
          var ya = parseCallArgs("RPAREN");
          yArgs = ya.args;
          expect("RPAREN");
        } else if (canStartCmdArg(t, peek())) {
          var yc = parseCmdArgs();
          yArgs = yc.args;
        }
        return { type: "yield", args: yArgs };
      }
      if (t.type === "SUPER") {
        pos++;
        if (match("LPAREN")) {
          var sa = parseCallArgs("RPAREN");
          expect("RPAREN");
          return { type: "super", forwardArgs: false, args: sa.args, kwArgs: sa.kwArgs, block: maybeParseTrailingBlock() };
        }
        if (canStartCmdArg(t, peek())) {
          var sc = parseCmdArgs();
          return { type: "super", forwardArgs: false, args: sc.args, kwArgs: sc.kwArgs, block: maybeParseTrailingBlock() };
        }
        return { type: "super", forwardArgs: true, args: [], kwArgs: [], block: maybeParseTrailingBlock() };
      }

      throw makeRubyError("SyntaxError", "Unexpected token " + t.type + " (" + t.value + ") at line " + t.line);
    }

    function parseIfExpr() {
      var kw = tokens[pos++].type; // IF or UNLESS
      var cond = parseExpr();
      match("THEN");
      var thenBody = parseBody(["ELSIF", "ELSE", "END"]);
      if (kw === "UNLESS") {
        var uElse = match("ELSE") ? parseBody(["END"]) : null;
        expect("END");
        return { type: "unless", cond: cond, thenBody: thenBody, elseBody: uElse };
      }
      var elsifs = [];
      while (match("ELSIF")) {
        var eCond = parseExpr();
        match("THEN");
        elsifs.push({ cond: eCond, body: parseBody(["ELSIF", "ELSE", "END"]) });
      }
      var elseBody = match("ELSE") ? parseBody(["END"]) : null;
      expect("END");
      // Fold elsifs from right to left
      var curElse = elseBody;
      for (var i = elsifs.length - 1; i >= 0; i--) {
        curElse = [{ type: "exprStmt", expr: { type: "if", cond: elsifs[i].cond, thenBody: elsifs[i].body, elseBody: curElse } }];
      }
      return { type: "if", cond: cond, thenBody: thenBody, elseBody: curElse };
    }

    function parseCaseExpr() {
      expect("CASE");
      var subject = null;
      if (!atSep()) subject = parseExpr();
      skipNewlines();
      var branches = [];
      while (match("WHEN")) {
        var pats = [parseExpr()];
        while (match("COMMA")) pats.push(parseExpr());
        match("THEN");
        var wBody = parseBody(["WHEN", "ELSE", "END"]);
        branches.push({ patterns: pats, body: wBody });
      }
      var elseBody = match("ELSE") ? parseBody(["END"]) : null;
      expect("END");
      return { type: "case", subject: subject, branches: branches, elseBody: elseBody };
    }

    function parseWhileExpr() {
      var kind = tokens[pos++].type; // WHILE or UNTIL
      var cond = parseExprNoDo();
      match("DO");
      var body = parseBody(["END"]);
      expect("END");
      return { type: "while", until: kind === "UNTIL", cond: cond, body: body };
    }

    function parseForExpr() {
      expect("FOR");
      var targets = [];
      do {
        var v = expect("IDENT");
        addLocal(v.value);
        targets.push(v.value);
      } while (match("COMMA"));
      expect("IN");
      var iter = parseExprNoDo();
      match("DO");
      var body = parseBody(["END"]);
      expect("END");
      return { type: "for", targets: targets, iter: iter, body: body };
    }

    return {
      topLevel: function () {
        var stmts = [];
        skipNewlines();
        while (pos < tokens.length) {
          stmts.push(parseStmt());
          while (pos < tokens.length && (tokens[pos].type === "NEWLINE" || tokens[pos].type === "SEMI")) pos++;
        }
        return stmts;
      },
      exprOnly: function () {
        skipNewlines();
        if (pos >= tokens.length) return { type: "lit", value: null };
        return parseExpr();
      }
    };
  }

  // ---- Runtime Scopes & Execution ----
  var globalScope = {
    vars: {},
    constants: {},
    parent: null,
    selfObj: { __rbMain: true, toString: function () { return "main"; } },
    currentClass: ObjectClass,
    visibility: "public"
  };
  Object.keys(BUILTIN_CLASSES).forEach(function (k) {
    globalScope.constants[k] = BUILTIN_CLASSES[k];
  });

  var mainMethods = {};
  var loadedFiles = {};
  var currentFileName = "main.rb";
  var activeException = null;

  function newScope(parent, selfObj, currentClass) {
    return {
      vars: {},
      constants: {},
      parent: parent || null,
      selfObj: selfObj !== undefined ? selfObj : (parent ? parent.selfObj : globalScope.selfObj),
      currentClass: currentClass || (parent ? parent.currentClass : ObjectClass),
      visibility: "public"
    };
  }

  function lookupVar(scope, name) {
    var s = scope;
    while (s) {
      if (Object.prototype.hasOwnProperty.call(s.vars, name)) return { found: true, val: s.vars[name], scope: s };
      if (s.isMethodScope) break; // Ruby def creates a hard local variable boundary
      s = s.parent;
    }
    return { found: false, val: undefined, scope: scope };
  }

  function setVar(scope, name, val) {
    var s = scope;
    while (s) {
      if (Object.prototype.hasOwnProperty.call(s.vars, name)) { s.vars[name] = val; return val; }
      if (s.isMethodScope) break;
      s = s.parent;
    }
    scope.vars[name] = val;
    return val;
  }

  function lookupConst(scope, name) {
    var s = scope;
    while (s) {
      if (s.currentClass && s.currentClass !== ObjectClass && s.currentClass.constants && Object.prototype.hasOwnProperty.call(s.currentClass.constants, name)) {
        return s.currentClass.constants[name];
      }
      if (s.constants && Object.prototype.hasOwnProperty.call(s.constants, name)) return s.constants[name];
      s = s.parent;
    }
    var cls = scope.currentClass;
    while (cls) {
      if (cls.constants && Object.prototype.hasOwnProperty.call(cls.constants, name)) return cls.constants[name];
      if (cls.mixins) {
        for (var i = cls.mixins.length - 1; i >= 0; i--) {
          if (Object.prototype.hasOwnProperty.call(cls.mixins[i].constants, name)) return cls.mixins[i].constants[name];
        }
      }
      cls = cls.superclass;
    }
    if (Object.prototype.hasOwnProperty.call(globalScope.constants, name)) return globalScope.constants[name];
    throw makeRubyError(NameErrorClass, "uninitialized constant " + name);
  }

  function setConst(scope, name, val) {
    if (scope.currentClass && scope.currentClass !== ObjectClass) {
      scope.currentClass.constants[name] = val;
    } else {
      globalScope.constants[name] = val;
    }
    return val;
  }

  function getIvarTarget(scope) {
    var self = scope.selfObj;
    if (self && (self.__rbInstance || self.__rbClass)) return self;
    return globalScope.selfObj;
  }

  function getCvarOwner(scope) {
    return scope.currentClass || ObjectClass;
  }

  function lookupCvar(cls, name) {
    var cur = cls;
    while (cur) {
      if (cur.cvars && Object.prototype.hasOwnProperty.call(cur.cvars, name)) return cur.cvars[name];
      cur = cur.superclass;
    }
    return null;
  }

  function setCvar(cls, name, val) {
    var cur = cls;
    while (cur) {
      if (cur.cvars && Object.prototype.hasOwnProperty.call(cur.cvars, name)) {
        cur.cvars[name] = val;
        return val;
      }
      cur = cur.superclass;
    }
    cls.cvars[name] = val;
    return val;
  }

  // ---- Method Lookup & Invocation ----
  function findMethodInClass(cls, name) {
    var cur = cls;
    while (cur) {
      if (cur.methods && Object.prototype.hasOwnProperty.call(cur.methods, name)) {
        return { fn: cur.methods[name], owner: cur, isPrivate: !!cur.privateMethods[name] };
      }
      if (cur.mixins) {
        for (var i = cur.mixins.length - 1; i >= 0; i--) {
          var foundM = findMethodInClass(cur.mixins[i], name);
          if (foundM) return foundM;
        }
      }
      cur = cur.superclass;
    }
    return null;
  }

  function hasMethodOnClass(cls, name) {
    return !!findMethodInClass(cls, name);
  }

  function findClassMethod(cls, name) {
    var cur = cls;
    while (cur) {
      if (cur.classMethods && Object.prototype.hasOwnProperty.call(cur.classMethods, name)) {
        return { fn: cur.classMethods[name], owner: cur };
      }
      cur = cur.superclass;
    }
    return null;
  }

  function makeCallableProc(params, body, closureScope, isLambda) {
    return {
      __rbProc: true,
      params: params,
      body: body,
      closure: closureScope,
      isLambda: !!isLambda
    };
  }

  function invokeProc(proc, args, kwArgs) {
    if (!proc) throw makeRubyError(ArgumentErrorClass, "no block given (yield)");
    if (proc.symProc) {
      if (!args.length) throw makeRubyError(ArgumentErrorClass, "no receiver given for symbol-to-proc");
      return callMethod(args[0], proc.symProc, args.slice(1), {}, null);
    }
    if (typeof proc === "function") return proc.apply(null, args);

    var pScope = newScope(proc.closure);
    var vals = args.slice();
    // Unpack single array argument if block expects multiple positional params (Ruby block destructuring)
    if (!proc.isLambda && proc.params.length > 1 && vals.length === 1 && Array.isArray(vals[0])) {
      vals = vals[0].slice();
    }
    for (var i = 0; i < proc.params.length; i++) {
      var param = proc.params[i];
      if (param.destructure) {
        var subArr = Array.isArray(vals[i]) ? vals[i] : [vals[i]];
        for (var d = 0; d < param.destructure.length; d++) {
          pScope.vars[param.destructure[d]] = d < subArr.length ? subArr[d] : null;
        }
      } else if (param.kind === "rest") {
        pScope.vars[param.name] = vals.slice(i);
        break;
      } else if (param.kind === "kw") {
        if (kwArgs && Object.prototype.hasOwnProperty.call(kwArgs, param.name)) {
          pScope.vars[param.name] = kwArgs[param.name];
        } else if (param.hasDefault) {
          pScope.vars[param.name] = evalExpr(param.defaultExpr, pScope);
        } else {
          pScope.vars[param.name] = null;
        }
      } else {
        if (i < vals.length) {
          pScope.vars[param.name] = vals[i];
        } else if (param.defaultExpr) {
          pScope.vars[param.name] = evalExpr(param.defaultExpr, pScope);
        } else {
          pScope.vars[param.name] = null;
        }
      }
    }
    try {
      return evalBlockBody(proc.body, pScope);
    } catch (sig) {
      if (sig && sig.__signal === "next") return sig.value !== undefined ? sig.value : null;
      if (sig && sig.__signal === "return" && proc.isLambda) return sig.value !== undefined ? sig.value : null;
      throw sig;
    }
  }

  function invokeRubyDef(defInfo, receiver, args, kwArgs, block) {
    var mScope = newScope(defInfo.closure, receiver, defInfo.ownerClass || (receiver && receiver.__rbInstance ? receiver.__class : (receiver && receiver.__rbClass ? receiver : ObjectClass)));
    mScope.isMethodScope = true;
    mScope.activeBlock = block || null;
    mScope.methodName = defInfo.name;
    mScope.ownerClass = defInfo.ownerClass;
    mScope.callArgs = args;
    mScope.callKwArgs = kwArgs;

    var hasKwParams = defInfo.params.some(function (p) { return p.kind === "kw" || p.kind === "kwrest"; });
    var effArgs = args.slice();
    if (hasKwParams && (!kwArgs || Object.keys(kwArgs).length === 0) && effArgs.length && effArgs[effArgs.length - 1] && effArgs[effArgs.length - 1].__rbHash) {
      var posCount = defInfo.params.filter(function (p) { return p.kind === "pos"; }).length;
      if (effArgs.length > posCount) {
        var kwHash = effArgs.pop();
        kwArgs = {};
        kwHash.entries.forEach(function (kv) {
          var k = kv[0] && kv[0].__rbSym ? kv[0].name : String(kv[0]);
          kwArgs[k] = kv[1];
        });
      }
    }
    if (!hasKwParams && kwArgs && Object.keys(kwArgs).length > 0) {
      effArgs.push(mkHash(Object.keys(kwArgs).map(function (k) { return [mkSym(k), kwArgs[k]]; })));
    }

    var posIndex = 0;
    var usedKw = {};
    for (var i = 0; i < defInfo.params.length; i++) {
      var p = defInfo.params[i];
      if (p.kind === "pos") {
        if (posIndex < effArgs.length) {
          mScope.vars[p.name] = effArgs[posIndex++];
        } else if (p.defaultExpr) {
          mScope.vars[p.name] = evalExpr(p.defaultExpr, mScope);
        } else {
          throw makeRubyError(ArgumentErrorClass, "wrong number of arguments for '" + defInfo.name + "'");
        }
      } else if (p.kind === "rest") {
        mScope.vars[p.name] = effArgs.slice(posIndex);
        posIndex = effArgs.length;
      } else if (p.kind === "kw") {
        if (kwArgs && Object.prototype.hasOwnProperty.call(kwArgs, p.name)) {
          mScope.vars[p.name] = kwArgs[p.name];
          usedKw[p.name] = true;
        } else if (p.hasDefault) {
          mScope.vars[p.name] = evalExpr(p.defaultExpr, mScope);
        } else {
          throw makeRubyError(ArgumentErrorClass, "missing keyword: :" + p.name);
        }
      } else if (p.kind === "kwrest") {
        var extra = [];
        if (kwArgs) {
          Object.keys(kwArgs).forEach(function (k) {
            if (!usedKw[k]) extra.push([mkSym(k), kwArgs[k]]);
          });
        }
        mScope.vars[p.name] = mkHash(extra);
      } else if (p.kind === "block") {
        mScope.vars[p.name] = block || null;
      }
    }
    try {
      return evalBlockBody(defInfo.body, mScope);
    } catch (sig) {
      if (sig && sig.__signal === "return") return sig.value !== undefined ? sig.value : null;
      throw sig;
    }
  }

  function callInstanceMethod(inst, name, args, block, kwArgs, allowPrivate) {
    var found = findMethodInClass(inst.__class, name);
    if (found) {
      if (found.isPrivate && !allowPrivate) {
        throw makeRubyError(NoMethodErrorClass, "private method '" + name + "' called for " + inspectVal(inst));
      }
      if (typeof found.fn === "function") return found.fn(inst, args, block, kwArgs);
      return invokeRubyDef(found.fn, inst, args, kwArgs || {}, block);
    }
    return callBuiltinMethod(inst, name, args, kwArgs || {}, block);
  }

  function resolveBlock(blockNode, blockArgExpr, scope) {
    if (blockNode) return makeCallableProc(blockNode.params, blockNode.body, scope, false);
    if (blockArgExpr) {
      var bv = evalExpr(blockArgExpr, scope);
      if (isSym(bv)) return { __rbProc: true, symProc: bv.name };
      if (bv && bv.__rbProc) return bv;
      if (bv === null) return null;
      throw makeRubyError(TypeErrorClass, "wrong argument type (expected Proc or Symbol)");
    }
    return null;
  }

  function buildCallArgs(callNode, scope) {
    var pos = [];
    var kw = {};
    for (var i = 0; i < callNode.args.length; i++) {
      var a = callNode.args[i];
      if (a.splat) {
        var sv = evalExpr(a.expr, scope);
        if (Array.isArray(sv)) pos = pos.concat(sv);
        else if (sv && sv.__rbRange) pos = pos.concat(expandRange(sv));
        else pos.push(sv);
      } else if (a.rocket) {
        // pass as hash entry if last arg is hash
        var hObj = mkHash([[evalExpr(a.key, scope), evalExpr(a.value, scope)]]);
        pos.push(hObj);
      } else {
        pos.push(evalExpr(a.expr, scope));
      }
    }
    var extraHashEntries = [];
    for (var j = 0; j < callNode.kwArgs.length; j++) {
      var ka = callNode.kwArgs[j];
      if (ka.rocket) {
        extraHashEntries.push([evalExpr(ka.key, scope), evalExpr(ka.value, scope)]);
      } else {
        kw[ka.key] = evalExpr(ka.value, scope);
      }
    }
    if (extraHashEntries.length) pos.push(mkHash(extraHashEntries));
    return { pos: pos, kw: kw };
  }

  // ---- Built-in Methods on Values ----
  function callEnumerableMethod(items, name, args, block) {
    if (name === "each") {
      for (var i = 0; i < items.length; i++) {
        tick();
        try { invokeProc(block, [items[i]]); }
        catch (sig) { if (sig && sig.__signal === "break") return sig.value !== undefined ? sig.value : null; throw sig; }
      }
      return items;
    }
    if (name === "reverse_each") {
      for (var ri = items.length - 1; ri >= 0; ri--) {
        tick();
        try { invokeProc(block, [items[ri]]); }
        catch (sig) { if (sig && sig.__signal === "break") return sig.value !== undefined ? sig.value : null; throw sig; }
      }
      return items;
    }
    if (name === "each_with_index") {
      for (var i2 = 0; i2 < items.length; i2++) {
        tick();
        try { invokeProc(block, [items[i2], i2]); }
        catch (sig) { if (sig && sig.__signal === "break") return sig.value !== undefined ? sig.value : null; throw sig; }
      }
      return items;
    }
    if (name === "each_with_object") {
      var obj = args[0];
      for (var i3 = 0; i3 < items.length; i3++) {
        tick();
        invokeProc(block, [items[i3], obj]);
      }
      return obj;
    }
    if (name === "map" || name === "collect") {
      return items.map(function (x) { tick(); return invokeProc(block, [x]); });
    }
    if (name === "flat_map" || name === "collect_concat") {
      var fm = [];
      items.forEach(function (x) {
        tick();
        var r = invokeProc(block, [x]);
        if (Array.isArray(r)) fm = fm.concat(r);
        else fm.push(r);
      });
      return fm;
    }
    if (name === "filter_map") {
      var flm = [];
      items.forEach(function (x) {
        tick();
        var r = invokeProc(block, [x]);
        if (isTruthy(r)) flm.push(r);
      });
      return flm;
    }
    if (name === "select" || name === "filter" || name === "find_all") {
      return items.filter(function (x) { tick(); return isTruthy(invokeProc(block, [x])); });
    }
    if (name === "reject") {
      return items.filter(function (x) { tick(); return !isTruthy(invokeProc(block, [x])); });
    }
    if (name === "find" || name === "detect") {
      for (var f = 0; f < items.length; f++) {
        tick();
        if (isTruthy(invokeProc(block, [items[f]]))) return items[f];
      }
      return args[0] && args[0].__rbProc ? invokeProc(args[0], []) : null;
    }
    if (name === "reduce" || name === "inject") {
      var hasInit = false;
      var acc = null;
      var symOp = null;
      if (args.length === 1 && isSym(args[0]) && !block) {
        symOp = args[0].name;
      } else if (args.length === 2 && isSym(args[1]) && !block) {
        hasInit = true; acc = args[0]; symOp = args[1].name;
      } else if (args.length >= 1) {
        hasInit = true; acc = args[0];
      }
      var startIdx = 0;
      if (!hasInit) {
        if (!items.length) return null;
        acc = items[0];
        startIdx = 1;
      }
      for (var rIdx = startIdx; rIdx < items.length; rIdx++) {
        tick();
        if (symOp) acc = applyBinaryOp(symOp, acc, items[rIdx]);
        else acc = invokeProc(block, [acc, items[rIdx]]);
      }
      return acc;
    }
    if (name === "any?") {
      for (var a = 0; a < items.length; a++) {
        tick();
        if (block) { if (isTruthy(invokeProc(block, [items[a]]))) return true; }
        else if (args.length) { if (rubyCaseMatch(args[0], items[a])) return true; }
        else if (isTruthy(items[a])) return true;
      }
      return false;
    }
    if (name === "all?") {
      for (var al = 0; al < items.length; al++) {
        tick();
        if (block) { if (!isTruthy(invokeProc(block, [items[al]]))) return false; }
        else if (args.length) { if (!rubyCaseMatch(args[0], items[al])) return false; }
        else if (!isTruthy(items[al])) return false;
      }
      return true;
    }
    if (name === "none?") {
      for (var nn = 0; nn < items.length; nn++) {
        tick();
        if (block) { if (isTruthy(invokeProc(block, [items[nn]]))) return false; }
        else if (args.length) { if (rubyCaseMatch(args[0], items[nn])) return false; }
        else if (isTruthy(items[nn])) return false;
      }
      return true;
    }
    if (name === "one?") {
      var matches = 0;
      for (var o = 0; o < items.length; o++) {
        tick();
        var ok = block ? isTruthy(invokeProc(block, [items[o]])) : (args.length ? rubyCaseMatch(args[0], items[o]) : isTruthy(items[o]));
        if (ok) matches++;
        if (matches > 1) return false;
      }
      return matches === 1;
    }
    if (name === "count") {
      if (!block && !args.length) return items.length;
      var cnt = 0;
      for (var c = 0; c < items.length; c++) {
        tick();
        if (block ? isTruthy(invokeProc(block, [items[c]])) : deepEqual(items[c], args[0])) cnt++;
      }
      return cnt;
    }
    if (name === "group_by") {
      var groups = mkHash([]);
      for (var g = 0; g < items.length; g++) {
        tick();
        var gk = invokeProc(block, [items[g]]);
        var gIdx = hashFindIndex(groups.entries, gk);
        if (gIdx >= 0) groups.entries[gIdx][1].push(items[g]);
        else groups.entries.push([gk, [items[g]]]);
      }
      return groups;
    }
    if (name === "partition") {
      var tArr = [], fArr = [];
      for (var p = 0; p < items.length; p++) {
        tick();
        if (isTruthy(invokeProc(block, [items[p]]))) tArr.push(items[p]);
        else fArr.push(items[p]);
      }
      return [tArr, fArr];
    }
    if (name === "sum") {
      var sAcc = args.length ? args[0] : 0;
      for (var s = 0; s < items.length; s++) {
        tick();
        var sv = block ? invokeProc(block, [items[s]]) : items[s];
        sAcc = applyBinaryOp("+", sAcc, sv);
      }
      return sAcc;
    }
    if (name === "min" || name === "max") {
      if (!items.length) return null;
      var best = items[0];
      for (var m = 1; m < items.length; m++) {
        var cmp = block ? numVal(invokeProc(block, [items[m], best])) : compareVals(items[m], best);
        if ((name === "min" && cmp < 0) || (name === "max" && cmp > 0)) best = items[m];
      }
      return best;
    }
    if (name === "min_by" || name === "max_by") {
      if (!items.length) return null;
      var bestItem = items[0];
      var bestKey = invokeProc(block, [bestItem]);
      for (var mb = 1; mb < items.length; mb++) {
        var curKey = invokeProc(block, [items[mb]]);
        var c2 = compareVals(curKey, bestKey);
        if ((name === "min_by" && c2 < 0) || (name === "max_by" && c2 > 0)) {
          bestItem = items[mb]; bestKey = curKey;
        }
      }
      return bestItem;
    }
    if (name === "sort") {
      var copyS = items.slice();
      copyS.sort(function (a, b) {
        return block ? numVal(invokeProc(block, [a, b])) : compareVals(a, b);
      });
      return copyS;
    }
    if (name === "sort_by") {
      var mapped = items.map(function (el, idx) {
        return { el: el, key: invokeProc(block, [el]), idx: idx };
      });
      mapped.sort(function (a, b) {
        var c3 = compareVals(a.key, b.key);
        return c3 !== 0 ? c3 : a.idx - b.idx;
      });
      return mapped.map(function (m) { return m.el; });
    }
    if (name === "take") return items.slice(0, Math.max(0, numVal(args[0])));
    if (name === "drop") return items.slice(Math.max(0, numVal(args[0])));
    if (name === "take_while") {
      var tw = [];
      for (var t = 0; t < items.length; t++) {
        if (!isTruthy(invokeProc(block, [items[t]]))) break;
        tw.push(items[t]);
      }
      return tw;
    }
    if (name === "drop_while") {
      var dwIdx = 0;
      while (dwIdx < items.length && isTruthy(invokeProc(block, [items[dwIdx]]))) dwIdx++;
      return items.slice(dwIdx);
    }
    if (name === "to_a") return items.slice();
    if (name === "to_h") {
      var entries = [];
      for (var h = 0; h < items.length; h++) {
        var pair = block ? invokeProc(block, [items[h]]) : items[h];
        if (!Array.isArray(pair) || pair.length < 2) throw makeRubyError(TypeErrorClass, "wrong element type for to_h");
        entries.push([pair[0], pair[1]]);
      }
      return mkHash(entries);
    }
    if (name === "tally") {
      var tal = mkHash([]);
      for (var tl = 0; tl < items.length; tl++) {
        var tk = items[tl];
        var ti = hashFindIndex(tal.entries, tk);
        if (ti >= 0) tal.entries[ti][1] += 1;
        else tal.entries.push([tk, 1]);
      }
      return tal;
    }
    if (name === "each_slice") {
      var sz = Math.max(1, Math.floor(numVal(args[0])));
      var slices = [];
      for (var sl = 0; sl < items.length; sl += sz) slices.push(items.slice(sl, sl + sz));
      if (block) { slices.forEach(function (s2) { invokeProc(block, [s2]); }); return null; }
      return slices;
    }
    return undefined;
  }

  function compareVals(a, b) {
    if (isNum(a) && isNum(b)) {
      var na = numVal(a), nb = numVal(b);
      return na < nb ? -1 : na > nb ? 1 : 0;
    }
    if (typeof a === "string" && typeof b === "string") {
      return a < b ? -1 : a > b ? 1 : 0;
    }
    if (isSym(a) && isSym(b)) {
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    }
    var sa = toS(a), sb = toS(b);
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  }

  function callBuiltinMethod(recv, name, args, kwArgs, block) {
    // Universal Object methods
    if (name === "nil?") return recv === null || recv === undefined;
    if (name === "to_s") return toS(recv);
    if (name === "inspect") return inspectVal(recv);
    if (name === "class") return getClassOf(recv);
    if (name === "is_a?" || name === "kind_of?") {
      return isSubclassOf(getClassOf(recv), args[0]);
    }
    if (name === "instance_of?") return getClassOf(recv) === args[0];
    if (name === "itself") return recv;
    if (name === "then" || name === "yield_self") return invokeProc(block, [recv]);
    if (name === "tap") { invokeProc(block, [recv]); return recv; }
    if (name === "dup" || name === "clone") {
      if (Array.isArray(recv)) return recv.slice();
      if (recv && recv.__rbHash) return mkHash(recv.entries.slice(), recv.defaultVal);
      return recv;
    }
    if (name === "freeze" || name === "frozen?") return name === "frozen?" ? false : recv;
    if (name === "==") return deepEqual(recv, args[0]);
    if (name === "!=") return !deepEqual(recv, args[0]);
    if (name === "===") return rubyCaseMatch(recv, args[0]);
    if (name === "<=>") return compareVals(recv, args[0]);
    if (name === "respond_to?") {
      var mN = isSym(args[0]) ? args[0].name : String(args[0]);
      if (recv && recv.__rbInstance) return hasMethodOnClass(recv.__class, mN);
      return true;
    }

    // NilClass
    if (recv === null || recv === undefined) {
      if (name === "to_i") return 0;
      if (name === "to_f") return mkFloat(0);
      if (name === "to_a") return [];
      if (name === "to_h") return mkHash([]);
      if (name === "empty?") return true;
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for nil:NilClass");
    }

    // Numbers
    if (isNum(recv)) {
      var nv = numVal(recv);
      if (name === "times") {
        var count = Math.floor(nv);
        if (!block) {
          var arrT = [];
          for (var ti = 0; ti < count; ti++) arrT.push(ti);
          return arrT;
        }
        for (var i = 0; i < count; i++) {
          tick();
          try { invokeProc(block, [i]); }
          catch (sig) { if (sig && sig.__signal === "break") return sig.value !== undefined ? sig.value : null; throw sig; }
        }
        return recv;
      }
      if (name === "upto") {
        var uEnd = Math.floor(numVal(args[0]));
        var uArr = [];
        for (var u = Math.floor(nv); u <= uEnd; u++) {
          tick();
          if (block) invokeProc(block, [u]);
          else uArr.push(u);
        }
        return block ? recv : uArr;
      }
      if (name === "downto") {
        var dEnd = Math.floor(numVal(args[0]));
        var dArr = [];
        for (var d = Math.floor(nv); d >= dEnd; d--) {
          tick();
          if (block) invokeProc(block, [d]);
          else dArr.push(d);
        }
        return block ? recv : dArr;
      }
      if (name === "even?") return Math.floor(nv) % 2 === 0;
      if (name === "odd?") return Math.abs(Math.floor(nv)) % 2 === 1;
      if (name === "zero?") return nv === 0;
      if (name === "positive?") return nv > 0;
      if (name === "negative?") return nv < 0;
      if (name === "abs") return isFloatObj(recv) ? mkFloat(Math.abs(nv)) : Math.abs(nv);
      if (name === "floor") return Math.floor(nv);
      if (name === "ceil") return Math.ceil(nv);
      if (name === "round") {
        var digits = args.length ? Math.floor(numVal(args[0])) : 0;
        if (digits === 0) return Math.round(nv);
        var factor = Math.pow(10, digits);
        return mkFloat(Math.round(nv * factor) / factor);
      }
      if (name === "clamp") {
        var mn = numVal(args[0]), mx = numVal(args[1]);
        var cl = Math.min(Math.max(nv, mn), mx);
        return isFloatObj(recv) || isFloatObj(args[0]) || isFloatObj(args[1]) ? mkFloat(cl) : cl;
      }
      if (name === "between?") return nv >= numVal(args[0]) && nv <= numVal(args[1]);
      if (name === "to_i") return nv < 0 ? Math.ceil(nv) : Math.floor(nv);
      if (name === "to_f") return mkFloat(nv);
      if (name === "fdiv") return mkFloat(nv / numVal(args[0]));
      if (name === "chr") return String.fromCharCode(Math.floor(nv));
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for " + toS(recv));
    }

    // Symbols
    if (isSym(recv)) {
      if (name === "to_sym" || name === "intern") return recv;
      if (name === "id2name") return recv.name;
      if (name === "length" || name === "size") return recv.name.length;
      if (name === "empty?") return recv.name.length === 0;
      if (name === "upcase") return mkSym(recv.name.toUpperCase());
      if (name === "downcase") return mkSym(recv.name.toLowerCase());
      if (name === "capitalize") return mkSym(recv.name ? recv.name.charAt(0).toUpperCase() + recv.name.slice(1).toLowerCase() : "");
      if (name === "to_proc") return { __rbProc: true, symProc: recv.name };
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for :" + recv.name);
    }

    // Strings
    if (typeof recv === "string") {
      if (name === "length" || name === "size" || name === "bytesize") return recv.length;
      if (name === "empty?") return recv.length === 0;
      if (name === "strip") return recv.trim();
      if (name === "lstrip") return recv.replace(/^\s+/, "");
      if (name === "rstrip") return recv.replace(/\s+$/, "");
      if (name === "chomp") {
        if (args.length && args[0] !== null) {
          var sep = String(args[0]);
          return recv.slice(-sep.length) === sep ? recv.slice(0, -sep.length) : recv;
        }
        return recv.replace(/\r?\n$/, "");
      }
      if (name === "chop") return recv.slice(0, -1);
      if (name === "upcase") return recv.toUpperCase();
      if (name === "downcase") return recv.toLowerCase();
      if (name === "capitalize") return recv ? recv.charAt(0).toUpperCase() + recv.slice(1).toLowerCase() : "";
      if (name === "swapcase") {
        return recv.replace(/[a-zA-Z]/g, function (c) { return c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); });
      }
      if (name === "reverse") return recv.split("").reverse().join("");
      if (name === "chars") return recv.split("");
      if (name === "lines") return recv.match(/[^\n]*\n|[^\n]+/g) || [];
      if (name === "each_char") {
        var chs = recv.split("");
        for (var ci = 0; ci < chs.length; ci++) invokeProc(block, [chs[ci]]);
        return recv;
      }
      if (name === "split") {
        if (!args.length || args[0] === null) {
          var trimmed = recv.trim();
          return trimmed === "" ? [] : trimmed.split(/\s+/);
        }
        var sp = args[0].__rbRegex ? args[0].re : String(args[0]);
        if (args.length >= 2) return recv.split(sp, Math.floor(numVal(args[1])));
        return recv.split(sp);
      }
      if (name === "include?") return recv.indexOf(String(args[0])) !== -1;
      if (name === "start_with?") {
        return args.some(function (p) { return recv.indexOf(String(p)) === 0; });
      }
      if (name === "end_with?") {
        return args.some(function (p) {
          var s = String(p);
          return s === "" || recv.slice(-s.length) === s;
        });
      }
      if (name === "gsub" || name === "sub") {
        var pat = args[0];
        var isG = name === "gsub";
        var re = pat.__rbRegex
          ? new RegExp(pat.pattern, (pat.flags || "").replace(/g/g, "") + (isG ? "g" : ""))
          : new RegExp(String(pat).replace(/[.*+?^$|()[\]\\{}]/g, "\\$&"), isG ? "g" : "");
        if (block) {
          return recv.replace(re, function (m) { return toS(invokeProc(block, [m])); });
        }
        var repArg = args[1];
        if (repArg && repArg.__rbHash) {
          return recv.replace(re, function (m) {
            var hi = hashFindIndex(repArg.entries, m);
            return hi >= 0 ? toS(repArg.entries[hi][1]) : "";
          });
        }
        return recv.replace(re, String(repArg));
      }
      if (name === "delete") {
        var delChars = String(args[0]);
        return recv.split("").filter(function (c) { return delChars.indexOf(c) === -1; }).join("");
      }
      if (name === "count") {
        var targetC = String(args[0]);
        var cntS = 0;
        for (var cs = 0; cs < recv.length; cs++) if (targetC.indexOf(recv.charAt(cs)) !== -1) cntS++;
        return cntS;
      }
      if (name === "index") {
        var idxS = recv.indexOf(String(args[0]), args[1] ? Math.floor(numVal(args[1])) : 0);
        return idxS === -1 ? null : idxS;
      }
      if (name === "rindex") {
        var rIdxS = recv.lastIndexOf(String(args[0]));
        return rIdxS === -1 ? null : rIdxS;
      }
      if (name === "slice" || name === "[]") {
        return stringSlice(recv, args[0], args[1]);
      }
      if (name === "ljust") {
        var lw = Math.floor(numVal(args[0])), lp = args[1] !== undefined ? String(args[1]) : " ";
        var resL = recv;
        while (resL.length < lw) resL += lp;
        return resL.slice(0, Math.max(recv.length, lw));
      }
      if (name === "rjust") {
        var rw = Math.floor(numVal(args[0])), rp = args[1] !== undefined ? String(args[1]) : " ";
        var padR = "";
        while (padR.length + recv.length < rw) padR += rp;
        return (padR.slice(0, Math.max(0, rw - recv.length))) + recv;
      }
      if (name === "match") {
        var mre = args[0].__rbRegex ? args[0].re : new RegExp(String(args[0]));
        var mm = mre.exec(recv);
        return mm ? mkMatchData(mm) : null;
      }
      if (name === "match?") {
        var mre2 = args[0].__rbRegex ? args[0].re : new RegExp(String(args[0]));
        return mre2.test(recv);
      }
      if (name === "scan") {
        var sre = args[0].__rbRegex ? new RegExp(args[0].pattern, (args[0].flags || "").replace(/g/g, "") + "g") : new RegExp(String(args[0]), "g");
        return recv.match(sre) || [];
      }
      if (name === "to_i") {
        var base = args.length ? Math.floor(numVal(args[0])) : 10;
        var parsedI = parseInt(recv.trim(), base);
        return isNaN(parsedI) ? 0 : parsedI;
      }
      if (name === "to_f") {
        var parsedF = parseFloat(recv.trim());
        return mkFloat(isNaN(parsedF) ? 0 : parsedF);
      }
      if (name === "to_sym" || name === "intern") return mkSym(recv);
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for String");
    }

    // Ranges
    if (recv && recv.__rbRange) {
      if (name === "include?" || name === "member?" || name === "cover?") return rangeIncludes(recv, args[0]);
      if (name === "first") return recv.start;
      if (name === "last") return recv.end;
      if (name === "begin") return recv.start;
      if (name === "end") return recv.end;
      if (name === "exclude_end?") return recv.exclusive;
      var expanded = expandRange(recv);
      if (name === "size" || name === "length") return expanded.length;
      if (name === "empty?") return expanded.length === 0;
      var eRes = callEnumerableMethod(expanded, name, args, block);
      if (eRes !== undefined) return name === "each" ? recv : eRes;
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for Range");
    }

    // Arrays
    if (Array.isArray(recv)) {
      if (name === "length" || name === "size") return recv.length;
      if (name === "empty?") return recv.length === 0;
      if (name === "first") {
        if (!args.length) return recv.length ? recv[0] : null;
        return recv.slice(0, Math.max(0, Math.floor(numVal(args[0]))));
      }
      if (name === "last") {
        if (!args.length) return recv.length ? recv[recv.length - 1] : null;
        var ln = Math.max(0, Math.floor(numVal(args[0])));
        return ln === 0 ? [] : recv.slice(-ln);
      }
      if (name === "push" || name === "append") {
        for (var pi = 0; pi < args.length; pi++) recv.push(args[pi]);
        return recv;
      }
      if (name === "pop") {
        if (!args.length) return recv.length ? recv.pop() : null;
        var pn = Math.max(0, Math.floor(numVal(args[0])));
        return recv.splice(Math.max(0, recv.length - pn), pn);
      }
      if (name === "shift") {
        if (!args.length) return recv.length ? recv.shift() : null;
        return recv.splice(0, Math.max(0, Math.floor(numVal(args[0]))));
      }
      if (name === "unshift" || name === "prepend") {
        Array.prototype.unshift.apply(recv, args);
        return recv;
      }
      if (name === "insert") {
        var insI = Math.floor(numVal(args[0]));
        if (insI < 0) insI = recv.length + insI + 1;
        Array.prototype.splice.apply(recv, [insI, 0].concat(args.slice(1)));
        return recv;
      }
      if (name === "delete") {
        var deleted = null;
        for (var di = recv.length - 1; di >= 0; di--) {
          if (deepEqual(recv[di], args[0])) { deleted = recv[di]; recv.splice(di, 1); }
        }
        return deleted !== null ? deleted : (block ? invokeProc(block, []) : null);
      }
      if (name === "delete_at") {
        var daI = Math.floor(numVal(args[0]));
        if (daI < 0) daI += recv.length;
        if (daI < 0 || daI >= recv.length) return null;
        return recv.splice(daI, 1)[0];
      }
      if (name === "clear") { recv.length = 0; return recv; }
      if (name === "concat") {
        for (var ci2 = 0; ci2 < args.length; ci2++) {
          if (Array.isArray(args[ci2])) Array.prototype.push.apply(recv, args[ci2]);
        }
        return recv;
      }
      if (name === "include?") return recv.some(function (x) { return deepEqual(x, args[0]); });
      if (name === "index") {
        for (var ii = 0; ii < recv.length; ii++) {
          if (block ? isTruthy(invokeProc(block, [recv[ii]])) : deepEqual(recv[ii], args[0])) return ii;
        }
        return null;
      }
      if (name === "rindex") {
        for (var rii = recv.length - 1; rii >= 0; rii--) {
          if (block ? isTruthy(invokeProc(block, [recv[rii]])) : deepEqual(recv[rii], args[0])) return rii;
        }
        return null;
      }
      if (name === "at") {
        var ai = Math.floor(numVal(args[0]));
        if (ai < 0) ai += recv.length;
        return ai >= 0 && ai < recv.length ? recv[ai] : null;
      }
      if (name === "fetch") {
        var fi = Math.floor(numVal(args[0]));
        if (fi < 0) fi += recv.length;
        if (fi >= 0 && fi < recv.length) return recv[fi];
        if (args.length >= 2) return args[1];
        if (block) return invokeProc(block, [args[0]]);
        throw makeRubyError(IndexErrorClass, "index " + args[0] + " outside of array bounds");
      }
      if (name === "join") {
        var jSep = args.length && args[0] !== null ? String(args[0]) : "";
        return recv.map(function (x) {
          return Array.isArray(x) ? x.map(toS).join(jSep) : toS(x);
        }).join(jSep);
      }
      if (name === "uniq" || name === "uniq!") {
        var uOut = [];
        var uKeys = [];
        for (var ui = 0; ui < recv.length; ui++) {
          var uk = block ? invokeProc(block, [recv[ui]]) : recv[ui];
          if (!uKeys.some(function (prev) { return deepEqual(prev, uk); })) {
            uKeys.push(uk);
            uOut.push(recv[ui]);
          }
        }
        if (name === "uniq!") {
          if (uOut.length === recv.length) return null;
          recv.length = 0; Array.prototype.push.apply(recv, uOut); return recv;
        }
        return uOut;
      }
      if (name === "reverse") return recv.slice().reverse();
      if (name === "reverse!") { recv.reverse(); return recv; }
      if (name === "sort!") {
        recv.sort(function (a, b) { return block ? numVal(invokeProc(block, [a, b])) : compareVals(a, b); });
        return recv;
      }
      if (name === "sort_by!") {
        var sorted = callEnumerableMethod(recv, "sort_by", args, block);
        recv.length = 0; Array.prototype.push.apply(recv, sorted); return recv;
      }
      if (name === "map!" || name === "collect!") {
        for (var mi = 0; mi < recv.length; mi++) recv[mi] = invokeProc(block, [recv[mi]]);
        return recv;
      }
      if (name === "select!" || name === "filter!") {
        var kept = recv.filter(function (x) { return isTruthy(invokeProc(block, [x])); });
        if (kept.length === recv.length) return null;
        recv.length = 0; Array.prototype.push.apply(recv, kept); return recv;
      }
      if (name === "reject!") {
        var kept2 = recv.filter(function (x) { return !isTruthy(invokeProc(block, [x])); });
        if (kept2.length === recv.length) return null;
        recv.length = 0; Array.prototype.push.apply(recv, kept2); return recv;
      }
      if (name === "compact" || name === "compact!") {
        var comp = recv.filter(function (x) { return x !== null && x !== undefined; });
        if (name === "compact!") {
          if (comp.length === recv.length) return null;
          recv.length = 0; Array.prototype.push.apply(recv, comp); return recv;
        }
        return comp;
      }
      if (name === "flatten" || name === "flatten!") {
        var depth = args.length ? Math.floor(numVal(args[0])) : Infinity;
        function flatRec(arr, d) {
          var res = [];
          for (var i = 0; i < arr.length; i++) {
            if (Array.isArray(arr[i]) && d > 0) Array.prototype.push.apply(res, flatRec(arr[i], d - 1));
            else res.push(arr[i]);
          }
          return res;
        }
        var fl = flatRec(recv, depth);
        if (name === "flatten!") {
          recv.length = 0; Array.prototype.push.apply(recv, fl); return recv;
        }
        return fl;
      }
      if (name === "zip") {
        return recv.map(function (el, idx) {
          var row = [el];
          for (var zi = 0; zi < args.length; zi++) {
            row.push(Array.isArray(args[zi]) && idx < args[zi].length ? args[zi][idx] : null);
          }
          return row;
        });
      }
      if (name === "slice" || name === "[]") return arraySlice(recv, args[0], args[1]);
      if (name === "dig") {
        var cur = recv;
        for (var dgi = 0; dgi < args.length; dgi++) {
          if (cur === null || cur === undefined) return null;
          if (Array.isArray(cur)) cur = arraySlice(cur, args[dgi], undefined);
          else if (cur.__rbHash) {
            var hfi = hashFindIndex(cur.entries, args[dgi]);
            cur = hfi >= 0 ? cur.entries[hfi][1] : null;
          } else return null;
        }
        return cur;
      }
      var enumRes = callEnumerableMethod(recv, name, args, block);
      if (enumRes !== undefined) return enumRes;
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for Array");
    }

    // Hashes
    if (recv && recv.__rbHash) {
      if (name === "length" || name === "size") return recv.entries.length;
      if (name === "empty?") return recv.entries.length === 0;
      if (name === "keys") return recv.entries.map(function (e) { return e[0]; });
      if (name === "values") return recv.entries.map(function (e) { return e[1]; });
      if (name === "key?" || name === "has_key?" || name === "include?" || name === "member?") {
        return hashFindIndex(recv.entries, args[0]) >= 0;
      }
      if (name === "value?" || name === "has_value?") {
        return recv.entries.some(function (e) { return deepEqual(e[1], args[0]); });
      }
      if (name === "fetch") {
        var fIdx = hashFindIndex(recv.entries, args[0]);
        if (fIdx >= 0) return recv.entries[fIdx][1];
        if (args.length >= 2) return args[1];
        if (block) return invokeProc(block, [args[0]]);
        throw makeRubyError(KeyErrorClass, "key not found: " + inspectVal(args[0]));
      }
      if (name === "[]") {
        var gIdx = hashFindIndex(recv.entries, args[0]);
        return gIdx >= 0 ? recv.entries[gIdx][1] : (recv.defaultVal !== undefined ? recv.defaultVal : null);
      }
      if (name === "[]=") {
        hashSetEntry(recv.entries, args[0], args[1]);
        return args[1];
      }
      if (name === "delete") {
        var dIdx = hashFindIndex(recv.entries, args[0]);
        if (dIdx >= 0) return recv.entries.splice(dIdx, 1)[0][1];
        return block ? invokeProc(block, [args[0]]) : null;
      }
      if (name === "clear") { recv.entries.length = 0; return recv; }
      if (name === "merge" || name === "merge!" || name === "update") {
        var targetH = name === "merge" ? mkHash(recv.entries.map(function (e) { return [e[0], e[1]]; }), recv.defaultVal) : recv;
        var mergeSources = args.slice();
        if (kwArgs && Object.keys(kwArgs).length > 0) {
          mergeSources.push(mkHash(Object.keys(kwArgs).map(function (k) { return [mkSym(k), kwArgs[k]]; })));
        }
        for (var oi = 0; oi < mergeSources.length; oi++) {
          var other = mergeSources[oi];
          if (!other || !other.__rbHash) continue;
          for (var ei = 0; ei < other.entries.length; ei++) {
            var ek = other.entries[ei][0], ev = other.entries[ei][1];
            var curI = hashFindIndex(targetH.entries, ek);
            if (curI >= 0 && block) {
              targetH.entries[curI][1] = invokeProc(block, [ek, targetH.entries[curI][1], ev]);
            } else {
              hashSetEntry(targetH.entries, ek, ev);
            }
          }
        }
        return targetH;
      }
      if (name === "each" || name === "each_pair") {
        for (var hi = 0; hi < recv.entries.length; hi++) {
          tick();
          var pair = recv.entries[hi];
          if (block && block.params.length <= 1) invokeProc(block, [[pair[0], pair[1]]]);
          else invokeProc(block, [pair[0], pair[1]]);
        }
        return recv;
      }
      if (name === "each_key") {
        for (var ki = 0; ki < recv.entries.length; ki++) invokeProc(block, [recv.entries[ki][0]]);
        return recv;
      }
      if (name === "each_value") {
        for (var vi = 0; vi < recv.entries.length; vi++) invokeProc(block, [recv.entries[vi][1]]);
        return recv;
      }
      if (name === "map" || name === "collect") {
        return recv.entries.map(function (e) {
          tick();
          if (block && block.params.length <= 1) return invokeProc(block, [[e[0], e[1]]]);
          return invokeProc(block, [e[0], e[1]]);
        });
      }
      if (name === "select" || name === "filter") {
        var selE = recv.entries.filter(function (e) {
          tick();
          return isTruthy(block && block.params.length <= 1 ? invokeProc(block, [[e[0], e[1]]]) : invokeProc(block, [e[0], e[1]]));
        });
        return mkHash(selE);
      }
      if (name === "reject") {
        var rejE = recv.entries.filter(function (e) {
          tick();
          return !isTruthy(block && block.params.length <= 1 ? invokeProc(block, [[e[0], e[1]]]) : invokeProc(block, [e[0], e[1]]));
        });
        return mkHash(rejE);
      }
      if (name === "transform_values") {
        return mkHash(recv.entries.map(function (e) { return [e[0], invokeProc(block, [e[1]])]; }));
      }
      if (name === "transform_keys") {
        return mkHash(recv.entries.map(function (e) { return [invokeProc(block, [e[0]]), e[1]]; }));
      }
      if (name === "slice") {
        return mkHash(recv.entries.filter(function (e) { return args.some(function (k) { return hashKeyEquals(k, e[0]); }); }));
      }
      if (name === "except") {
        return mkHash(recv.entries.filter(function (e) { return !args.some(function (k) { return hashKeyEquals(k, e[0]); }); }));
      }
      if (name === "invert") {
        return mkHash(recv.entries.map(function (e) { return [e[1], e[0]]; }));
      }
      if (name === "to_a") return recv.entries.map(function (e) { return [e[0], e[1]]; });
      if (name === "to_h") return recv;
      if (name === "dig") {
        var curH = recv;
        for (var dh = 0; dh < args.length; dh++) {
          if (curH === null || curH === undefined) return null;
          if (curH.__rbHash) {
            var dhIdx = hashFindIndex(curH.entries, args[dh]);
            curH = dhIdx >= 0 ? curH.entries[dhIdx][1] : null;
          } else if (Array.isArray(curH)) curH = arraySlice(curH, args[dh], undefined);
          else return null;
        }
        return curH;
      }
      if (name === "count") return recv.entries.length;
      if (name === "any?" || name === "all?" || name === "none?") {
        var hPairs = recv.entries.map(function (e) { return [e[0], e[1]]; });
        return callEnumerableMethod(hPairs, name, args, block);
      }
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for Hash");
    }

    // Procs / Lambdas
    if (recv && recv.__rbProc) {
      if (name === "call" || name === "[]") return invokeProc(recv, args, kwArgs);
      if (name === "arity") return recv.params ? recv.params.length : 0;
      if (name === "lambda?") return !!recv.isLambda;
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for Proc");
    }

    // Regex & MatchData
    if (recv && recv.__rbRegex) {
      if (name === "match") {
        var m2 = recv.re.exec(String(args[0]));
        return m2 ? mkMatchData(m2) : null;
      }
      if (name === "match?") return recv.re.test(String(args[0]));
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for Regexp");
    }
    if (recv && recv.__rbMatch) {
      if (name === "[]") return recv.groups[Math.floor(numVal(args[0]))] || null;
      if (name === "captures") return recv.groups.slice(1);
      if (name === "to_a") return recv.groups.slice();
    }

    // Exception built-in methods
    if (recv && recv.__rbInstance && recv.__rbError) {
      if (name === "message") return recv.message;
    }

    // Struct built-in methods
    if (recv && recv.__rbInstance && recv.__class && recv.__class.isStruct) {
      if (name === "members") return recv.__class.structMembers.map(mkSym);
      if (name === "to_h") {
        return mkHash(recv.__class.structMembers.map(function (m) { return [mkSym(m), recv.ivars["@" + m]]; }));
      }
      if (name === "to_a" || name === "values") {
        return recv.__class.structMembers.map(function (m) { return recv.ivars["@" + m]; });
      }
    }

    // Classes & Modules
    if (recv && recv.__rbClass) {
      if (name === "new") {
        if (recv.isModule) throw makeRubyError(NoMethodErrorClass, "undefined method 'new' for " + recv.name + ":Module");
        if (recv === HashClass) {
          return mkHash([], args.length ? args[0] : null);
        }
        if (recv === ArrayClass) {
          var arrSz = args.length ? Math.floor(numVal(args[0])) : 0;
          var arrOut = [];
          for (var ai = 0; ai < arrSz; ai++) {
            arrOut.push(block ? invokeProc(block, [ai]) : (args.length >= 2 ? args[1] : null));
          }
          return arrOut;
        }
        if (recv === RegexpClass) return mkRegex(String(args[0] || ""), String(args[1] || ""));
        if (recv === StructClass) {
          var memNames = args.map(function (a) { return isSym(a) ? a.name : String(a); });
          var stCls = makeClass("Struct", ObjectClass, { isStruct: true, structMembers: memNames });
          memNames.forEach(function (m) { defineAttr(stCls, m, true, true); });
          stCls.methods["initialize"] = function (inst, iArgs, _blk, iKw) {
            if (kwArgs && kwArgs.keyword_init && iKw) {
              memNames.forEach(function (m) {
                inst.ivars["@" + m] = Object.prototype.hasOwnProperty.call(iKw, m) ? iKw[m] : null;
              });
            } else {
              memNames.forEach(function (m, idx) {
                inst.ivars["@" + m] = idx < iArgs.length ? iArgs[idx] : null;
              });
            }
          };
          if (block) {
            var stScope = newScope(globalScope, stCls, stCls);
            evalBlockBody(block.body, stScope);
          }
          return stCls;
        }
        var inst = { __rbInstance: true, __class: recv, ivars: {} };
        if (isSubclassOf(recv, ExceptionClass)) {
          inst.__rbError = true;
          inst.message = args.length ? toS(args[0]) : recv.name;
        }
        if (hasMethodOnClass(recv, "initialize")) {
          callInstanceMethod(inst, "initialize", args, block, kwArgs, true);
        }
        return inst;
      }
      if (name === "name") return recv.name;
      if (name === "superclass") return recv.superclass;
      var cm = findClassMethod(recv, name);
      if (cm) {
        if (typeof cm.fn === "function") return cm.fn(recv, args, block, kwArgs);
        return invokeRubyDef(cm.fn, recv, args, kwArgs || {}, block);
      }
      if (recv === MathModule) {
        if (name === "sqrt") return mkFloat(Math.sqrt(numVal(args[0])));
        if (name === "floor") return Math.floor(numVal(args[0]));
        if (name === "ceil") return Math.ceil(numVal(args[0]));
      }
      if (recv === ProcClass && name === "new") return block;
      throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for " + recv.name);
    }

    throw makeRubyError(NoMethodErrorClass, "undefined method '" + name + "' for " + inspectVal(recv));
  }

  function stringSlice(str, a, b) {
    if (a && a.__rbRange) {
      var s = Math.floor(numVal(a.start));
      var e = Math.floor(numVal(a.end));
      if (s < 0) s += str.length;
      if (e < 0) e += str.length;
      var endIdx = a.exclusive ? e : e + 1;
      return s < 0 || s > str.length ? "" : str.slice(s, Math.max(s, endIdx));
    }
    var idx = Math.floor(numVal(a));
    if (idx < 0) idx += str.length;
    if (b !== undefined) {
      var len = Math.floor(numVal(b));
      if (idx < 0 || idx > str.length || len < 0) return null;
      return str.slice(idx, idx + len);
    }
    return idx >= 0 && idx < str.length ? str.charAt(idx) : null;
  }

  function arraySlice(arr, a, b) {
    if (a && a.__rbRange) {
      var s = Math.floor(numVal(a.start));
      var e = Math.floor(numVal(a.end));
      if (s < 0) s += arr.length;
      if (e < 0) e += arr.length;
      var endIdx = a.exclusive ? e : e + 1;
      if (s < 0 || s > arr.length) return [];
      return arr.slice(s, Math.max(s, endIdx));
    }
    var idx = Math.floor(numVal(a));
    if (idx < 0) idx += arr.length;
    if (b !== undefined) {
      var len = Math.floor(numVal(b));
      if (idx < 0 || idx > arr.length || len < 0) return null;
      return arr.slice(idx, idx + len);
    }
    return idx >= 0 && idx < arr.length ? arr[idx] : null;
  }

  function callMethod(recv, name, args, kwArgs, block, allowPrivate) {
    if (recv && recv.__rbInstance) {
      return callInstanceMethod(recv, name, args, block, kwArgs, allowPrivate);
    }
    return callBuiltinMethod(recv, name, args, kwArgs, block);
  }

  function callGlobalOrSelf(name, args, kwArgs, block, scope) {
    // Inside a class/module or instance method, check self first
    var selfObj = scope.selfObj;
    if (selfObj && selfObj.__rbInstance) {
      if (hasMethodOnClass(selfObj.__class, name)) {
        return callInstanceMethod(selfObj, name, args, block, kwArgs, true);
      }
    } else if (selfObj && selfObj.__rbClass) {
      // Inside class/module body or class method
      if (name === "attr_reader" || name === "attr_writer" || name === "attr_accessor") {
        args.forEach(function (a) {
          var attrName = isSym(a) ? a.name : String(a);
          defineAttr(selfObj, attrName, name !== "attr_writer", name !== "attr_reader");
        });
        return null;
      }
      if (name === "include") {
        args.forEach(function (mod) {
          if (mod && mod.__rbClass) selfObj.mixins.push(mod);
        });
        return selfObj;
      }
      if (name === "extend") {
        args.forEach(function (mod) {
          if (mod && mod.__rbClass) {
            Object.keys(mod.methods).forEach(function (mk) {
              selfObj.classMethods[mk] = mod.methods[mk];
            });
          }
        });
        return selfObj;
      }
      if (name === "private") {
        if (!args.length) scope.visibility = "private";
        else args.forEach(function (a) { selfObj.privateMethods[isSym(a) ? a.name : String(a)] = true; });
        return null;
      }
      if (name === "public") {
        if (!args.length) scope.visibility = "public";
        return null;
      }
      if (name === "module_function") {
        args.forEach(function (a) {
          var fnN = isSym(a) ? a.name : String(a);
          if (selfObj.methods[fnN]) selfObj.classMethods[fnN] = selfObj.methods[fnN];
        });
        return null;
      }
      if (name === "new") {
        return callBuiltinMethod(selfObj, "new", args, kwArgs, block);
      }
      var cm = findClassMethod(selfObj, name);
      if (cm) {
        if (typeof cm.fn === "function") return cm.fn(selfObj, args, block, kwArgs);
        return invokeRubyDef(cm.fn, selfObj, args, kwArgs || {}, block);
      }
    }

    // Kernel builtins
    if (name === "puts") {
      if (!args.length) { emitPrint("", true); return null; }
      for (var i = 0; i < args.length; i++) {
        if (Array.isArray(args[i])) {
          for (var j = 0; j < args[i].length; j++) emitPrint(toS(args[i][j]), true);
        } else {
          emitPrint(toS(args[i]), true);
        }
      }
      return null;
    }
    if (name === "print") {
      for (var pi = 0; pi < args.length; pi++) emitPrint(toS(args[pi]), false);
      return null;
    }
    if (name === "p") {
      if (!args.length) return null;
      for (var qi = 0; qi < args.length; qi++) emitPrint(inspectVal(args[qi]), true);
      return args.length === 1 ? args[0] : args;
    }
    if (name === "block_given?") {
      var cur = scope;
      while (cur) {
        if (cur.isMethodScope) return !!cur.activeBlock;
        cur = cur.parent;
      }
      return false;
    }
    if (name === "lambda") {
      if (!block) throw makeRubyError(ArgumentErrorClass, "tried to create Proc object without a block");
      block.isLambda = true;
      return block;
    }
    if (name === "proc") {
      if (!block) throw makeRubyError(ArgumentErrorClass, "tried to create Proc object without a block");
      return block;
    }
    if (name === "loop") {
      while (true) {
        tick();
        try { invokeProc(block, []); }
        catch (sig) { if (sig && sig.__signal === "break") return sig.value !== undefined ? sig.value : null; throw sig; }
      }
    }
    if (name === "Integer") {
      var iv = parseInt(String(args[0]).trim(), 10);
      if (isNaN(iv)) throw makeRubyError(ArgumentErrorClass, "invalid value for Integer(): " + inspectVal(args[0]));
      return iv;
    }
    if (name === "Float") {
      var fv = parseFloat(String(args[0]).trim());
      if (isNaN(fv)) throw makeRubyError(ArgumentErrorClass, "invalid value for Float(): " + inspectVal(args[0]));
      return mkFloat(fv);
    }
    if (name === "String") return toS(args[0]);
    if (name === "Array") {
      if (args[0] === null || args[0] === undefined) return [];
      if (Array.isArray(args[0])) return args[0].slice();
      if (args[0].__rbRange) return expandRange(args[0]);
      if (args[0].__rbHash) return args[0].entries.map(function (e) { return [e[0], e[1]]; });
      return [args[0]];
    }
    if (name === "rand") {
      if (!args.length) return mkFloat(Math.random());
      if (args[0] && args[0].__rbRange) {
        var rArr = expandRange(args[0]);
        return rArr[Math.floor(Math.random() * rArr.length)];
      }
      return Math.floor(Math.random() * Math.floor(numVal(args[0])));
    }
    if (name === "require_relative" || name === "require") {
      return loadRequiredFile(String(args[0]), name === "require_relative");
    }
    if (name === "sleep") return 0;

    // Top-level user-defined methods
    if (Object.prototype.hasOwnProperty.call(mainMethods, name)) {
      return invokeRubyDef(mainMethods[name], globalScope.selfObj, args, kwArgs || {}, block);
    }

    throw makeRubyError(NameErrorClass, "undefined local variable or method '" + name + "'");
  }

  function defineAttr(cls, attrName, read, write) {
    if (read) {
      cls.methods[attrName] = function (inst) {
        return Object.prototype.hasOwnProperty.call(inst.ivars, "@" + attrName) ? inst.ivars["@" + attrName] : null;
      };
    }
    if (write) {
      cls.methods[attrName + "="] = function (inst, args) {
        inst.ivars["@" + attrName] = args[0];
        return args[0];
      };
    }
  }

  // ---- Operators ----
  function applyBinaryOp(op, l, r) {
    if (op === "==") return deepEqual(l, r);
    if (op === "!=") return !deepEqual(l, r);
    if (op === "===") return rubyCaseMatch(l, r);
    if (op === "<=>") return compareVals(l, r);
    if (op === "=~") {
      var re = r && r.__rbRegex ? r.re : (l && l.__rbRegex ? l.re : null);
      var str = typeof l === "string" ? l : String(r);
      if (!re) return null;
      var idx = str.search(re);
      return idx === -1 ? null : idx;
    }
    if (op === "!~") return applyBinaryOp("=~", l, r) === null;

    if (op === "<<") {
      if (Array.isArray(l)) { l.push(r); return l; }
      if (typeof l === "string") return l + toS(r);
      return Math.floor(numVal(l)) << Math.floor(numVal(r));
    }
    if (op === ">>") return Math.floor(numVal(l)) >> Math.floor(numVal(r));

    if (op === "+") {
      if (typeof l === "string") return l + String(r);
      if (Array.isArray(l) && Array.isArray(r)) return l.concat(r);
      var sum = numVal(l) + numVal(r);
      return isFloatObj(l) || isFloatObj(r) ? mkFloat(sum) : sum;
    }
    if (op === "-") {
      if (Array.isArray(l) && Array.isArray(r)) {
        return l.filter(function (x) { return !r.some(function (y) { return deepEqual(x, y); }); });
      }
      var diff = numVal(l) - numVal(r);
      return isFloatObj(l) || isFloatObj(r) ? mkFloat(diff) : diff;
    }
    if (op === "*") {
      if (typeof l === "string" && isNum(r)) {
        var repS = "";
        var cnt = Math.max(0, Math.floor(numVal(r)));
        for (var i = 0; i < cnt; i++) repS += l;
        return repS;
      }
      if (Array.isArray(l)) {
        if (typeof r === "string") return l.map(toS).join(r);
        var repA = [];
        var cntA = Math.max(0, Math.floor(numVal(r)));
        for (var j = 0; j < cntA; j++) Array.prototype.push.apply(repA, l);
        return repA;
      }
      var prod = numVal(l) * numVal(r);
      return isFloatObj(l) || isFloatObj(r) ? mkFloat(prod) : prod;
    }
    if (op === "/") {
      var lv = numVal(l), rv = numVal(r);
      if (rv === 0 && !isFloatObj(l) && !isFloatObj(r)) {
        throw makeRubyError(ZeroDivisionErrorClass, "divided by 0");
      }
      if (isFloatObj(l) || isFloatObj(r)) return mkFloat(lv / rv);
      return Math.floor(lv / rv);
    }
    if (op === "%") {
      if (typeof l === "string") {
        // Basic sprintf for %.2f / %s / %d
        var fmtArgs = Array.isArray(r) ? r : [r];
        var fi = 0;
        return l.replace(/%(\.\d+)?([dfs])/g, function (_m, prec, code) {
          var v = fmtArgs[fi++];
          if (code === "s") return toS(v);
          if (code === "d") return String(Math.floor(numVal(v)));
          if (code === "f") {
            var p = prec ? parseInt(prec.slice(1), 10) : 6;
            return numVal(v).toFixed(p);
          }
          return String(v);
        });
      }
      var ml = numVal(l), mr = numVal(r);
      if (mr === 0) throw makeRubyError(ZeroDivisionErrorClass, "divided by 0");
      var rem = ((ml % mr) + mr) % mr;
      return isFloatObj(l) || isFloatObj(r) ? mkFloat(rem) : rem;
    }
    if (op === "**") {
      var pv = Math.pow(numVal(l), numVal(r));
      return (isFloatObj(l) || isFloatObj(r) || numVal(r) < 0) ? mkFloat(pv) : pv;
    }
    if (op === "&" && Array.isArray(l) && Array.isArray(r)) {
      var inter = [];
      l.forEach(function (x) {
        if (r.some(function (y) { return deepEqual(x, y); }) && !inter.some(function (z) { return deepEqual(x, z); })) {
          inter.push(x);
        }
      });
      return inter;
    }
    if (op === "|" && Array.isArray(l) && Array.isArray(r)) {
      var uni = [];
      l.concat(r).forEach(function (x) {
        if (!uni.some(function (z) { return deepEqual(x, z); })) uni.push(x);
      });
      return uni;
    }
    if (op === "<") return compareVals(l, r) < 0;
    if (op === "<=") return compareVals(l, r) <= 0;
    if (op === ">") return compareVals(l, r) > 0;
    if (op === ">=") return compareVals(l, r) >= 0;
    throw makeRubyError(NoMethodErrorClass, "undefined method '" + op + "'");
  }

  function rubyCaseMatch(pat, val) {
    if (pat && pat.__rbRange) return rangeIncludes(pat, val);
    if (pat && pat.__rbClass) return isSubclassOf(getClassOf(val), pat);
    if (pat && pat.__rbRegex) return pat.re.test(String(val));
    return deepEqual(pat, val);
  }

  // ---- AST Evaluator ----
  function evalBlockBody(stmts, scope) {
    var last = null;
    for (var i = 0; i < stmts.length; i++) {
      last = evalStmt(stmts[i], scope);
    }
    return last;
  }

  function evalStmt(st, scope) {
    tick();
    if (!st || st.type === "noop") return null;

    if (st.type === "modifier") {
      if (st.kind === "if") return isTruthy(evalExpr(st.cond, scope)) ? evalStmt(st.body, scope) : null;
      if (st.kind === "unless") return !isTruthy(evalExpr(st.cond, scope)) ? evalStmt(st.body, scope) : null;
      if (st.kind === "while" || st.kind === "until") {
        var mLast = null;
        while (st.kind === "while" ? isTruthy(evalExpr(st.cond, scope)) : !isTruthy(evalExpr(st.cond, scope))) {
          tick();
          try { mLast = evalStmt(st.body, scope); }
          catch (sig) {
            if (sig && sig.__signal === "break") return sig.value !== undefined ? sig.value : null;
            if (sig && sig.__signal === "next") continue;
            throw sig;
          }
        }
        return mLast;
      }
    }

    if (st.type === "def") {
      var defInfo = { name: st.name, params: st.params, body: st.body, closure: scope, ownerClass: scope.currentClass };
      if (st.onSelf) {
        if (scope.currentClass) scope.currentClass.classMethods[st.name] = defInfo;
        else mainMethods[st.name] = defInfo;
      } else if (st.targetObj) {
        var tCls = lookupConst(scope, st.targetObj);
        if (tCls && tCls.__rbClass) tCls.classMethods[st.name] = defInfo;
      } else if (scope.currentClass && scope.currentClass !== ObjectClass) {
        scope.currentClass.methods[st.name] = defInfo;
        if (scope.visibility === "private") scope.currentClass.privateMethods[st.name] = true;
      } else {
        mainMethods[st.name] = defInfo;
      }
      return mkSym(st.name);
    }

    if (st.type === "class") {
      var superCls = ObjectClass;
      if (st.superPath) {
        superCls = resolveConstPath(st.superPath, scope);
      }
      var cls = (scope.currentClass && scope.currentClass !== ObjectClass ? scope.currentClass.constants[st.name] : globalScope.constants[st.name]);
      if (!cls || !cls.__rbClass) {
        cls = makeClass(scope.currentClass && scope.currentClass !== ObjectClass ? scope.currentClass.name + "::" + st.name : st.name, superCls);
        setConst(scope, st.name, cls);
      }
      var cScope = newScope(scope, cls, cls);
      evalBlockBody(st.body, cScope);
      return cls;
    }

    if (st.type === "module") {
      var mod = (scope.currentClass && scope.currentClass !== ObjectClass ? scope.currentClass.constants[st.name] : globalScope.constants[st.name]);
      if (!mod || !mod.__rbClass) {
        mod = makeClass(scope.currentClass && scope.currentClass !== ObjectClass ? scope.currentClass.name + "::" + st.name : st.name, null, { isModule: true });
        setConst(scope, st.name, mod);
      }
      var mScope = newScope(scope, mod, mod);
      evalBlockBody(st.body, mScope);
      return mod;
    }

    if (st.type === "return") {
      throw { __signal: "return", value: st.expr ? evalExpr(st.expr, scope) : null };
    }
    if (st.type === "break") {
      throw { __signal: "break", value: st.expr ? evalExpr(st.expr, scope) : null };
    }
    if (st.type === "next") {
      throw { __signal: "next", value: st.expr ? evalExpr(st.expr, scope) : null };
    }
    if (st.type === "raise") {
      if (!st.args.length) {
        if (activeException) throw { __rbErrorObj: activeException };
        throw makeRubyError(RuntimeErrorClass, "");
      }
      var a0 = evalExpr(st.args[0], scope);
      if (st.args.length === 1) {
        if (typeof a0 === "string") throw makeRubyError(RuntimeErrorClass, a0);
        if (a0 && a0.__rbClass) throw makeRubyError(a0, a0.name);
        if (a0 && a0.__rbInstance && a0.__rbError) throw { __rbErrorObj: a0 };
        throw makeRubyError(RuntimeErrorClass, toS(a0));
      }
      var msg = toS(evalExpr(st.args[1], scope));
      if (a0 && a0.__rbClass) throw makeRubyError(a0, msg);
      throw makeRubyError(RuntimeErrorClass, msg);
    }

    if (st.type === "multiAssign") {
      var vals = [];
      for (var vi = 0; vi < st.values.length; vi++) {
        vals.push(evalExpr(st.values[vi], scope));
      }
      if (vals.length === 1 && Array.isArray(vals[0]) && st.targets.length > 1) {
        vals = vals[0];
      }
      var vIdx = 0;
      for (var ti = 0; ti < st.targets.length; ti++) {
        var tg = st.targets[ti];
        var val = tg.splat ? vals.slice(vIdx) : (vIdx < vals.length ? vals[vIdx++] : null);
        if (tg.splat) vIdx = vals.length;
        if (tg.kind === "IDENT") setVar(scope, tg.name, val);
        else if (tg.kind === "IVAR") getIvarTarget(scope).ivars[tg.name] = val;
        else if (tg.kind === "CVAR") setCvar(getCvarOwner(scope), tg.name, val);
        else if (tg.kind === "CONST") setConst(scope, tg.name, val);
      }
      return vals;
    }

    if (st.type === "exprStmt") {
      return evalExpr(st.expr, scope);
    }

    return null;
  }

  function resolveConstPath(parts, scope) {
    var cur = lookupConst(scope, parts[0]);
    for (var i = 1; i < parts.length; i++) {
      if (!cur || !cur.constants || !Object.prototype.hasOwnProperty.call(cur.constants, parts[i])) {
        throw makeRubyError(NameErrorClass, "uninitialized constant " + parts[i]);
      }
      cur = cur.constants[parts[i]];
    }
    return cur;
  }

  function evalExpr(node, scope) {
    tick();
    if (!node) return null;
    if (node.type === "lit") return node.value;
    if (node.type === "self") return scope.selfObj;

    if (node.type === "dstr") {
      var out = "";
      for (var i = 0; i < node.parts.length; i++) {
        var p = node.parts[i];
        out += p.kind === "lit" ? p.value : toS(evalExpr(p.expr, scope));
      }
      return out;
    }

    if (node.type === "var") {
      var lv = lookupVar(scope, node.name);
      if (lv.found) return lv.val;
      return callGlobalOrSelf(node.name, [], {}, null, scope);
    }

    if (node.type === "ivar") {
      var it = getIvarTarget(scope);
      return Object.prototype.hasOwnProperty.call(it.ivars, node.name) ? it.ivars[node.name] : null;
    }

    if (node.type === "cvar") {
      return lookupCvar(getCvarOwner(scope), node.name);
    }

    if (node.type === "const") {
      return lookupConst(scope, node.name);
    }

    if (node.type === "constAccess") {
      var rec = evalExpr(node.receiver, scope);
      if (rec && rec.constants && Object.prototype.hasOwnProperty.call(rec.constants, node.name)) {
        return rec.constants[node.name];
      }
      throw makeRubyError(NameErrorClass, "uninitialized constant " + node.name);
    }

    if (node.type === "array") {
      var arr = [];
      for (var ai = 0; ai < node.items.length; ai++) {
        var item = node.items[ai];
        if (item.splat) {
          var sv = evalExpr(item.expr, scope);
          if (Array.isArray(sv)) Array.prototype.push.apply(arr, sv);
          else if (sv && sv.__rbRange) Array.prototype.push.apply(arr, expandRange(sv));
          else arr.push(sv);
        } else {
          arr.push(evalExpr(item.expr, scope));
        }
      }
      return arr;
    }

    if (node.type === "hash") {
      var hEnt = [];
      for (var hi = 0; hi < node.entries.length; hi++) {
        hEnt.push([evalExpr(node.entries[hi].key, scope), evalExpr(node.entries[hi].value, scope)]);
      }
      return mkHash(hEnt);
    }

    if (node.type === "range") {
      return mkRange(evalExpr(node.start, scope), evalExpr(node.end, scope), node.exclusive);
    }

    if (node.type === "lambda") {
      return makeCallableProc(node.params, node.body, scope, true);
    }

    if (node.type === "unary") {
      var uv = evalExpr(node.expr, scope);
      if (node.op === "!") return !isTruthy(uv);
      if (node.op === "-") return isFloatObj(uv) ? mkFloat(-uv.value) : -numVal(uv);
      if (node.op === "+") return uv;
      if (node.op === "~") return ~Math.floor(numVal(uv));
      return uv;
    }

    if (node.type === "logic") {
      var lVal = evalExpr(node.left, scope);
      if (node.op === "&&") return isTruthy(lVal) ? evalExpr(node.right, scope) : lVal;
      if (node.op === "||") return isTruthy(lVal) ? lVal : evalExpr(node.right, scope);
    }

    if (node.type === "bin") {
      var bl = evalExpr(node.left, scope);
      var br = evalExpr(node.right, scope);
      return applyBinaryOp(node.op, bl, br);
    }

    if (node.type === "assign") {
      return evalAssign(node, scope);
    }

    if (node.type === "index") {
      var iObj = evalExpr(node.obj, scope);
      var iKey = evalExpr(node.index, scope);
      var iLen = node.lengthExpr ? evalExpr(node.lengthExpr, scope) : undefined;
      if (iObj === null || iObj === undefined) throw makeRubyError(NoMethodErrorClass, "undefined method '[]' for nil:NilClass");
      if (Array.isArray(iObj)) return arraySlice(iObj, iKey, iLen);
      if (typeof iObj === "string") return stringSlice(iObj, iKey, iLen);
      if (iObj.__rbHash) {
        var hIdx = hashFindIndex(iObj.entries, iKey);
        return hIdx >= 0 ? iObj.entries[hIdx][1] : (iObj.defaultVal !== undefined ? iObj.defaultVal : null);
      }
      if (iObj.__rbProc || iObj.__rbMatch) return callBuiltinMethod(iObj, "[]", iLen !== undefined ? [iKey, iLen] : [iKey], {}, null);
      return callMethod(iObj, "[]", iLen !== undefined ? [iKey, iLen] : [iKey], {}, null);
    }

    if (node.type === "call") {
      var cArgs = buildCallArgs(node, scope);
      var cBlk = resolveBlock(node.block, node.blockArg, scope);
      if (node.receiver === null) {
        return callGlobalOrSelf(node.name, cArgs.pos, cArgs.kw, cBlk, scope);
      }
      var recVal = evalExpr(node.receiver, scope);
      if (node.safe && (recVal === null || recVal === undefined)) return null;
      return callMethod(recVal, node.name, cArgs.pos, cArgs.kw, cBlk, recVal === scope.selfObj);
    }

    if (node.type === "yield") {
      var blkScope = scope;
      var activeBlk = null;
      while (blkScope) {
        if (blkScope.isMethodScope) { activeBlk = blkScope.activeBlock; break; }
        blkScope = blkScope.parent;
      }
      var yPos = [];
      for (var yi = 0; yi < node.args.length; yi++) {
        yPos.push(evalExpr(node.args[yi].expr, scope));
      }
      return invokeProc(activeBlk, yPos);
    }

    if (node.type === "super") {
      var mScope = scope;
      while (mScope && !mScope.isMethodScope) mScope = mScope.parent;
      if (!mScope || !mScope.ownerClass) throw makeRubyError(NoMethodErrorClass, "super called outside of method");
      var superCls = mScope.ownerClass.superclass;
      var foundS = superCls ? findMethodInClass(superCls, mScope.methodName) : null;
      if (!foundS) throw makeRubyError(NoMethodErrorClass, "super: no superclass method '" + mScope.methodName + "'");
      var sArgs, sKw;
      if (node.forwardArgs) {
        sArgs = mScope.callArgs || [];
        sKw = mScope.callKwArgs || {};
      } else {
        var built = buildCallArgs(node, scope);
        sArgs = built.pos; sKw = built.kw;
      }
      var sBlk = node.block ? makeCallableProc(node.block.params, node.block.body, scope, false) : mScope.activeBlock;
      if (typeof foundS.fn === "function") return foundS.fn(mScope.selfObj, sArgs, sBlk, sKw);
      return invokeRubyDef(foundS.fn, mScope.selfObj, sArgs, sKw, sBlk);
    }

    if (node.type === "if") {
      if (isTruthy(evalExpr(node.cond, scope))) return evalBlockBody(node.thenBody, scope);
      return node.elseBody ? evalBlockBody(node.elseBody, scope) : null;
    }

    if (node.type === "unless") {
      if (!isTruthy(evalExpr(node.cond, scope))) return evalBlockBody(node.thenBody, scope);
      return node.elseBody ? evalBlockBody(node.elseBody, scope) : null;
    }

    if (node.type === "case") {
      var subj = node.subject ? evalExpr(node.subject, scope) : null;
      for (var bi = 0; bi < node.branches.length; bi++) {
        var br = node.branches[bi];
        for (var pi = 0; pi < br.patterns.length; pi++) {
          var pVal = evalExpr(br.patterns[pi], scope);
          var matched = node.subject ? rubyCaseMatch(pVal, subj) : isTruthy(pVal);
          if (matched) return evalBlockBody(br.body, scope);
        }
      }
      return node.elseBody ? evalBlockBody(node.elseBody, scope) : null;
    }

    if (node.type === "while") {
      while (node.until ? !isTruthy(evalExpr(node.cond, scope)) : isTruthy(evalExpr(node.cond, scope))) {
        tick();
        try {
          evalBlockBody(node.body, scope);
        } catch (sig) {
          if (sig && sig.__signal === "break") return sig.value !== undefined ? sig.value : null;
          if (sig && sig.__signal === "next") continue;
          throw sig;
        }
      }
      return null;
    }

    if (node.type === "for") {
      var itVal = evalExpr(node.iter, scope);
      var fArr = [];
      if (Array.isArray(itVal)) fArr = itVal;
      else if (itVal && itVal.__rbRange) fArr = expandRange(itVal);
      else if (itVal && itVal.__rbHash) fArr = itVal.entries.map(function (e) { return [e[0], e[1]]; });
      for (var fi = 0; fi < fArr.length; fi++) {
        tick();
        var el = fArr[fi];
        if (node.targets.length === 1) {
          setVar(scope, node.targets[0], el);
        } else {
          var sub = Array.isArray(el) ? el : [el];
          for (var ti = 0; ti < node.targets.length; ti++) {
            setVar(scope, node.targets[ti], ti < sub.length ? sub[ti] : null);
          }
        }
        try {
          evalBlockBody(node.body, scope);
        } catch (sig) {
          if (sig && sig.__signal === "break") return sig.value !== undefined ? sig.value : null;
          if (sig && sig.__signal === "next") continue;
          throw sig;
        }
      }
      return itVal;
    }

    if (node.type === "begin") {
      var prevActive = activeException;
      var result = null;
      var threw = false;
      try {
        result = evalBlockBody(node.tryBody, scope);
      } catch (err) {
        if (err && err.__signal) {
          if (node.ensureBody) evalBlockBody(node.ensureBody, scope);
          throw err;
        }
        threw = true;
        var rbErr = toRubyException(err);
        var handled = false;
        for (var ri = 0; ri < node.rescues.length; ri++) {
          var resc = node.rescues[ri];
          var matches = false;
          if (!resc.classes.length) {
            matches = isSubclassOf(rbErr.__class, StandardErrorClass);
          } else {
            for (var ci = 0; ci < resc.classes.length; ci++) {
              var rCls = resolveConstPath(resc.classes[ci], scope);
              if (isSubclassOf(rbErr.__class, rCls)) { matches = true; break; }
            }
          }
          if (matches) {
            handled = true;
            activeException = rbErr;
            if (resc.varName) setVar(scope, resc.varName, rbErr);
            try {
              result = evalBlockBody(resc.body, scope);
            } finally {
              activeException = prevActive;
            }
            break;
          }
        }
        if (!handled) {
          if (node.ensureBody) evalBlockBody(node.ensureBody, scope);
          throw err;
        }
      }
      if (!threw && node.elseBody) result = evalBlockBody(node.elseBody, scope);
      if (node.ensureBody) evalBlockBody(node.ensureBody, scope);
      return result;
    }

    throw makeRubyError(RuntimeErrorClass, "Unknown AST node: " + node.type);
  }

  function evalAssign(node, scope) {
    var tg = node.target;
    var op = node.op;

    function computeNext(getCur) {
      if (op === "=") return evalExpr(node.value, scope);
      var cur = getCur();
      if (op === "||=") return isTruthy(cur) ? cur : evalExpr(node.value, scope);
      if (op === "&&=") return isTruthy(cur) ? evalExpr(node.value, scope) : cur;
      var binOp = op.slice(0, -1);
      return applyBinaryOp(binOp, cur, evalExpr(node.value, scope));
    }

    if (tg.type === "var") {
      var val = computeNext(function () {
        var lv = lookupVar(scope, tg.name);
        return lv.found ? lv.val : null;
      });
      return setVar(scope, tg.name, val);
    }
    if (tg.type === "ivar") {
      var it = getIvarTarget(scope);
      var ivVal = computeNext(function () {
        return Object.prototype.hasOwnProperty.call(it.ivars, tg.name) ? it.ivars[tg.name] : null;
      });
      it.ivars[tg.name] = ivVal;
      return ivVal;
    }
    if (tg.type === "cvar") {
      var cvOwner = getCvarOwner(scope);
      var cvVal = computeNext(function () { return lookupCvar(cvOwner, tg.name); });
      return setCvar(cvOwner, tg.name, cvVal);
    }
    if (tg.type === "const") {
      var cVal = evalExpr(node.value, scope);
      if (cVal && cVal.__rbClass && cVal.isStruct && cVal.name === "Struct") {
        cVal.name = tg.name;
      }
      return setConst(scope, tg.name, cVal);
    }
    if (tg.type === "call" && tg.receiver && tg.args.length === 0) {
      var rec = evalExpr(tg.receiver, scope);
      var allowPriv = rec === scope.selfObj;
      var propVal = computeNext(function () { return callMethod(rec, tg.name, [], {}, null, allowPriv); });
      callMethod(rec, tg.name + "=", [propVal], {}, null, allowPriv);
      return propVal;
    }
    if (tg.type === "index") {
      var idxObj = evalExpr(tg.obj, scope);
      var idxKey = evalExpr(tg.index, scope);
      var nextV = computeNext(function () {
        if (Array.isArray(idxObj)) return arraySlice(idxObj, idxKey, undefined);
        if (idxObj && idxObj.__rbHash) {
          var hi = hashFindIndex(idxObj.entries, idxKey);
          return hi >= 0 ? idxObj.entries[hi][1] : (idxObj.defaultVal !== undefined ? idxObj.defaultVal : null);
        }
        return null;
      });
      if (Array.isArray(idxObj)) {
        var ai = Math.floor(numVal(idxKey));
        if (ai < 0) ai += idxObj.length;
        idxObj[ai] = nextV;
        return nextV;
      }
      if (idxObj && idxObj.__rbHash) {
        hashSetEntry(idxObj.entries, idxKey, nextV);
        return nextV;
      }
      return callMethod(idxObj, "[]=", [idxKey, nextV], {}, null, false);
    }
    throw makeRubyError("SyntaxError", "Invalid assignment target");
  }

  // ---- File Loading & Runner ----
  function normFileName(name) {
    return String(name || "").replace(/\\/g, "/").replace(/^\.\//, "");
  }

  function resolveRelativePath(baseFile, relPath) {
    var rel = normFileName(relPath);
    if (!/\.rb$/.test(rel)) rel += ".rb";
    var baseDir = "";
    var slash = baseFile.lastIndexOf("/");
    if (slash !== -1) baseDir = baseFile.slice(0, slash + 1);
    var combined = baseDir + rel;
    var parts = combined.split("/");
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i] || parts[i] === ".") continue;
      if (parts[i] === "..") out.pop();
      else out.push(parts[i]);
    }
    return out.join("/");
  }

  function findFile(path) {
    var norm = normFileName(path);
    for (var i = 0; i < inputFiles.length; i++) {
      if (normFileName(inputFiles[i].name) === norm) return inputFiles[i];
    }
    return null;
  }

  function runFile(fileObj) {
    var key = normFileName(fileObj.name);
    if (loadedFiles[key]) return false;
    loadedFiles[key] = true;
    var prevFile = currentFileName;
    currentFileName = key;
    try {
      var stmts = parseTokens(tokenize(fileObj.content)).topLevel();
      evalBlockBody(stmts, globalScope);
    } finally {
      currentFileName = prevFile;
    }
    return true;
  }

  function loadRequiredFile(relPath, isRelative) {
    var resolved = isRelative ? resolveRelativePath(currentFileName, relPath) : resolveRelativePath("main.rb", relPath);
    var target = findFile(resolved) || findFile(normFileName(relPath).replace(/(\.rb)?$/, ".rb"));
    if (!target) throw makeRubyError(LoadErrorClass, "cannot load such file -- " + relPath);
    return runFile(target);
  }

  return {
    globalScope: globalScope,
    mainMethods: mainMethods,
    callMethod: callMethod,
    callGlobalOrSelf: callGlobalOrSelf,
    mkSym: mkSym,
    mkFloat: mkFloat,
    mkHash: mkHash,
    run: async function () {
      var entry = inputFiles.find(function (f) { return normFileName(f.name) === "main.rb"; }) || inputFiles[0] || { name: "main.rb", content: source || "" };
      var entryHasRequire = /\brequire(?:_relative)?\b/.test(entry.content);
      if (!entryHasRequire) {
        for (var i = 0; i < inputFiles.length; i++) {
          var f = inputFiles[i];
          if (/\.rb$/.test(f.name) && f !== entry) {
            runFile(f);
          }
        }
      }
      runFile(entry);
      flushPrint();
      return globalScope;
    }
  };
}
`;

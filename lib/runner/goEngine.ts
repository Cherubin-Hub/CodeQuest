/**
 * Shared Go lexer, recursive-descent AST parser, and interpreter.
 * Used by Go console lessons (goHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backtick characters or dollar-brace inside GO_ENGINE_SOURCE.
 */
export const GO_ENGINE_SOURCE = String.raw`
function __cq_go_engine(inputFiles, source, hostEnv) {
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

  var steps = 0;
  var MAX_STEPS = 250000;
  function tick() {
    if (++steps > MAX_STEPS) {
      throw new Error("Execution exceeded maximum step limit (possible infinite loop)");
    }
  }

  function goPanic(msg) {
    return { __goPanic: true, value: msg };
  }

  function goErr(msg) {
    var e = new Error(msg);
    e.__goRuntimeErr = true;
    return e;
  }

  // ---- Type helpers ----
  function typeNameStr(t) {
    if (!t) return "any";
    if (typeof t === "string") return t;
    if (t.kind === "named") {
      if (t.typeArgs && t.typeArgs.length) {
        return t.name + "[" + t.typeArgs.map(typeNameStr).join(", ") + "]";
      }
      return t.name;
    }
    if (t.kind === "slice") return "[]" + typeNameStr(t.elem);
    if (t.kind === "array") return "[" + t.len + "]" + typeNameStr(t.elem);
    if (t.kind === "map") return "map[" + typeNameStr(t.key) + "]" + typeNameStr(t.val);
    if (t.kind === "ptr") return "*" + typeNameStr(t.elem);
    if (t.kind === "func") return "func(...)";
    if (t.kind === "interface") return t.name || "interface{}";
    if (t.kind === "struct") return t.name || "struct{...}";
    return "any";
  }

  function isFloatType(t) {
    if (!t) return false;
    var s = typeof t === "string" ? t : (t.kind === "named" ? t.name : "");
    return s === "float64" || s === "float32";
  }

  function isIntType(t) {
    if (!t) return false;
    var s = typeof t === "string" ? t : (t.kind === "named" ? t.name : "");
    return s === "int" || s === "int64" || s === "int32" || s === "int16" || s === "int8" ||
           s === "uint" || s === "uint64" || s === "uint32" || s === "uint16" || s === "uint8" ||
           s === "rune" || s === "byte";
  }

  function isNumericType(t) {
    return isIntType(t) || isFloatType(t);
  }

  function inferTypeOfValue(v) {
    if (v === null || v === undefined) return "nil";
    if (typeof v === "boolean") return "bool";
    if (typeof v === "string") return "string";
    if (typeof v === "number") return Number.isInteger(v) ? "int" : "float64";
    if (v && v.__goFloat) return "float64";
    if (v && v.__goSlice) return "[]" + typeNameStr(v.elemType);
    if (v && v.__goArray) return "[" + v.items.length + "]" + typeNameStr(v.elemType);
    if (v && v.__goMap) return "map[" + typeNameStr(v.keyType) + "]" + typeNameStr(v.valType);
    if (v && v.__goPtr) return "*" + typeNameStr(v.targetType);
    if (v && v.__goStruct) return v.__typeName;
    if (v && v.__goError) return "*errors.errorString";
    if (v && v.__goFunc) return "func";
    return typeof v;
  }

  function unwrapNum(v) {
    if (v && v.__goFloat) return v.val;
    return v;
  }

  function isFloatVal(v) {
    return !!(v && v.__goFloat);
  }

  function makeFloat(n) {
    return { __goFloat: true, val: Number(n) };
  }

  function coerceToType(v, t, typeEnv) {
    if (!t) return v;
    if (typeof t === "string") t = { kind: "named", name: t };
    if (t.kind === "named" && typeEnv && typeEnv[t.name]) {
      var resolved = typeEnv[t.name];
      if (typeof resolved !== "string" && resolved.kind !== "struct" && resolved.kind !== "interface") {
        return coerceToType(v, resolved, typeEnv);
      }
    }
    if (t.kind === "named") {
      if (t.name === "float64" || t.name === "float32") {
        if (v && v.__goFloat) return v;
        if (typeof v === "number") return makeFloat(v);
      }
      if (isIntType(t)) {
        var n = unwrapNum(v);
        if (typeof n === "number") return Math.trunc(n);
      }
      if (t.name === "any" || t.name === "interface{}") return v;
    }
    return v;
  }

  function makeCell(val, type) {
    return { __goCell: true, val: val, type: type || null };
  }

  function deepCopyValue(v) {
    if (v && v.__goArray) {
      return {
        __goArray: true,
        elemType: v.elemType,
        items: v.items.map(function (c) { return makeCell(deepCopyValue(c.val), c.type); })
      };
    }
    if (v && v.__goStruct) {
      var fields = {};
      Object.keys(v.fields).forEach(function (k) {
        fields[k] = makeCell(deepCopyValue(v.fields[k].val), v.fields[k].type);
      });
      return {
        __goStruct: true,
        __typeName: v.__typeName,
        __baseName: v.__baseName,
        __def: v.__def,
        __typeArgs: v.__typeArgs,
        __typeEnv: v.__typeEnv,
        fields: fields
      };
    }
    return v;
  }

  function makeSlice(elemType, items, cap, isNil) {
    var arr = (items || []).slice();
    var c = cap !== undefined ? Math.max(cap, arr.length) : arr.length;
    var cells = [];
    for (var i = 0; i < c; i++) {
      cells.push(makeCell(i < arr.length ? arr[i] : zeroVal(elemType, null), elemType));
    }
    return {
      __goSlice: true,
      elemType: elemType || "any",
      buf: cells,
      offset: 0,
      len: arr.length,
      cap: c,
      isNil: !!isNil
    };
  }

  function sliceToArray(s) {
    if (!s || !s.__goSlice) return [];
    var out = [];
    for (var i = 0; i < s.len; i++) {
      out.push(s.buf[s.offset + i].val);
    }
    return out;
  }

  function makeMap(keyType, valType, isNil) {
    return {
      __goMap: true,
      keyType: keyType || "any",
      valType: valType || "any",
      entries: [],
      isNil: !!isNil
    };
  }

  function makeGoError(msg, wrapped) {
    return {
      __goError: true,
      message: String(msg),
      wrapped: wrapped || null
    };
  }

  function goEqual(a, b) {
    a = unwrapNum(a);
    b = unwrapNum(b);
    if (a === b) return true;
    if ((a === null || a === undefined) && (b === null || b === undefined)) return true;
    if (a && a.__goSlice && b === null) return a.isNil;
    if (b && b.__goSlice && a === null) return b.isNil;
    if (a && a.__goMap && b === null) return a.isNil;
    if (b && b.__goMap && a === null) return b.isNil;
    if (a && a.__goPtr && b && b.__goPtr) return a.cell === b.cell;
    if (a && a.__goError && b && b.__goError) return a === b;
    if (a && a.__goArray && b && b.__goArray) {
      if (a.items.length !== b.items.length) return false;
      for (var i = 0; i < a.items.length; i++) {
        if (!goEqual(a.items[i].val, b.items[i].val)) return false;
      }
      return true;
    }
    if (a && a.__goStruct && b && b.__goStruct) {
      if (a.__typeName !== b.__typeName) return false;
      var ks = Object.keys(a.fields);
      for (var j = 0; j < ks.length; j++) {
        var k = ks[j];
        if (!goEqual(a.fields[k].val, b.fields[k].val)) return false;
      }
      return true;
    }
    return false;
  }

  // ---- Type & Struct/Interface Registries ----
  var typeDefs = {};      // name -> { kind: "struct"|"interface"|"alias", ... }
  var methodsByType = {}; // baseTypeName -> { methodName: fnDef }

  function resolveTypeNode(t, typeEnv) {
    if (!t) return { kind: "named", name: "any" };
    if (typeof t === "string") t = { kind: "named", name: t };
    if (t.kind === "named" && typeEnv && typeEnv[t.name]) {
      return typeEnv[t.name];
    }
    return t;
  }

  function zeroVal(t, typeEnv) {
    if (!t) return null;
    t = resolveTypeNode(t, typeEnv);
    if (typeof t === "string") t = { kind: "named", name: t };
    if (t.kind === "slice") return makeSlice(t.elem, [], 0, true);
    if (t.kind === "map") return makeMap(t.key, t.val, true);
    if (t.kind === "ptr" || t.kind === "func" || t.kind === "interface") return null;
    if (t.kind === "array") {
      var cells = [];
      for (var i = 0; i < t.len; i++) cells.push(makeCell(zeroVal(t.elem, typeEnv), t.elem));
      return { __goArray: true, elemType: t.elem, items: cells };
    }
    if (t.kind === "struct") {
      return instantiateStruct(t.name || "struct", t, null, typeEnv);
    }
    if (t.kind === "named") {
      var n = t.name;
      if (isIntType(n)) return 0;
      if (n === "float64" || n === "float32") return makeFloat(0);
      if (n === "bool") return false;
      if (n === "string") return "";
      if (n === "error" || n === "any" || n === "interface{}") return null;
      var def = typeDefs[n];
      if (def) {
        if (def.kind === "struct") return instantiateStruct(n, def, t.typeArgs, typeEnv);
        if (def.kind === "interface") return null;
        if (def.kind === "alias") return zeroVal(def.target, typeEnv);
      }
    }
    return null;
  }

  function buildTypeEnv(def, typeArgs, outerEnv) {
    var env = {};
    if (outerEnv) Object.keys(outerEnv).forEach(function (k) { env[k] = outerEnv[k]; });
    if (def && def.typeParams && typeArgs) {
      for (var i = 0; i < def.typeParams.length; i++) {
        if (typeArgs[i]) env[def.typeParams[i].name] = typeArgs[i];
      }
    }
    return env;
  }

  function instantiateStruct(name, def, typeArgs, outerEnv) {
    var tEnv = buildTypeEnv(def, typeArgs, outerEnv);
    var fields = {};
    (def.fields || []).forEach(function (f) {
      var fType = resolveTypeNode(f.type, tEnv);
      fields[f.name] = makeCell(zeroVal(fType, tEnv), fType);
    });
    var fullName = name;
    if (typeArgs && typeArgs.length) {
      fullName = name + "[" + typeArgs.map(typeNameStr).join(", ") + "]";
    }
    return {
      __goStruct: true,
      __typeName: fullName,
      __baseName: name,
      __def: def,
      __typeArgs: typeArgs || null,
      __typeEnv: tEnv,
      fields: fields
    };
  }

  // ---- Formatting ----
  function tryCallStringer(v) {
    if (v && v.__goError) return v.message;
    if (v && (v.__goStruct || (v.__goPtr && v.cell && v.cell.val && v.cell.val.__goStruct))) {
      var m = lookupMethodOnValue(v, "String");
      if (m && m.params.length === 0) {
        var r = invokeMethod(v, m, []);
        return typeof r === "string" ? r : fmtVal(r);
      }
      var em = lookupMethodOnValue(v, "Error");
      if (em && em.params.length === 0) {
        var er = invokeMethod(v, em, []);
        return typeof er === "string" ? er : fmtVal(er);
      }
    }
    return null;
  }

  function fmtVal(v, plusV, rawMode) {
    if (v === null || v === undefined) return "<nil>";
    if (!rawMode) {
      var strRes = tryCallStringer(v);
      if (strRes !== null) return strRes;
    }
    if (typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "number") return String(v);
    if (v && v.__goFloat) return String(v.val);
    if (typeof v === "string") return v;
    if (v && v.__goError) return v.message;
    if (v && v.__goSlice) {
      var items = sliceToArray(v);
      return "[" + items.map(function (x) { return fmtVal(x, plusV, true); }).join(" ") + "]";
    }
    if (v && v.__goArray) {
      return "[" + v.items.map(function (c) { return fmtVal(c.val, plusV, true); }).join(" ") + "]";
    }
    if (v && v.__goMap) {
      var parts = v.entries.map(function (kv) {
        return fmtVal(kv[0], plusV, true) + ":" + fmtVal(kv[1], plusV, true);
      });
      return "map[" + parts.join(" ") + "]";
    }
    if (v && v.__goPtr) {
      if (!v.cell) return "<nil>";
      return "&" + fmtVal(v.cell.val, plusV, true);
    }
    if (v && v.__goStruct) {
      var keys = (v.__def && v.__def.fields) ? v.__def.fields.map(function (f) { return f.name; }) : Object.keys(v.fields);
      var inner = keys.map(function (k) {
        var fv = fmtVal(v.fields[k] ? v.fields[k].val : null, plusV, true);
        return plusV ? (k + ":" + fv) : fv;
      }).join(" ");
      return "{" + inner + "}";
    }
    if (v && v.__goFunc) return "func(...)";
    return String(v);
  }

  function formatPrintf(fmtStr, args) {
    var out = "";
    var argIdx = 0;
    var i = 0;
    while (i < fmtStr.length) {
      var ch = fmtStr.charAt(i);
      if (ch !== "%" || i + 1 >= fmtStr.length) {
        out += ch;
        i++;
        continue;
      }
      if (fmtStr.charAt(i + 1) === "%") {
        out += "%";
        i += 2;
        continue;
      }
      var j = i + 1;
      var flags = "";
      while (j < fmtStr.length && "+- #0".indexOf(fmtStr.charAt(j)) !== -1) {
        flags += fmtStr.charAt(j);
        j++;
      }
      var widthStr = "";
      while (j < fmtStr.length && /[0-9]/.test(fmtStr.charAt(j))) {
        widthStr += fmtStr.charAt(j);
        j++;
      }
      var precStr = "";
      var hasPrec = false;
      if (j < fmtStr.length && fmtStr.charAt(j) === ".") {
        hasPrec = true;
        j++;
        while (j < fmtStr.length && /[0-9]/.test(fmtStr.charAt(j))) {
          precStr += fmtStr.charAt(j);
          j++;
        }
      }
      if (j >= fmtStr.length) {
        out += fmtStr.slice(i);
        break;
      }
      var verb = fmtStr.charAt(j);
      i = j + 1;
      var val = argIdx < args.length ? args[argIdx++] : undefined;
      var num = unwrapNum(val);
      var piece = "";
      if (verb === "v") {
        piece = fmtVal(val, flags.indexOf("+") !== -1, false);
      } else if (verb === "T") {
        piece = inferTypeOfValue(val);
      } else if (verb === "s") {
        piece = fmtVal(val, false, false);
      } else if (verb === "q") {
        piece = JSON.stringify(fmtVal(val, false, false));
      } else if (verb === "t") {
        piece = val ? "true" : "false";
      } else if (verb === "d") {
        piece = String(Math.trunc(Number(num)));
      } else if (verb === "b") {
        piece = Math.trunc(Number(num)).toString(2);
      } else if (verb === "o") {
        piece = Math.trunc(Number(num)).toString(8);
      } else if (verb === "x") {
        piece = Math.trunc(Number(num)).toString(16);
      } else if (verb === "X") {
        piece = Math.trunc(Number(num)).toString(16).toUpperCase();
      } else if (verb === "c") {
        piece = String.fromCharCode(Math.trunc(Number(num)));
      } else if (verb === "f" || verb === "F") {
        var prec = hasPrec ? (precStr === "" ? 0 : parseInt(precStr, 10)) : 6;
        piece = Number(num).toFixed(prec);
      } else if (verb === "w") {
        piece = fmtVal(val, false, false);
      } else {
        piece = fmtVal(val, false, false);
      }
      if (widthStr) {
        var w = parseInt(widthStr, 10);
        var padChar = flags.indexOf("0") !== -1 ? "0" : " ";
        var leftAlign = flags.indexOf("-") !== -1;
        while (piece.length < w) {
          piece = leftAlign ? (piece + " ") : (padChar + piece);
        }
      }
      out += piece;
    }
    return out;
  }

  function formatPrintArgs(args, addSpacesAlways) {
    var out = "";
    for (var i = 0; i < args.length; i++) {
      if (i > 0) {
        if (addSpacesAlways) out += " ";
        else if (typeof args[i - 1] !== "string" && typeof args[i] !== "string") out += " ";
      }
      out += fmtVal(args[i], false, false);
    }
    return out;
  }

  // ---- Lexer with Go ASI ----
  var KEYWORDS = {
    "break":1,"default":1,"func":1,"interface":1,"select":1,"case":1,"defer":1,"go":1,
    "map":1,"struct":1,"chan":1,"else":1,"goto":1,"package":1,"switch":1,"const":1,
    "fallthrough":1,"if":1,"range":1,"type":1,"continue":1,"for":1,"import":1,"return":1,
    "var":1,"true":1,"false":1,"nil":1,"iota":1
  };

  var SEMI_END_KW = {
    "break":1,"continue":1,"fallthrough":1,"return":1,"true":1,"false":1,"nil":1,"iota":1
  };

  function shouldInsertSemi(tok) {
    if (!tok) return false;
    if (tok.type === "ident" || tok.type === "num" || tok.type === "str" || tok.type === "rune") return true;
    if (tok.type === "kw" && SEMI_END_KW[tok.value]) return true;
    if (tok.type === "op" && (tok.value === "++" || tok.value === "--")) return true;
    if (tok.type === "punc" && (tok.value === ")" || tok.value === "]" || tok.value === "}")) return true;
    return false;
  }

  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length, line = 1;
    var lastTok = null;
    var BACKTICK = 96;

    function pushTok(t) {
      tokens.push(t);
      lastTok = t;
    }

    function maybeSemi(ln) {
      if (shouldInsertSemi(lastTok)) {
        pushTok({ type: "punc", value: ";", line: ln });
      }
    }

    while (i < len) {
      var ch = src.charAt(i);
      if (ch === " " || ch === "\t" || ch === "\r") { i++; continue; }
      if (ch === "\n") {
        maybeSemi(line);
        line++;
        i++;
        continue;
      }
      if (ch === "/" && src.charAt(i + 1) === "/") {
        i += 2;
        while (i < len && src.charAt(i) !== "\n") i++;
        continue;
      }
      if (ch === "/" && src.charAt(i + 1) === "*") {
        i += 2;
        var sawNewline = false;
        while (i < len && !(src.charAt(i) === "*" && src.charAt(i + 1) === "/")) {
          if (src.charAt(i) === "\n") { line++; sawNewline = true; }
          i++;
        }
        if (i >= len) throw goErr("Unterminated block comment on line " + line);
        i += 2;
        if (sawNewline) maybeSemi(line);
        continue;
      }
      if (src.charCodeAt(i) === BACKTICK) {
        i++;
        var raw = "";
        while (i < len && src.charCodeAt(i) !== BACKTICK) {
          if (src.charAt(i) === "\n") line++;
          raw += src.charAt(i++);
        }
        if (i >= len) throw goErr("Unterminated raw string on line " + line);
        i++;
        pushTok({ type: "str", value: raw, line: line });
        continue;
      }
      if (ch === '"') {
        i++;
        var s = "";
        while (i < len && src.charAt(i) !== '"') {
          if (src.charAt(i) === "\n") throw goErr("Unterminated string on line " + line);
          if (src.charAt(i) === "\\" && i + 1 < len) {
            var nx = src.charAt(i + 1);
            i += 2;
            s += nx === "n" ? "\n" : nx === "t" ? "\t" : nx === "r" ? "\r" : nx === "\\" ? "\\" : nx === '"' ? '"' : nx;
          } else {
            s += src.charAt(i++);
          }
        }
        if (i >= len) throw goErr("Unterminated string on line " + line);
        i++;
        pushTok({ type: "str", value: s, line: line });
        continue;
      }
      if (ch === "'") {
        i++;
        var code = 0;
        if (src.charAt(i) === "\\" && i + 1 < len) {
          var esc = src.charAt(i + 1);
          i += 2;
          var resolved = esc === "n" ? "\n" : esc === "t" ? "\t" : esc === "r" ? "\r" : esc === "\\" ? "\\" : esc === "'" ? "'" : esc;
          code = resolved.charCodeAt(0);
        } else {
          code = src.charCodeAt(i++);
        }
        if (src.charAt(i) !== "'") throw goErr("Unterminated rune literal on line " + line);
        i++;
        pushTok({ type: "rune", value: code, line: line });
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src.charAt(i + 1)))) {
        var start = i;
        var isFloat = false;
        if (ch === "0" && (src.charAt(i + 1) === "x" || src.charAt(i + 1) === "X")) {
          i += 2;
          while (i < len && /[0-9a-fA-F_]/.test(src.charAt(i))) i++;
          var hex = src.slice(start, i).replace(/_/g, "");
          pushTok({ type: "num", value: parseInt(hex, 16), isFloat: false, line: line });
          continue;
        }
        if (ch === "0" && (src.charAt(i + 1) === "b" || src.charAt(i + 1) === "B")) {
          i += 2;
          while (i < len && /[01_]/.test(src.charAt(i))) i++;
          var bin = src.slice(start + 2, i).replace(/_/g, "");
          pushTok({ type: "num", value: parseInt(bin, 2), isFloat: false, line: line });
          continue;
        }
        while (i < len && /[0-9_]/.test(src.charAt(i))) i++;
        if (src.charAt(i) === "." && src.charAt(i + 1) !== "." && /[0-9]/.test(src.charAt(i + 1))) {
          isFloat = true;
          i++;
          while (i < len && /[0-9_]/.test(src.charAt(i))) i++;
        } else if (ch === ".") {
          isFloat = true;
          i++;
          while (i < len && /[0-9_]/.test(src.charAt(i))) i++;
        }
        if (src.charAt(i) === "e" || src.charAt(i) === "E") {
          isFloat = true;
          i++;
          if (src.charAt(i) === "+" || src.charAt(i) === "-") i++;
          while (i < len && /[0-9_]/.test(src.charAt(i))) i++;
        }
        var rawNum = src.slice(start, i).replace(/_/g, "");
        pushTok({ type: "num", value: isFloat ? parseFloat(rawNum) : parseInt(rawNum, 10), isFloat: isFloat, line: line });
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var idStart = i;
        while (i < len && /[A-Za-z0-9_]/.test(src.charAt(i))) i++;
        var word = src.slice(idStart, i);
        pushTok({ type: KEYWORDS[word] ? "kw" : "ident", value: word, line: line });
        continue;
      }
      var three = src.slice(i, i + 3);
      if (three === "..." || three === "<<=" || three === ">>=" || three === "&^=") {
        pushTok({ type: three === "..." ? "punc" : "op", value: three, line: line });
        i += 3;
        continue;
      }
      var two = src.slice(i, i + 2);
      if (two === ":=" || two === "==" || two === "!=" || two === "<=" || two === ">=" ||
          two === "&&" || two === "||" || two === "++" || two === "--" || two === "+=" ||
          two === "-=" || two === "*=" || two === "/=" || two === "%=" || two === "<<" ||
          two === ">>" || two === "&=" || two === "|=" || two === "^=" || two === "&^" || two === "<-") {
        pushTok({ type: "op", value: two, line: line });
        i += 2;
        continue;
      }
      if ("+-*/%&|^!<>=".indexOf(ch) !== -1) {
        pushTok({ type: "op", value: ch, line: line });
        i++;
        continue;
      }
      if ("()[]{}.,;:".indexOf(ch) !== -1) {
        pushTok({ type: "punc", value: ch, line: line });
        i++;
        continue;
      }
      throw goErr("Unexpected character '" + ch + "' on line " + line);
    }
    maybeSemi(line);
    pushTok({ type: "eof", value: "", line: line });
    return tokens;
  }

  // ---- Parser ----
  function parseTokens(tokens) {
    var pos = 0;
    var noCompositeLit = false;

    function peek(offset) {
      return tokens[Math.min(pos + (offset || 0), tokens.length - 1)];
    }
    function next() {
      var t = tokens[pos];
      if (t.type !== "eof") pos++;
      return t;
    }
    function is(type, val) {
      var t = peek();
      return t.type === type && (val === undefined || t.value === val);
    }
    function eat(type, val) {
      if (is(type, val)) return next();
      return null;
    }
    function expect(type, val, msg) {
      var t = peek();
      if (t.type === type && (val === undefined || t.value === val)) return next();
      throw goErr((msg || ("Expected " + (val || type))) + " (got '" + t.value + "' on line " + t.line + ")");
    }
    function eatSemis() {
      while (eat("punc", ";")) {}
    }

    function parseType() {
      if (eat("op", "*")) {
        return { kind: "ptr", elem: parseType() };
      }
      if (eat("punc", "[")) {
        if (eat("punc", "]")) {
          return { kind: "slice", elem: parseType() };
        }
        var lenTok = peek();
        var arrLen = 0;
        if (eat("punc", "...")) {
          arrLen = -1; // inferred length
        } else {
          var lenExpr = parseExpr();
          arrLen = lenExpr.type === "lit" ? lenExpr.value : 0;
        }
        expect("punc", "]", "Expected ']' in array type");
        return { kind: "array", len: arrLen, elem: parseType() };
      }
      if (eat("kw", "map")) {
        expect("punc", "[", "Expected '[' after map");
        var kType = parseType();
        expect("punc", "]", "Expected ']' in map type");
        var vType = parseType();
        return { kind: "map", key: kType, val: vType };
      }
      if (eat("kw", "struct")) {
        return parseStructType();
      }
      if (eat("kw", "interface")) {
        return parseInterfaceType();
      }
      if (eat("kw", "func")) {
        var fParams = parseParamList(false);
        var fRets = parseResultTypes();
        return { kind: "func", params: fParams, results: fRets };
      }
      var id = expect("ident", undefined, "Expected type name");
      var name = id.value;
      if (eat("punc", ".")) {
        var sub = expect("ident", undefined, "Expected qualified type name");
        name = name + "." + sub.value;
      }
      var typeArgs = null;
      if (is("punc", "[")) {
        var saved = pos;
        try {
          next(); // [
          typeArgs = [parseType()];
          while (eat("punc", ",")) typeArgs.push(parseType());
          expect("punc", "]", "Expected ']'");
        } catch (e) {
          pos = saved;
          typeArgs = null;
        }
      }
      return { kind: "named", name: name, typeArgs: typeArgs };
    }

    function parseStructType() {
      expect("punc", "{", "Expected '{' in struct");
      var fields = [];
      eatSemis();
      while (!is("punc", "}") && !is("eof")) {
        var embedded = false;
        var names = [];
        var fType = null;
        if (is("op", "*")) {
          embedded = true;
          fType = parseType();
          var base = fType.elem && fType.elem.name ? fType.elem.name : "Embedded";
          fields.push({ name: base, type: fType, embedded: true });
        } else {
          var firstId = expect("ident", undefined, "Expected field name");
          names.push(firstId.value);
          while (eat("punc", ",")) {
            names.push(expect("ident", undefined, "Expected field name").value);
          }
          if (is("punc", ";") || is("punc", "}") || is("str")) {
            // Embedded field: Name (no explicit type)
            embedded = true;
            fType = { kind: "named", name: names[0], typeArgs: null };
            fields.push({ name: names[0], type: fType, embedded: true });
          } else {
            fType = parseType();
            names.forEach(function (fn) {
              fields.push({ name: fn, type: fType, embedded: false });
            });
          }
        }
        // optional struct tag string
        eat("str");
        eatSemis();
      }
      expect("punc", "}", "Expected '}' closing struct");
      return { kind: "struct", fields: fields };
    }

    function parseInterfaceType() {
      expect("punc", "{", "Expected '{' in interface");
      var methods = [];
      var embeds = [];
      eatSemis();
      while (!is("punc", "}") && !is("eof")) {
        var mTok = expect("ident", undefined, "Expected interface method or constraint");
        if (is("punc", "(")) {
          var mParams = parseParamList(false);
          var mRets = parseResultTypes();
          methods.push({ name: mTok.value, params: mParams, results: mRets });
        } else {
          // embedded interface or type union like int | float64
          embeds.push(mTok.value);
          while (eat("op", "|")) {
            parseType();
          }
        }
        eatSemis();
      }
      expect("punc", "}", "Expected '}' closing interface");
      return { kind: "interface", methods: methods, embeds: embeds };
    }

    function parseTypeParams() {
      if (!is("punc", "[")) return null;
      var saved = pos;
      next(); // [
      var tps = [];
      try {
        while (!is("punc", "]") && !is("eof")) {
          var names = [expect("ident", undefined, "Expected type param name").value];
          while (eat("punc", ",")) {
            if (is("ident") && (peek(1).value === "," || peek(1).value === "]" || peek(1).value === "ident" || peek(1).type === "ident" || peek(1).type === "kw")) {
              // check if next ident is another param name vs constraint
              names.push(next().value);
            } else break;
          }
          // constraint (may be any, comparable, interface{...}, or union int | float64)
          var constraint = parseType();
          while (eat("op", "|")) parseType();
          names.forEach(function (n) { tps.push({ name: n, constraint: constraint }); });
          if (!eat("punc", ",")) break;
        }
        expect("punc", "]", "Expected ']' closing type params");
        return tps;
      } catch (e) {
        pos = saved;
        return null;
      }
    }

    function looksLikeTypeStart(t) {
      if (!t) return false;
      if (t.type === "op" && t.value === "*") return true;
      if (t.type === "punc" && t.value === "[") return true;
      if (t.type === "kw" && (t.value === "map" || t.value === "struct" || t.value === "interface" || t.value === "func")) return true;
      if (t.type === "ident") return true;
      return false;
    }

    function parseParamList(allowVariadic) {
      expect("punc", "(", "Expected '(' for parameter list");
      var params = [];
      if (eat("punc", ")")) return params;
      while (!is("punc", ")") && !is("eof")) {
        // Handle named params (a, b int) or (a ...int) or unnamed (int, string)
        var groupNames = [];
        var isVariadic = false;
        if (is("ident") && (peek(1).value === "," || peek(1).value === "..." || (looksLikeTypeStart(peek(1)) && peek(1).value !== ")" && peek(1).value !== "."))) {
          groupNames.push(next().value);
          while (eat("punc", ",")) {
            if (is("ident") && (peek(1).value === "," || peek(1).value === "..." || (looksLikeTypeStart(peek(1)) && peek(1).value !== ")" && peek(1).value !== "."))) {
              groupNames.push(next().value);
            } else {
              // Actually previous items were unnamed types!
              var pType0 = { kind: "named", name: groupNames.pop(), typeArgs: null };
              groupNames.forEach(function (gn) {
                params.push({ name: "", type: { kind: "named", name: gn, typeArgs: null }, variadic: false });
              });
              params.push({ name: "", type: pType0, variadic: false });
              groupNames = [];
              break;
            }
          }
          if (groupNames.length) {
            if (allowVariadic && eat("punc", "...")) isVariadic = true;
            var pt = parseType();
            groupNames.forEach(function (gn, idx) {
              params.push({ name: gn, type: pt, variadic: isVariadic && idx === groupNames.length - 1 });
            });
          } else {
            if (allowVariadic && eat("punc", "...")) isVariadic = true;
            var pt2 = parseType();
            params.push({ name: "", type: pt2, variadic: isVariadic });
          }
        } else {
          if (allowVariadic && eat("punc", "...")) isVariadic = true;
          var pt3 = parseType();
          params.push({ name: "", type: pt3, variadic: isVariadic });
        }
        if (!eat("punc", ",")) break;
      }
      expect("punc", ")", "Expected ')' closing parameter list");
      return params;
    }

    function parseResultTypes() {
      if (is("punc", "{") || is("punc", ";") || is("eof")) return [];
      if (is("punc", "(")) {
        return parseParamList(false);
      }
      return [{ name: "", type: parseType(), variadic: false }];
    }

    function parseBlock() {
      expect("punc", "{", "Expected '{'");
      var stmts = [];
      eatSemis();
      while (!is("punc", "}") && !is("eof")) {
        stmts.push(parseStmt());
        eatSemis();
      }
      expect("punc", "}", "Expected '}'");
      return stmts;
    }

    function parseFuncDecl() {
      expect("kw", "func", "Expected 'func'");
      var receiver = null;
      if (is("punc", "(")) {
        var rParams = parseParamList(false);
        if (rParams.length !== 1) throw goErr("Method receiver must have 1 parameter");
        var rType = rParams[0].type;
        var ptrRecv = false;
        var baseType = rType;
        if (rType.kind === "ptr") {
          ptrRecv = true;
          baseType = rType.elem;
        }
        receiver = {
          name: rParams[0].name,
          typeName: baseType.name,
          typeArgs: baseType.typeArgs || null,
          pointer: ptrRecv
        };
      }
      var fnName = expect("ident", undefined, "Expected function name").value;
      var typeParams = parseTypeParams();
      var params = parseParamList(true);
      var results = parseResultTypes();
      var body = parseBlock();
      return {
        type: "funcDecl",
        name: fnName,
        receiver: receiver,
        typeParams: typeParams,
        params: params,
        results: results,
        body: body
      };
    }

    function parseTypeDecl() {
      expect("kw", "type", "Expected 'type'");
      var specs = [];
      if (eat("punc", "(")) {
        eatSemis();
        while (!is("punc", ")") && !is("eof")) {
          specs.push(parseTypeSpec());
          eatSemis();
        }
        expect("punc", ")", "Expected ')'");
      } else {
        specs.push(parseTypeSpec());
      }
      return specs.length === 1 ? specs[0] : { type: "multiDecl", decls: specs };
    }

    function parseTypeSpec() {
      var name = expect("ident", undefined, "Expected type name").value;
      var typeParams = parseTypeParams();
      var isAlias = !!eat("op", "=");
      var target = parseType();
      return {
        type: "typeDecl",
        name: name,
        typeParams: typeParams,
        isAlias: isAlias,
        target: target
      };
    }

    function parseVarDecl(isConst) {
      next(); // var or const
      var decls = [];
      if (eat("punc", "(")) {
        eatSemis();
        while (!is("punc", ")") && !is("eof")) {
          decls.push(parseVarSpec(isConst));
          eatSemis();
        }
        expect("punc", ")", "Expected ')'");
      } else {
        decls.push(parseVarSpec(isConst));
      }
      return decls.length === 1 ? decls[0] : { type: "multiDecl", decls: decls };
    }

    function parseVarSpec(isConst) {
      var names = [expect("ident", undefined, "Expected identifier").value];
      while (eat("punc", ",")) {
        names.push(expect("ident", undefined, "Expected identifier").value);
      }
      var varType = null;
      if (!is("op", "=") && !is("punc", ";") && !is("punc", ")") && !is("eof")) {
        varType = parseType();
      }
      var values = null;
      if (eat("op", "=")) {
        values = [parseExpr()];
        while (eat("punc", ",")) values.push(parseExpr());
      }
      return {
        type: isConst ? "constDecl" : "varDecl",
        names: names,
        varType: varType,
        values: values
      };
    }

    function parseImportDecl() {
      expect("kw", "import", "Expected 'import'");
      var specs = [];
      if (eat("punc", "(")) {
        eatSemis();
        while (!is("punc", ")") && !is("eof")) {
          specs.push(parseImportSpec());
          eatSemis();
        }
        expect("punc", ")", "Expected ')'");
      } else {
        specs.push(parseImportSpec());
      }
      return { type: "importDecl", specs: specs };
    }

    function parseImportSpec() {
      var alias = null;
      if (is("ident") || is("op", ".")) {
        alias = next().value;
      }
      var pathTok = expect("str", undefined, "Expected import path string");
      return { alias: alias, path: pathTok.value };
    }

    function parseSimpleStmt(allowRange) {
      if (allowRange && is("kw", "range")) {
        next();
        return { type: "rangeHeader", targets: [], isShort: false, expr: parseExpr() };
      }
      var left = [parseExpr()];
      while (eat("punc", ",")) {
        left.push(parseExpr());
      }
      if (eat("op", ":=")) {
        if (allowRange && is("kw", "range")) {
          next();
          return { type: "rangeHeader", targets: left, isShort: true, expr: parseExpr() };
        }
        var rhs = [parseExpr()];
        while (eat("punc", ",")) rhs.push(parseExpr());
        return { type: "shortVarDecl", left: left, right: rhs };
      }
      if (eat("op", "=")) {
        if (allowRange && is("kw", "range")) {
          next();
          return { type: "rangeHeader", targets: left, isShort: false, expr: parseExpr() };
        }
        var rhs2 = [parseExpr()];
        while (eat("punc", ",")) rhs2.push(parseExpr());
        return { type: "assign", left: left, op: "=", right: rhs2 };
      }
      var t = peek();
      if (left.length === 1 && t.type === "op" &&
          (t.value === "+=" || t.value === "-=" || t.value === "*=" || t.value === "/=" || t.value === "%=")) {
        next();
        return { type: "assign", left: left, op: t.value, right: [parseExpr()] };
      }
      if (left.length === 1 && (eat("op", "++") || eat("op", "--"))) {
        var opVal = tokens[pos - 1].value;
        return { type: "incDec", target: left[0], op: opVal };
      }
      if (left.length === 1) {
        return { type: "exprStmt", expr: left[0] };
      }
      throw goErr("Unexpected expression list on line " + peek().line);
    }

    function parseIfStmt() {
      expect("kw", "if", "Expected 'if'");
      var savedNoComp = noCompositeLit;
      noCompositeLit = true;
      var first = parseSimpleStmt(false);
      var init = null;
      var cond = null;
      if (eat("punc", ";")) {
        init = first;
        cond = parseExpr();
      } else {
        if (first.type !== "exprStmt") throw goErr("Expected condition expression in if on line " + peek().line);
        cond = first.expr;
      }
      noCompositeLit = savedNoComp;
      var thenBody = parseBlock();
      var elseBody = null;
      if (eat("kw", "else")) {
        if (is("kw", "if")) {
          elseBody = [parseIfStmt()];
        } else {
          elseBody = parseBlock();
        }
      }
      return { type: "if", init: init, cond: cond, thenBody: thenBody, elseBody: elseBody };
    }

    function parseForStmt() {
      expect("kw", "for", "Expected 'for'");
      if (is("punc", "{")) {
        return { type: "for", init: null, cond: null, post: null, body: parseBlock() };
      }
      var savedNoComp = noCompositeLit;
      noCompositeLit = true;
      if (is("kw", "range")) {
        next();
        var rExpr = parseExpr();
        noCompositeLit = savedNoComp;
        return { type: "forRange", targets: [], isShort: false, iter: rExpr, body: parseBlock() };
      }
      var first = parseSimpleStmt(true);
      if (first.type === "rangeHeader") {
        noCompositeLit = savedNoComp;
        return { type: "forRange", targets: first.targets, isShort: first.isShort, iter: first.expr, body: parseBlock() };
      }
      if (eat("punc", ";")) {
        var cond = null;
        if (!is("punc", ";")) cond = parseExpr();
        expect("punc", ";", "Expected ';' in for loop");
        var post = null;
        if (!is("punc", "{")) post = parseSimpleStmt(false);
        noCompositeLit = savedNoComp;
        return { type: "for", init: first, cond: cond, post: post, body: parseBlock() };
      }
      noCompositeLit = savedNoComp;
      if (first.type !== "exprStmt") throw goErr("Invalid for condition on line " + peek().line);
      return { type: "for", init: null, cond: first.expr, post: null, body: parseBlock() };
    }

    function parseSwitchStmt() {
      expect("kw", "switch", "Expected 'switch'");
      var savedNoComp = noCompositeLit;
      noCompositeLit = true;
      var init = null;
      var tag = null;
      var isTypeSwitch = false;
      var typeVar = null;

      if (!is("punc", "{")) {
        if (eat("punc", ";")) {
          if (!is("punc", "{")) tag = parseExpr();
        } else {
          var first = parseSimpleStmt(false);
          if (eat("punc", ";")) {
            init = first;
            if (!is("punc", "{")) tag = parseExpr();
          } else if (first.type === "shortVarDecl" && first.right.length === 1 && first.right[0].type === "typeSwitchExpr") {
            isTypeSwitch = true;
            typeVar = first.left[0].name;
            tag = first.right[0].expr;
          } else if (first.type === "exprStmt" && first.expr.type === "typeSwitchExpr") {
            isTypeSwitch = true;
            tag = first.expr.expr;
          } else if (first.type === "exprStmt") {
            tag = first.expr;
          } else {
            throw goErr("Invalid switch header on line " + peek().line);
          }
        }
        if (tag && tag.type === "typeSwitchExpr") {
          isTypeSwitch = true;
          tag = tag.expr;
        }
      }
      noCompositeLit = savedNoComp;

      expect("punc", "{", "Expected '{' in switch");
      var cases = [];
      eatSemis();
      while (!is("punc", "}") && !is("eof")) {
        if (eat("kw", "case")) {
          var exprs = [];
          if (isTypeSwitch) {
            exprs.push(is("kw", "nil") ? (next(), { kind: "named", name: "nil" }) : parseType());
            while (eat("punc", ",")) {
              exprs.push(is("kw", "nil") ? (next(), { kind: "named", name: "nil" }) : parseType());
            }
          } else {
            exprs.push(parseExpr());
            while (eat("punc", ",")) exprs.push(parseExpr());
          }
          expect("punc", ":", "Expected ':' after case");
          var cStmts = [];
          eatSemis();
          while (!is("kw", "case") && !is("kw", "default") && !is("punc", "}") && !is("eof")) {
            cStmts.push(parseStmt());
            eatSemis();
          }
          cases.push({ isDefault: false, exprs: exprs, body: cStmts });
        } else if (eat("kw", "default")) {
          expect("punc", ":", "Expected ':' after default");
          var dStmts = [];
          eatSemis();
          while (!is("kw", "case") && !is("kw", "default") && !is("punc", "}") && !is("eof")) {
            dStmts.push(parseStmt());
            eatSemis();
          }
          cases.push({ isDefault: true, exprs: [], body: dStmts });
        } else {
          throw goErr("Expected 'case' or 'default' in switch on line " + peek().line);
        }
      }
      expect("punc", "}", "Expected '}' closing switch");
      return { type: "switch", init: init, tag: tag, isTypeSwitch: isTypeSwitch, typeVar: typeVar, cases: cases };
    }

    function parseStmt() {
      eatSemis();
      // Check labeled statement: ident : stmt
      if (is("ident") && peek(1).type === "punc" && peek(1).value === ":") {
        var label = next().value;
        next(); // :
        eatSemis();
        var inner = is("punc", "}") ? { type: "noop" } : parseStmt();
        return { type: "labeled", label: label, stmt: inner };
      }
      if (is("kw", "var")) return parseVarDecl(false);
      if (is("kw", "const")) return parseVarDecl(true);
      if (is("kw", "type")) return parseTypeDecl();
      if (is("kw", "if")) return parseIfStmt();
      if (is("kw", "for")) return parseForStmt();
      if (is("kw", "switch")) return parseSwitchStmt();
      if (eat("kw", "return")) {
        var rets = [];
        if (!is("punc", ";") && !is("punc", "}") && !is("eof")) {
          rets.push(parseExpr());
          while (eat("punc", ",")) rets.push(parseExpr());
        }
        return { type: "return", exprs: rets };
      }
      if (eat("kw", "defer")) {
        return { type: "defer", call: parseExpr() };
      }
      if (eat("kw", "break")) {
        var bLabel = is("ident") ? next().value : null;
        return { type: "break", label: bLabel };
      }
      if (eat("kw", "continue")) {
        var cLabel = is("ident") ? next().value : null;
        return { type: "continue", label: cLabel };
      }
      if (eat("kw", "fallthrough")) {
        return { type: "fallthrough" };
      }
      if (is("punc", "{")) {
        return { type: "block", body: parseBlock() };
      }
      return parseSimpleStmt(false);
    }

    // ---- Expression Parser ----
    function parseExpr() {
      return parseOr();
    }
    function parseOr() {
      var left = parseAnd();
      while (eat("op", "||")) left = { type: "binary", op: "||", left: left, right: parseAnd() };
      return left;
    }
    function parseAnd() {
      var left = parseCmp();
      while (eat("op", "&&")) left = { type: "binary", op: "&&", left: left, right: parseCmp() };
      return left;
    }
    function parseCmp() {
      var left = parseAdd();
      var cmpOps = { "==":1, "!=":1, "<":1, "<=":1, ">":1, ">=":1 };
      while (is("op") && cmpOps[peek().value]) {
        var op = next().value;
        left = { type: "binary", op: op, left: left, right: parseAdd() };
      }
      return left;
    }
    function parseAdd() {
      var left = parseMul();
      while (is("op") && (peek().value === "+" || peek().value === "-" || peek().value === "|" || peek().value === "^")) {
        var op = next().value;
        left = { type: "binary", op: op, left: left, right: parseMul() };
      }
      return left;
    }
    function parseMul() {
      var left = parseUnary();
      while (is("op") && (peek().value === "*" || peek().value === "/" || peek().value === "%" || peek().value === "&" || peek().value === "<<" || peek().value === ">>" || peek().value === "&^")) {
        var op = next().value;
        left = { type: "binary", op: op, left: left, right: parseUnary() };
      }
      return left;
    }
    function parseUnary() {
      if (eat("op", "!")) return { type: "unary", op: "!", expr: parseUnary() };
      if (eat("op", "-")) return { type: "unary", op: "-", expr: parseUnary() };
      if (eat("op", "+")) return { type: "unary", op: "+", expr: parseUnary() };
      if (eat("op", "^")) return { type: "unary", op: "^", expr: parseUnary() };
      if (eat("op", "&")) return { type: "addrOf", expr: parseUnary() };
      if (eat("op", "*")) return { type: "deref", expr: parseUnary() };
      return parsePostfix();
    }

    function parseCompositeLit(litType) {
      expect("punc", "{", "Expected '{' in composite literal");
      var elems = [];
      eatSemis();
      while (!is("punc", "}") && !is("eof")) {
        // Check for key: value (or elided composite literal {Field: val})
        if (is("punc", "{")) {
          elems.push({ key: null, val: parseCompositeLit(null) });
        } else {
          var first = parseExpr();
          if (eat("punc", ":")) {
            var val = is("punc", "{") ? parseCompositeLit(null) : parseExpr();
            elems.push({ key: first, val: val });
          } else {
            elems.push({ key: null, val: first });
          }
        }
        if (!eat("punc", ",")) {
          eatSemis();
          break;
        }
        eatSemis();
      }
      expect("punc", "}", "Expected '}' closing composite literal");
      return { type: "compositeLit", litType: litType, elems: elems };
    }

    function parseCallArgs() {
      expect("punc", "(", "Expected '('");
      var savedNoComp = noCompositeLit;
      noCompositeLit = false;
      var args = [];
      var hasSpread = false;
      eatSemis();
      while (!is("punc", ")") && !is("eof")) {
        args.push(parseExpr());
        if (eat("punc", "...")) {
          hasSpread = true;
          eat("punc", ",");
          eatSemis();
          break;
        }
        if (!eat("punc", ",")) {
          eatSemis();
          break;
        }
        eatSemis();
      }
      expect("punc", ")", "Expected ')'");
      noCompositeLit = savedNoComp;
      return { args: args, spread: hasSpread };
    }

    function parsePostfix() {
      var expr = parsePrimary();
      while (true) {
        if (eat("punc", ".")) {
          if (eat("punc", "(")) {
            if (eat("kw", "type")) {
              expect("punc", ")", "Expected ')' in type switch");
              expr = { type: "typeSwitchExpr", expr: expr };
            } else {
              var assertType = parseType();
              expect("punc", ")", "Expected ')' in type assertion");
              expr = { type: "typeAssert", expr: expr, targetType: assertType };
            }
          } else {
            var mem = expect("ident", undefined, "Expected member name").value;
            expr = { type: "member", obj: expr, name: mem };
          }
          continue;
        }
        if (is("punc", "(")) {
          // Special-case make(T, ...) and new(T)
          if (expr.type === "ident" && expr.name === "make") {
            next(); // (
            var saved = noCompositeLit;
            noCompositeLit = false;
            var makeType = parseType();
            var extraArgs = [];
            while (eat("punc", ",")) extraArgs.push(parseExpr());
            expect("punc", ")", "Expected ')' in make");
            noCompositeLit = saved;
            expr = { type: "makeCall", targetType: makeType, args: extraArgs };
            continue;
          }
          if (expr.type === "ident" && expr.name === "new") {
            next(); // (
            var saved2 = noCompositeLit;
            noCompositeLit = false;
            var newType = parseType();
            expect("punc", ")", "Expected ')' in new");
            noCompositeLit = saved2;
            expr = { type: "newCall", targetType: newType };
            continue;
          }
          var callInfo = parseCallArgs();
          expr = { type: "call", callee: expr, args: callInfo.args, spread: callInfo.spread };
          continue;
        }
        if (is("punc", "[")) {
          // Check if generic type args: Ident[T](...) or Ident[T]{...}
          if (expr.type === "ident" || expr.type === "member") {
            var savedPos = pos;
            try {
              next(); // [
              var tArgs = [parseType()];
              while (eat("punc", ",")) tArgs.push(parseType());
              if (eat("punc", "]") && (is("punc", "(") || (!noCompositeLit && is("punc", "{")))) {
                if (is("punc", "{")) {
                  var litT = { kind: "named", name: expr.name, typeArgs: tArgs };
                  expr = parseCompositeLit(litT);
                } else {
                  expr = { type: "typeInst", expr: expr, typeArgs: tArgs };
                }
                continue;
              }
            } catch (e) {}
            pos = savedPos;
          }
          next(); // [
          var savedNoComp2 = noCompositeLit;
          noCompositeLit = false;
          var low = null;
          var high = null;
          var isSlice = false;
          if (eat("punc", ":")) {
            isSlice = true;
            if (!is("punc", "]")) high = parseExpr();
          } else {
            low = parseExpr();
            if (eat("punc", ":")) {
              isSlice = true;
              if (!is("punc", "]")) high = parseExpr();
            }
          }
          expect("punc", "]", "Expected ']'");
          noCompositeLit = savedNoComp2;
          expr = isSlice ? { type: "sliceExpr", obj: expr, low: low, high: high } : { type: "index", obj: expr, index: low };
          continue;
        }
        if (!noCompositeLit && is("punc", "{") && (expr.type === "ident" || expr.type === "member")) {
          var tName = expr.type === "ident" ? expr.name : (expr.obj.name + "." + expr.name);
          expr = parseCompositeLit({ kind: "named", name: tName, typeArgs: null });
          continue;
        }
        break;
      }
      return expr;
    }

    function parsePrimary() {
      var t = peek();
      if (t.type === "num") {
        next();
        return { type: "lit", value: t.isFloat ? makeFloat(t.value) : t.value, isFloat: t.isFloat };
      }
      if (t.type === "str") { next(); return { type: "lit", value: t.value }; }
      if (t.type === "rune") { next(); return { type: "lit", value: t.value }; }
      if (eat("kw", "true")) return { type: "lit", value: true };
      if (eat("kw", "false")) return { type: "lit", value: false };
      if (eat("kw", "nil")) return { type: "lit", value: null };
      if (eat("kw", "iota")) return { type: "iota" };

      if (eat("punc", "(")) {
        var saved = noCompositeLit;
        noCompositeLit = false;
        var inner = parseExpr();
        expect("punc", ")", "Expected ')'");
        noCompositeLit = saved;
        return inner;
      }
      if (eat("kw", "func")) {
        var params = parseParamList(true);
        var results = parseResultTypes();
        var body = parseBlock();
        return { type: "funcLit", params: params, results: results, body: body };
      }
      if (is("punc", "[") || is("kw", "map") || is("kw", "struct")) {
        var compType = parseType();
        if (is("punc", "{")) {
          return parseCompositeLit(compType);
        }
        if (is("punc", "(")) {
          var convArgs = parseCallArgs();
          return { type: "typeConv", targetType: compType, expr: convArgs.args[0] };
        }
        throw goErr("Expected '{' or '(' after type on line " + peek().line);
      }
      if (t.type === "ident") {
        next();
        return { type: "ident", name: t.value };
      }
      throw goErr("Unexpected token '" + t.value + "' on line " + t.line);
    }

    function parseFile() {
      eatSemis();
      var pkgName = "main";
      if (eat("kw", "package")) {
        pkgName = expect("ident", undefined, "Expected package name").value;
        eatSemis();
      }
      var decls = [];
      while (!is("eof")) {
        if (is("kw", "import")) decls.push(parseImportDecl());
        else if (is("kw", "func")) decls.push(parseFuncDecl());
        else if (is("kw", "type")) decls.push(parseTypeDecl());
        else if (is("kw", "var")) decls.push(parseVarDecl(false));
        else if (is("kw", "const")) decls.push(parseVarDecl(true));
        else throw goErr("Unexpected top-level token '" + peek().value + "' on line " + peek().line);
        eatSemis();
      }
      return { packageName: pkgName, decls: decls };
    }

    return { parseFile: parseFile };
  }

  // ---- Scopes & Stdlib ----
  function newScope(parent) {
    return { parent: parent || null, cells: {}, consts: {}, types: {} };
  }

  function lookupCell(scope, name) {
    var s = scope;
    while (s) {
      if (Object.prototype.hasOwnProperty.call(s.cells, name)) return s.cells[name];
      s = s.parent;
    }
    return null;
  }

  function lookupTypeEnv(scope) {
    var out = {};
    var chain = [];
    var s = scope;
    while (s) { chain.push(s); s = s.parent; }
    for (var i = chain.length - 1; i >= 0; i--) {
      Object.keys(chain[i].types).forEach(function (k) { out[k] = chain[i].types[k]; });
    }
    return out;
  }

  var globalScope = newScope(null);
  var currentPanic = null;
  var activeIota = 0;

  // ---- Method & Interface Helpers ----
  function registerMethod(recvTypeName, fnDef) {
    if (!methodsByType[recvTypeName]) methodsByType[recvTypeName] = {};
    methodsByType[recvTypeName][fnDef.name] = fnDef;
  }

  function lookupMethodOnType(baseTypeName, methodName) {
    if (methodsByType[baseTypeName] && methodsByType[baseTypeName][methodName]) {
      return { fnDef: methodsByType[baseTypeName][methodName], embedPath: [] };
    }
    var def = typeDefs[baseTypeName];
    if (def && def.kind === "struct" && def.fields) {
      for (var i = 0; i < def.fields.length; i++) {
        var f = def.fields[i];
        if (!f.embedded) continue;
        var ft = f.type.kind === "ptr" ? f.type.elem : f.type;
        if (ft && ft.name) {
          var found = lookupMethodOnType(ft.name, methodName);
          if (found) {
            return { fnDef: found.fnDef, embedPath: [f.name].concat(found.embedPath) };
          }
        }
      }
    }
    return null;
  }

  function unwrapStructAndPath(val, embedPath) {
    var cur = val;
    for (var i = 0; i < embedPath.length; i++) {
      var st = cur && cur.__goPtr ? cur.cell.val : cur;
      if (!st || !st.__goStruct) return null;
      var cell = st.fields[embedPath[i]];
      if (!cell) return null;
      cur = cell;
    }
    return cur;
  }

  function lookupMethodOnValue(val, methodName) {
    var baseName = null;
    if (val && val.__goStruct) baseName = val.__baseName || val.__typeName;
    else if (val && val.__goPtr && val.cell && val.cell.val && val.cell.val.__goStruct) {
      baseName = val.cell.val.__baseName || val.cell.val.__typeName;
    } else if (val && val.__goPtr && val.targetType) {
      baseName = val.targetType.kind === "named" ? val.targetType.name : null;
    }
    if (!baseName) return null;
    var found = lookupMethodOnType(baseName, methodName);
    if (!found) return null;
    return {
      fnDef: found.fnDef,
      embedPath: found.embedPath,
      params: found.fnDef.params
    };
  }

  function invokeMethod(recvValOrCell, methodInfo, args) {
    var fnDef = methodInfo.fnDef;
    var target = recvValOrCell;
    if (methodInfo.embedPath && methodInfo.embedPath.length) {
      target = unwrapStructAndPath(recvValOrCell && recvValOrCell.__goCell ? recvValOrCell.val : recvValOrCell, methodInfo.embedPath);
    }
    var recvArg = null;
    if (fnDef.receiver.pointer) {
      if (target && target.__goPtr) recvArg = target;
      else if (target && target.__goCell) recvArg = { __goPtr: true, cell: target, targetType: target.type || { kind: "named", name: fnDef.receiver.typeName } };
      else recvArg = { __goPtr: true, cell: makeCell(target, { kind: "named", name: fnDef.receiver.typeName }), targetType: { kind: "named", name: fnDef.receiver.typeName } };
    } else {
      var raw = target && target.__goPtr ? target.cell.val : (target && target.__goCell ? target.val : target);
      recvArg = deepCopyValue(raw);
    }
    return callFunctionDef(fnDef, args, recvArg, null);
  }

  function satisfiesInterface(val, ifaceDef) {
    if (val === null || val === undefined) return false;
    if (ifaceDef.name === "error" || (ifaceDef.methods && ifaceDef.methods.length === 1 && ifaceDef.methods[0].name === "Error")) {
      if (val && val.__goError) return true;
    }
    var methods = ifaceDef.methods || [];
    for (var i = 0; i < methods.length; i++) {
      var m = lookupMethodOnValue(val, methods[i].name);
      if (!m) return false;
    }
    return true;
  }

  function matchesGoType(val, targetType, typeEnv) {
    var t = resolveTypeNode(targetType, typeEnv);
    if (t.kind === "named") {
      if (t.name === "nil") return val === null || val === undefined;
      if (t.name === "any" || t.name === "interface{}") return true;
      if (t.name === "int") return typeof val === "number" && Number.isInteger(val);
      if (t.name === "float64" || t.name === "float32") return !!(val && val.__goFloat) || (typeof val === "number" && !Number.isInteger(val));
      if (t.name === "string") return typeof val === "string";
      if (t.name === "bool") return typeof val === "boolean";
      if (t.name === "error") return !!(val && val.__goError) || !!lookupMethodOnValue(val, "Error");
      var def = typeDefs[t.name];
      if (def && def.kind === "interface") return satisfiesInterface(val, def);
      if (val && val.__goStruct) return val.__baseName === t.name || val.__typeName === typeNameStr(t);
      return false;
    }
    if (t.kind === "ptr") {
      if (!val || !val.__goPtr) return false;
      return matchesGoType(val.cell.val, t.elem, typeEnv);
    }
    if (t.kind === "slice") return !!(val && val.__goSlice);
    if (t.kind === "map") return !!(val && val.__goMap);
    if (t.kind === "interface") return satisfiesInterface(val, t);
    return false;
  }

  // ---- Built-in Packages ----
  function makePkg(funcs) {
    return { __goPkg: true, members: funcs };
  }

  function installBuiltins() {
    var fmtPkg = makePkg({
      Println: function () {
        var args = Array.prototype.slice.call(arguments);
        var line = formatPrintArgs(args, true);
        emitPrint(line, true);
        return [line.length + 1, null];
      },
      Print: function () {
        var args = Array.prototype.slice.call(arguments);
        var txt = formatPrintArgs(args, false);
        emitPrint(txt, false);
        return [txt.length, null];
      },
      Printf: function (fmtStr) {
        var args = Array.prototype.slice.call(arguments, 1);
        var txt = formatPrintf(String(fmtStr), args);
        if (txt.slice(-1) === "\n") emitPrint(txt.slice(0, -1), true);
        else emitPrint(txt, false);
        return [txt.length, null];
      },
      Sprintf: function (fmtStr) {
        var args = Array.prototype.slice.call(arguments, 1);
        return formatPrintf(String(fmtStr), args);
      },
      Sprint: function () {
        return formatPrintArgs(Array.prototype.slice.call(arguments), false);
      },
      Sprintln: function () {
        return formatPrintArgs(Array.prototype.slice.call(arguments), true) + "\n";
      },
      Errorf: function (fmtStr) {
        var args = Array.prototype.slice.call(arguments, 1);
        var wrapped = null;
        for (var i = 0; i < args.length; i++) {
          if (args[i] && (args[i].__goError || lookupMethodOnValue(args[i], "Error"))) {
            wrapped = args[i];
          }
        }
        return makeGoError(formatPrintf(String(fmtStr), args), wrapped);
      }
    });

    var stringsPkg = makePkg({
      TrimSpace: function (s) { return String(s).trim(); },
      Trim: function (s, cut) {
        var escCut = String(cut).replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
        var reLeft = new RegExp("^[" + escCut + "]+");
        var reRight = new RegExp("[" + escCut + "]+$");
        return String(s).replace(reLeft, "").replace(reRight, "");
      },
      TrimPrefix: function (s, p) { s = String(s); p = String(p); return s.indexOf(p) === 0 ? s.slice(p.length) : s; },
      TrimSuffix: function (s, suf) { s = String(s); suf = String(suf); return suf && s.slice(-suf.length) === suf ? s.slice(0, s.length - suf.length) : s; },
      ToUpper: function (s) { return String(s).toUpperCase(); },
      ToLower: function (s) { return String(s).toLowerCase(); },
      Split: function (s, sep) {
        s = String(s); sep = String(sep);
        var parts = sep === "" ? s.split("") : s.split(sep);
        return makeSlice("string", parts);
      },
      Fields: function (s) {
        var trimmed = String(s).trim();
        return makeSlice("string", trimmed ? trimmed.split(/\s+/) : []);
      },
      Join: function (sl, sep) {
        return sliceToArray(sl).map(String).join(String(sep));
      },
      Contains: function (s, sub) { return String(s).indexOf(String(sub)) !== -1; },
      HasPrefix: function (s, p) { return String(s).indexOf(String(p)) === 0; },
      HasSuffix: function (s, suf) { s = String(s); suf = String(suf); return suf.length === 0 || s.slice(-suf.length) === suf; },
      ReplaceAll: function (s, oldS, newS) { return String(s).split(String(oldS)).join(String(newS)); },
      Replace: function (s, oldS, newS, n) {
        s = String(s); oldS = String(oldS); newS = String(newS);
        if (n < 0) return s.split(oldS).join(newS);
        var out = s;
        for (var i = 0; i < n; i++) out = out.replace(oldS, newS);
        return out;
      },
      Index: function (s, sub) { return String(s).indexOf(String(sub)); },
      Count: function (s, sub) {
        s = String(s); sub = String(sub);
        if (!sub) return s.length + 1;
        return s.split(sub).length - 1;
      },
      Repeat: function (s, count) { return String(s).repeat(Math.max(0, count)); },
      EqualFold: function (a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }
    });

    var strconvPkg = makePkg({
      Atoi: function (s) {
        var trimmed = String(s).trim();
        if (!/^[+-]?\d+$/.test(trimmed) || trimmed !== String(s)) {
          return { __goMulti: [0, makeGoError("strconv.Atoi: parsing \"" + s + "\": invalid syntax")] };
        }
        return { __goMulti: [parseInt(trimmed, 10), null] };
      },
      Itoa: function (n) { return String(Math.trunc(unwrapNum(n))); },
      ParseFloat: function (s) {
        var str = String(s);
        if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(str)) {
          return { __goMulti: [makeFloat(0), makeGoError("strconv.ParseFloat: parsing \"" + s + "\": invalid syntax")] };
        }
        return { __goMulti: [makeFloat(parseFloat(str)), null] };
      },
      ParseBool: function (s) {
        if (s === "true" || s === "1" || s === "t" || s === "T" || s === "TRUE" || s === "True") return { __goMulti: [true, null] };
        if (s === "false" || s === "0" || s === "f" || s === "F" || s === "FALSE" || s === "False") return { __goMulti: [false, null] };
        return { __goMulti: [false, makeGoError("strconv.ParseBool: parsing \"" + s + "\": invalid syntax")] };
      },
      FormatBool: function (b) { return b ? "true" : "false"; },
      FormatInt: function (n, base) { return Math.trunc(unwrapNum(n)).toString(base || 10); }
    });

    var errorsPkg = makePkg({
      New: function (text) { return makeGoError(String(text)); },
      Is: function (err, target) {
        var cur = err;
        while (cur) {
          if (cur === target) return true;
          cur = cur.wrapped || null;
        }
        return false;
      }
    });

    var sortPkg = makePkg({
      Ints: function (sl) {
        if (!sl || !sl.__goSlice) return;
        var arr = sliceToArray(sl).map(function (x) { return unwrapNum(x); });
        arr.sort(function (a, b) { return a - b; });
        for (var i = 0; i < sl.len; i++) sl.buf[sl.offset + i].val = arr[i];
      },
      Float64s: function (sl) {
        if (!sl || !sl.__goSlice) return;
        var arr = sliceToArray(sl);
        arr.sort(function (a, b) { return unwrapNum(a) - unwrapNum(b); });
        for (var i = 0; i < sl.len; i++) sl.buf[sl.offset + i].val = arr[i];
      },
      Strings: function (sl) {
        if (!sl || !sl.__goSlice) return;
        var arr = sliceToArray(sl).map(String);
        arr.sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
        for (var i = 0; i < sl.len; i++) sl.buf[sl.offset + i].val = arr[i];
      },
      Slice: function (sl, lessFn) {
        if (!sl || !sl.__goSlice || typeof lessFn !== "function") return;
        var idxs = [];
        for (var i = 0; i < sl.len; i++) idxs.push(i);
        var vals = sliceToArray(sl);
        idxs.sort(function (a, b) {
          if (lessFn(a, b)) return -1;
          if (lessFn(b, a)) return 1;
          return 0;
        });
        for (var j = 0; j < sl.len; j++) sl.buf[sl.offset + j].val = vals[idxs[j]];
      },
      IntsAreSorted: function (sl) {
        var arr = sliceToArray(sl);
        for (var i = 1; i < arr.length; i++) if (unwrapNum(arr[i]) < unwrapNum(arr[i - 1])) return false;
        return true;
      },
      StringsAreSorted: function (sl) {
        var arr = sliceToArray(sl);
        for (var i = 1; i < arr.length; i++) if (String(arr[i]) < String(arr[i - 1])) return false;
        return true;
      }
    });

    var slicesPkg = makePkg({
      Sort: function (sl) {
        if (!sl || !sl.__goSlice) return;
        var arr = sliceToArray(sl);
        arr.sort(function (a, b) {
          var na = unwrapNum(a), nb = unwrapNum(b);
          if (typeof na === "number" && typeof nb === "number") return na - nb;
          return String(na) < String(nb) ? -1 : String(na) > String(nb) ? 1 : 0;
        });
        for (var i = 0; i < sl.len; i++) sl.buf[sl.offset + i].val = arr[i];
      },
      Contains: function (sl, target) {
        var arr = sliceToArray(sl);
        for (var i = 0; i < arr.length; i++) if (goEqual(arr[i], target)) return true;
        return false;
      },
      Index: function (sl, target) {
        var arr = sliceToArray(sl);
        for (var i = 0; i < arr.length; i++) if (goEqual(arr[i], target)) return i;
        return -1;
      },
      Reverse: function (sl) {
        if (!sl || !sl.__goSlice) return;
        var l = 0, r = sl.len - 1;
        while (l < r) {
          var tmp = sl.buf[sl.offset + l].val;
          sl.buf[sl.offset + l].val = sl.buf[sl.offset + r].val;
          sl.buf[sl.offset + r].val = tmp;
          l++; r--;
        }
      },
      Clone: function (sl) {
        if (!sl || !sl.__goSlice || sl.isNil) return sl;
        return makeSlice(sl.elemType, sliceToArray(sl));
      }
    });

    var mathPkg = makePkg({
      Pi: makeFloat(Math.PI),
      E: makeFloat(Math.E),
      Abs: function (x) { return makeFloat(Math.abs(unwrapNum(x))); },
      Max: function (a, b) { return makeFloat(Math.max(unwrapNum(a), unwrapNum(b))); },
      Min: function (a, b) { return makeFloat(Math.min(unwrapNum(a), unwrapNum(b))); },
      Sqrt: function (x) { return makeFloat(Math.sqrt(unwrapNum(x))); },
      Pow: function (x, y) { return makeFloat(Math.pow(unwrapNum(x), unwrapNum(y))); },
      Floor: function (x) { return makeFloat(Math.floor(unwrapNum(x))); },
      Ceil: function (x) { return makeFloat(Math.ceil(unwrapNum(x))); },
      Round: function (x) { return makeFloat(Math.round(unwrapNum(x))); },
      Mod: function (x, y) { return makeFloat(unwrapNum(x) % unwrapNum(y)); }
    });

    var builtinPackages = {
      "fmt": fmtPkg,
      "strings": stringsPkg,
      "strconv": strconvPkg,
      "errors": errorsPkg,
      "sort": sortPkg,
      "slices": slicesPkg,
      "math": mathPkg
    };

    // Built-in functions
    globalScope.cells["println"] = makeCell(function () {
      var args = Array.prototype.slice.call(arguments);
      emitPrint(formatPrintArgs(args, true), true);
    });
    globalScope.cells["print"] = makeCell(function () {
      var args = Array.prototype.slice.call(arguments);
      emitPrint(formatPrintArgs(args, false), false);
    });
    globalScope.cells["len"] = makeCell(function (v) {
      if (v === null || v === undefined) return 0;
      if (typeof v === "string") return v.length;
      if (v.__goSlice) return v.len;
      if (v.__goArray) return v.items.length;
      if (v.__goMap) return v.entries.length;
      return 0;
    });
    globalScope.cells["cap"] = makeCell(function (v) {
      if (v === null || v === undefined) return 0;
      if (v.__goSlice) return v.cap;
      if (v.__goArray) return v.items.length;
      return 0;
    });
    globalScope.cells["append"] = makeCell(function (sl) {
      var extras = Array.prototype.slice.call(arguments, 1);
      if (!sl || sl.isNil) {
        return makeSlice(sl ? sl.elemType : "any", extras, extras.length, false);
      }
      var needed = sl.len + extras.length;
      if (sl.offset + needed <= sl.buf.length && needed <= sl.cap) {
        for (var i = 0; i < extras.length; i++) {
          sl.buf[sl.offset + sl.len + i].val = extras[i];
        }
        return {
          __goSlice: true,
          elemType: sl.elemType,
          buf: sl.buf,
          offset: sl.offset,
          len: needed,
          cap: sl.cap,
          isNil: false
        };
      }
      var newCap = Math.max(sl.cap > 0 ? sl.cap * 2 : needed, needed);
      var cur = sliceToArray(sl).concat(extras);
      return makeSlice(sl.elemType, cur, newCap, false);
    });
    globalScope.cells["copy"] = makeCell(function (dst, src) {
      if (!dst || !dst.__goSlice || !src) return 0;
      var srcItems = typeof src === "string" ? src.split("").map(function (c) { return c.charCodeAt(0); }) : sliceToArray(src);
      var n = Math.min(dst.len, srcItems.length);
      for (var i = 0; i < n; i++) {
        dst.buf[dst.offset + i].val = srcItems[i];
      }
      return n;
    });
    globalScope.cells["delete"] = makeCell(function (m, key) {
      if (!m || !m.__goMap || m.isNil) return;
      for (var i = 0; i < m.entries.length; i++) {
        if (goEqual(m.entries[i][0], key)) {
          m.entries.splice(i, 1);
          return;
        }
      }
    });
    globalScope.cells["clear"] = makeCell(function (col) {
      if (!col) return;
      if (col.__goMap) col.entries.length = 0;
      else if (col.__goSlice) {
        for (var i = 0; i < col.len; i++) col.buf[col.offset + i].val = zeroVal(col.elemType, null);
      }
    });
    globalScope.cells["min"] = makeCell(function () {
      var args = Array.prototype.slice.call(arguments);
      var best = args[0];
      for (var i = 1; i < args.length; i++) {
        var a = unwrapNum(args[i]), b = unwrapNum(best);
        if (a < b) best = args[i];
      }
      return best;
    });
    globalScope.cells["max"] = makeCell(function () {
      var args = Array.prototype.slice.call(arguments);
      var best = args[0];
      for (var i = 1; i < args.length; i++) {
        var a = unwrapNum(args[i]), b = unwrapNum(best);
        if (a > b) best = args[i];
      }
      return best;
    });
    globalScope.cells["panic"] = makeCell(function (v) {
      throw goPanic(v);
    });
    globalScope.cells["recover"] = makeCell(function () {
      if (currentPanic) {
        var v = currentPanic.value;
        currentPanic = null;
        return v;
      }
      return null;
    });

    // Built-in error interface
    typeDefs["error"] = { kind: "interface", name: "error", methods: [{ name: "Error", params: [], results: [{ type: "string" }] }] };
    typeDefs["any"] = { kind: "interface", name: "any", methods: [] };

    return builtinPackages;
  }

  var builtinPackages = installBuiltins();

  // ---- Evaluator ----
  function callFunctionDef(fnDef, args, recvVal, typeArgs) {
    var fnScope = newScope(fnDef.closureScope || globalScope);
    if (fnDef.typeParams && typeArgs) {
      for (var tp = 0; tp < fnDef.typeParams.length; tp++) {
        if (typeArgs[tp]) fnScope.types[fnDef.typeParams[tp].name] = typeArgs[tp];
      }
    }
    if (fnDef.receiver && fnDef.receiver.typeArgs) {
      var rawRecv = recvVal && recvVal.__goPtr && recvVal.cell ? recvVal.cell.val : recvVal;
      if (rawRecv && rawRecv.__typeArgs) {
        for (var rtp = 0; rtp < fnDef.receiver.typeArgs.length; rtp++) {
          var ta = fnDef.receiver.typeArgs[rtp];
          if (ta && ta.name && rawRecv.__typeArgs[rtp]) {
            fnScope.types[ta.name] = rawRecv.__typeArgs[rtp];
          }
        }
      }
    }
    var tEnv = lookupTypeEnv(fnScope);

    if (fnDef.receiver && fnDef.receiver.name && fnDef.receiver.name !== "_") {
      var rType = fnDef.receiver.pointer
        ? { kind: "ptr", elem: { kind: "named", name: fnDef.receiver.typeName } }
        : { kind: "named", name: fnDef.receiver.typeName };
      fnScope.cells[fnDef.receiver.name] = makeCell(recvVal, rType);
    }

    var params = fnDef.params || [];
    for (var i = 0; i < params.length; i++) {
      var p = params[i];
      var pType = resolveTypeNode(p.type, tEnv);
      var val;
      if (p.variadic) {
        var rest = args.slice(i);
        val = makeSlice(pType, rest, rest.length, rest.length === 0);
        pType = { kind: "slice", elem: pType };
      } else {
        val = i < args.length ? deepCopyValue(coerceToType(args[i], pType, tEnv)) : zeroVal(pType, tEnv);
      }
      if (p.name && p.name !== "_") {
        fnScope.cells[p.name] = makeCell(val, pType);
      }
    }

    // Named return values
    var namedRetNames = [];
    (fnDef.results || []).forEach(function (res) {
      if (res.name) {
        namedRetNames.push(res.name);
        var rt = resolveTypeNode(res.type, tEnv);
        if (res.name !== "_") fnScope.cells[res.name] = makeCell(zeroVal(rt, tEnv), rt);
      }
    });

    var defers = [];
    var retVal = undefined;
    var activePanic = null;

    try {
      var sig = evalBlock(fnDef.body, fnScope, defers);
      if (sig && sig.__signal === "return") {
        if (sig.values.length === 0 && namedRetNames.length > 0) {
          var nr = namedRetNames.map(function (n) { return fnScope.cells[n].val; });
          retVal = nr.length === 1 ? nr[0] : { __goMulti: nr };
        } else if (sig.values.length === 0) {
          retVal = undefined;
        } else if (sig.values.length === 1) {
          retVal = sig.values[0];
        } else {
          retVal = { __goMulti: sig.values };
        }
      } else if (namedRetNames.length > 0) {
        var nr2 = namedRetNames.map(function (n) { return fnScope.cells[n].val; });
        retVal = nr2.length === 1 ? nr2[0] : { __goMulti: nr2 };
      }
    } catch (e) {
      if (e && e.__goPanic) activePanic = e;
      else throw e;
    }

    // Run defers in LIFO order
    for (var d = defers.length - 1; d >= 0; d--) {
      var prevPanic = currentPanic;
      currentPanic = activePanic;
      try {
        defers[d]();
      } catch (de) {
        if (de && de.__goPanic) currentPanic = de;
        else throw de;
      }
      activePanic = currentPanic;
      currentPanic = prevPanic;
    }

    if (activePanic) throw activePanic;
    return retVal;
  }

  function wrapJsCallable(fnDef, typeArgs) {
    var fn = function () {
      var args = Array.prototype.slice.call(arguments);
      return callFunctionDef(fnDef, args, null, typeArgs || null);
    };
    fn.__goFunc = true;
    fn.__fnDef = fnDef;
    return fn;
  }

  function evalTypeConv(targetType, val, scope) {
    var tEnv = lookupTypeEnv(scope);
    var t = resolveTypeNode(targetType, tEnv);
    if (t.kind === "slice" && t.elem && t.elem.name === "byte" && typeof val === "string") {
      var bytes = [];
      for (var i = 0; i < val.length; i++) bytes.push(val.charCodeAt(i));
      return makeSlice("byte", bytes);
    }
    if (t.kind === "slice" && t.elem && t.elem.name === "rune" && typeof val === "string") {
      var runes = Array.from(val).map(function (c) { return c.codePointAt(0); });
      return makeSlice("rune", runes);
    }
    if (t.kind === "named") {
      if (isIntType(t)) return Math.trunc(Number(unwrapNum(val)));
      if (t.name === "float64" || t.name === "float32") return makeFloat(Number(unwrapNum(val)));
      if (t.name === "string") {
        if (typeof val === "number") return String.fromCodePoint(Math.trunc(val));
        if (val && val.__goSlice) {
          return sliceToArray(val).map(function (c) { return String.fromCodePoint(c); }).join("");
        }
        return String(val);
      }
      if (t.name === "bool") return !!val;
    }
    return coerceToType(val, t, tEnv);
  }

  function evalStructFieldCell(stVal, fieldName) {
    var st = stVal && stVal.__goPtr ? stVal.cell.val : stVal;
    if (!st || !st.__goStruct) throw goPanic("runtime error: invalid memory address or nil pointer dereference");
    if (Object.prototype.hasOwnProperty.call(st.fields, fieldName)) return st.fields[fieldName];
    var def = st.__def;
    if (def && def.fields) {
      for (var i = 0; i < def.fields.length; i++) {
        var f = def.fields[i];
        if (!f.embedded) continue;
        var subVal = st.fields[f.name] ? st.fields[f.name].val : null;
        try {
          return evalStructFieldCell(subVal, fieldName);
        } catch (e) {}
      }
    }
    throw goErr("Field '" + fieldName + "' not found on " + st.__typeName);
  }

  function evalLValue(expr, scope) {
    if (expr.type === "ident") {
      if (expr.name === "_") return { __discard: true };
      var c = lookupCell(scope, expr.name);
      if (!c) throw goErr("Undefined variable: " + expr.name);
      return c;
    }
    if (expr.type === "deref") {
      var pv = evalExpr(expr.expr, scope);
      if (!pv || !pv.__goPtr || !pv.cell) throw goPanic("runtime error: invalid memory address or nil pointer dereference");
      return pv.cell;
    }
    if (expr.type === "member") {
      var ov = evalExpr(expr.obj, scope);
      return evalStructFieldCell(ov, expr.name);
    }
    if (expr.type === "index") {
      var col = evalExpr(expr.obj, scope);
      var idx = evalExpr(expr.index, scope);
      if (col && col.__goSlice) {
        var i = Math.trunc(unwrapNum(idx));
        if (i < 0 || i >= col.len) throw goPanic("runtime error: index out of range [" + i + "] with length " + col.len);
        return col.buf[col.offset + i];
      }
      if (col && col.__goArray) {
        var ai = Math.trunc(unwrapNum(idx));
        if (ai < 0 || ai >= col.items.length) throw goPanic("runtime error: index out of range [" + ai + "]");
        return col.items[ai];
      }
      if (col && col.__goMap) {
        if (col.isNil) throw goPanic("assignment to entry in nil map");
        return { __mapSlot: true, map: col, key: idx };
      }
    }
    throw goErr("Expression is not assignable");
  }

  function assignToTarget(targetExpr, val, scope, isShort) {
    if (targetExpr.type === "ident") {
      if (targetExpr.name === "_") return;
      if (isShort) {
        var t = inferTypeOfValue(val);
        scope.cells[targetExpr.name] = makeCell(deepCopyValue(val), t);
        return;
      }
    }
    var lv = evalLValue(targetExpr, scope);
    if (lv.__discard) return;
    if (lv.__mapSlot) {
      var m = lv.map;
      for (var i = 0; i < m.entries.length; i++) {
        if (goEqual(m.entries[i][0], lv.key)) {
          m.entries[i][1] = deepCopyValue(val);
          return;
        }
      }
      m.entries.push([lv.key, deepCopyValue(val)]);
      return;
    }
    var tEnv = lookupTypeEnv(scope);
    lv.val = deepCopyValue(coerceToType(val, lv.type, tEnv));
  }

  function evalCompositeLit(node, scope) {
    var tEnv = lookupTypeEnv(scope);
    var t = resolveTypeNode(node.litType, tEnv);
    if (t.kind === "named" && typeDefs[t.name]) {
      var def = typeDefs[t.name];
      if (def.kind === "struct") {
        var inst = instantiateStruct(t.name, def, t.typeArgs, tEnv);
        var hasKeys = node.elems.some(function (e) { return e.key !== null; });
        if (hasKeys) {
          node.elems.forEach(function (e) {
            var fn = e.key.name;
            var cell = inst.fields[fn];
            if (!cell) throw goErr("Unknown struct field '" + fn + "' on " + t.name);
            var v = evalCompositeElem(e.val, cell.type, scope);
            cell.val = deepCopyValue(coerceToType(v, cell.type, tEnv));
          });
        } else {
          node.elems.forEach(function (e, idx) {
            var fDef = def.fields[idx];
            if (!fDef) throw goErr("Too many values in struct literal for " + t.name);
            var cell = inst.fields[fDef.name];
            var v = evalCompositeElem(e.val, cell.type, scope);
            cell.val = deepCopyValue(coerceToType(v, cell.type, tEnv));
          });
        }
        return inst;
      }
    }
    if (t.kind === "slice") {
      var elemT = resolveTypeNode(t.elem, tEnv);
      var items = node.elems.map(function (e) {
        return coerceToType(evalCompositeElem(e.val, elemT, scope), elemT, tEnv);
      });
      return makeSlice(elemT, items, items.length, false);
    }
    if (t.kind === "array") {
      var aElemT = resolveTypeNode(t.elem, tEnv);
      var len = t.len < 0 ? node.elems.length : t.len;
      var cells = [];
      for (var i = 0; i < len; i++) {
        var v = i < node.elems.length ? coerceToType(evalCompositeElem(node.elems[i].val, aElemT, scope), aElemT, tEnv) : zeroVal(aElemT, tEnv);
        cells.push(makeCell(deepCopyValue(v), aElemT));
      }
      return { __goArray: true, elemType: aElemT, items: cells };
    }
    if (t.kind === "map") {
      var kt = resolveTypeNode(t.key, tEnv);
      var vt = resolveTypeNode(t.val, tEnv);
      var m = makeMap(kt, vt, false);
      node.elems.forEach(function (e) {
        var k = coerceToType(evalCompositeElem(e.key, kt, scope), kt, tEnv);
        var v = coerceToType(evalCompositeElem(e.val, vt, scope), vt, tEnv);
        var found = false;
        for (var j = 0; j < m.entries.length; j++) {
          if (goEqual(m.entries[j][0], k)) { m.entries[j][1] = v; found = true; break; }
        }
        if (!found) m.entries.push([k, v]);
      });
      return m;
    }
    throw goErr("Unsupported composite literal type: " + typeNameStr(t));
  }

  function evalCompositeElem(node, expectedType, scope) {
    if (node.type === "compositeLit" && !node.litType) {
      return evalCompositeLit({ type: "compositeLit", litType: expectedType, elems: node.elems }, scope);
    }
    return evalExpr(node, scope);
  }

  function evalRhsList(exprs, expectedCount, scope) {
    if (exprs.length === 1 && expectedCount > 1) {
      var e = exprs[0];
      if (e.type === "index") {
        var col = evalExpr(e.obj, scope);
        var idx = evalExpr(e.index, scope);
        if (col && col.__goMap) {
          if (!col.isNil) {
            for (var i = 0; i < col.entries.length; i++) {
              if (goEqual(col.entries[i][0], idx)) return [col.entries[i][1], true];
            }
          }
          return [zeroVal(col.valType, lookupTypeEnv(scope)), false];
        }
      }
      if (e.type === "typeAssert") {
        var val = evalExpr(e.expr, scope);
        var tEnv = lookupTypeEnv(scope);
        var ok = matchesGoType(val, e.targetType, tEnv);
        return [ok ? val : zeroVal(e.targetType, tEnv), ok];
      }
      var res = evalExpr(e, scope);
      if (res && res.__goMulti) return res.__goMulti;
    }
    return exprs.map(function (ex) { return evalExpr(ex, scope); });
  }

  function evalExpr(expr, scope) {
    tick();
    if (!expr) return null;
    if (expr.type === "lit") return expr.value;
    if (expr.type === "iota") return activeIota;
    if (expr.type === "ident") {
      var cell = lookupCell(scope, expr.name);
      if (cell) return cell.val;
      if (expr.name === "int" || expr.name === "int64" || expr.name === "int32" || expr.name === "float64" ||
          expr.name === "float32" || expr.name === "string" || expr.name === "bool" || expr.name === "rune" || expr.name === "byte") {
        return { __goTypeRef: { kind: "named", name: expr.name } };
      }
      if (typeDefs[expr.name]) {
        return { __goTypeRef: { kind: "named", name: expr.name } };
      }
      throw goErr("Undefined identifier: " + expr.name);
    }
    if (expr.type === "funcLit") {
      var fnDef = {
        type: "funcDecl",
        name: "(anon)",
        receiver: null,
        typeParams: null,
        params: expr.params,
        results: expr.results,
        body: expr.body,
        closureScope: scope
      };
      return wrapJsCallable(fnDef, null);
    }
    if (expr.type === "compositeLit") {
      return evalCompositeLit(expr, scope);
    }
    if (expr.type === "typeConv") {
      return evalTypeConv(expr.targetType, evalExpr(expr.expr, scope), scope);
    }
    if (expr.type === "makeCall") {
      var tEnv = lookupTypeEnv(scope);
      var mt = resolveTypeNode(expr.targetType, tEnv);
      var mArgs = expr.args.map(function (a) { return unwrapNum(evalExpr(a, scope)); });
      if (mt.kind === "slice") {
        var ln = mArgs[0] || 0;
        var cp = mArgs.length > 1 ? mArgs[1] : ln;
        var elemT = resolveTypeNode(mt.elem, tEnv);
        var items = [];
        for (var i = 0; i < ln; i++) items.push(zeroVal(elemT, tEnv));
        return makeSlice(elemT, items, cp, false);
      }
      if (mt.kind === "map") {
        return makeMap(resolveTypeNode(mt.key, tEnv), resolveTypeNode(mt.val, tEnv), false);
      }
      return zeroVal(mt, tEnv);
    }
    if (expr.type === "newCall") {
      var nEnv = lookupTypeEnv(scope);
      var nt = resolveTypeNode(expr.targetType, nEnv);
      return { __goPtr: true, cell: makeCell(zeroVal(nt, nEnv), nt), targetType: nt };
    }
    if (expr.type === "addrOf") {
      if (expr.expr.type === "compositeLit") {
        var st = evalCompositeLit(expr.expr, scope);
        var stType = expr.expr.litType;
        return { __goPtr: true, cell: makeCell(st, stType), targetType: stType };
      }
      var lv = evalLValue(expr.expr, scope);
      return { __goPtr: true, cell: lv, targetType: lv.type };
    }
    if (expr.type === "deref") {
      var pv = evalExpr(expr.expr, scope);
      if (!pv || !pv.__goPtr || !pv.cell) throw goPanic("runtime error: invalid memory address or nil pointer dereference");
      return pv.cell.val;
    }
    if (expr.type === "typeAssert") {
      var tv = evalExpr(expr.expr, scope);
      var tEnv2 = lookupTypeEnv(scope);
      if (!matchesGoType(tv, expr.targetType, tEnv2)) {
        throw goPanic("interface conversion: interface {} is " + inferTypeOfValue(tv) + ", not " + typeNameStr(expr.targetType));
      }
      return tv;
    }
    if (expr.type === "member") {
      var ov = evalExpr(expr.obj, scope);
      if (ov && ov.__goPkg) {
        if (!Object.prototype.hasOwnProperty.call(ov.members, expr.name)) {
          throw goErr("Undefined package member: " + expr.name);
        }
        return ov.members[expr.name];
      }
      if (ov && ov.__goError && expr.name === "Error") {
        return function () { return ov.message; };
      }
      // Check method value first if not a struct field
      if (ov && (ov.__goStruct || (ov.__goPtr && ov.cell && ov.cell.val && ov.cell.val.__goStruct))) {
        try {
          return evalStructFieldCell(ov, expr.name).val;
        } catch (fe) {
          var mi = lookupMethodOnValue(ov, expr.name);
          if (mi) {
            return function () {
              return invokeMethod(ov, mi, Array.prototype.slice.call(arguments));
            };
          }
          throw fe;
        }
      }
      throw goErr("Cannot access member '" + expr.name + "'");
    }
    if (expr.type === "index") {
      var col = evalExpr(expr.obj, scope);
      var idx = evalExpr(expr.index, scope);
      if (typeof col === "string") {
        var si = Math.trunc(unwrapNum(idx));
        return col.charCodeAt(si);
      }
      if (col && col.__goSlice) {
        var sli = Math.trunc(unwrapNum(idx));
        if (sli < 0 || sli >= col.len) throw goPanic("runtime error: index out of range [" + sli + "]");
        return col.buf[col.offset + sli].val;
      }
      if (col && col.__goArray) {
        var ari = Math.trunc(unwrapNum(idx));
        if (ari < 0 || ari >= col.items.length) throw goPanic("runtime error: index out of range [" + ari + "]");
        return col.items[ari].val;
      }
      if (col && col.__goMap) {
        if (!col.isNil) {
          for (var mi2 = 0; mi2 < col.entries.length; mi2++) {
            if (goEqual(col.entries[mi2][0], idx)) return col.entries[mi2][1];
          }
        }
        return zeroVal(col.valType, lookupTypeEnv(scope));
      }
      throw goErr("Cannot index value");
    }
    if (expr.type === "sliceExpr") {
      var target = evalExpr(expr.obj, scope);
      var lo = expr.low ? Math.trunc(unwrapNum(evalExpr(expr.low, scope))) : 0;
      if (typeof target === "string") {
        var hiS = expr.high ? Math.trunc(unwrapNum(evalExpr(expr.high, scope))) : target.length;
        return target.slice(lo, hiS);
      }
      if (target && target.__goSlice) {
        var hi = expr.high ? Math.trunc(unwrapNum(evalExpr(expr.high, scope))) : target.len;
        if (lo < 0 || hi < lo || hi > target.cap) throw goPanic("runtime error: slice bounds out of range");
        return {
          __goSlice: true,
          elemType: target.elemType,
          buf: target.buf,
          offset: target.offset + lo,
          len: hi - lo,
          cap: target.cap - lo,
          isNil: false
        };
      }
      if (target && target.__goArray) {
        var hiA = expr.high ? Math.trunc(unwrapNum(evalExpr(expr.high, scope))) : target.items.length;
        return {
          __goSlice: true,
          elemType: target.elemType,
          buf: target.items,
          offset: lo,
          len: hiA - lo,
          cap: target.items.length - lo,
          isNil: false
        };
      }
      throw goErr("Cannot slice value");
    }
    if (expr.type === "typeInst") {
      var baseFn = evalExpr(expr.expr, scope);
      if (baseFn && baseFn.__fnDef) {
        var tEnv3 = lookupTypeEnv(scope);
        var resolvedArgs = expr.typeArgs.map(function (ta) { return resolveTypeNode(ta, tEnv3); });
        return wrapJsCallable(baseFn.__fnDef, resolvedArgs);
      }
      return baseFn;
    }
    if (expr.type === "call") {
      var rawArgs = expr.args.map(function (a) { return evalExpr(a, scope); });
      if (expr.spread && rawArgs.length > 0) {
        var last = rawArgs.pop();
        if (last && last.__goSlice) rawArgs = rawArgs.concat(sliceToArray(last));
      }
      // Method call on addressable receiver
      if (expr.callee.type === "member") {
        var recvObj = evalExpr(expr.callee.obj, scope);
        if (recvObj && recvObj.__goPkg) {
          var pkgFn = recvObj.members[expr.callee.name];
          if (typeof pkgFn !== "function") throw goErr("Undefined function: " + expr.callee.name);
          return pkgFn.apply(null, rawArgs);
        }
        if (recvObj && recvObj.__goError && expr.callee.name === "Error") {
          return recvObj.message;
        }
        var mInfo = lookupMethodOnValue(recvObj, expr.callee.name);
        if (mInfo) {
          var recvArg = recvObj;
          if (mInfo.fnDef.receiver.pointer && recvObj && recvObj.__goStruct) {
            // Try to get addressable cell if obj was ident/member/index
            try { recvArg = evalLValue(expr.callee.obj, scope); } catch (e) {}
          }
          return invokeMethod(recvArg, mInfo, rawArgs);
        }
      }
      var callee = evalExpr(expr.callee, scope);
      if (callee && callee.__goTypeRef) {
        return evalTypeConv(callee.__goTypeRef, rawArgs[0], scope);
      }
      if (typeof callee !== "function") throw goErr("Value is not callable");
      // Generic type inference if function has typeParams and wasn't explicitly instantiated
      if (callee.__fnDef && callee.__fnDef.typeParams && callee.__fnDef.typeParams.length) {
        var inferred = inferGenericTypeArgs(callee.__fnDef, rawArgs);
        return callFunctionDef(callee.__fnDef, rawArgs, null, inferred);
      }
      return callee.apply(null, rawArgs);
    }
    if (expr.type === "unary") {
      var uv = evalExpr(expr.expr, scope);
      if (expr.op === "!") return !uv;
      if (expr.op === "-") return isFloatVal(uv) ? makeFloat(-uv.val) : -uv;
      if (expr.op === "+") return uv;
      if (expr.op === "^") return ~unwrapNum(uv);
    }
    if (expr.type === "binary") {
      if (expr.op === "&&") return !!evalExpr(expr.left, scope) && !!evalExpr(expr.right, scope);
      if (expr.op === "||") return !!evalExpr(expr.left, scope) || !!evalExpr(expr.right, scope);
      var lv = evalExpr(expr.left, scope);
      var rv = evalExpr(expr.right, scope);
      if (expr.op === "==") return goEqual(lv, rv);
      if (expr.op === "!=") return !goEqual(lv, rv);
      var ln = unwrapNum(lv);
      var rn = unwrapNum(rv);
      var eitherFloat = isFloatVal(lv) || isFloatVal(rv);
      if (expr.op === "+") {
        if (typeof ln === "string" || typeof rn === "string") return String(ln) + String(rn);
        return eitherFloat ? makeFloat(ln + rn) : (ln + rn);
      }
      if (expr.op === "-") return eitherFloat ? makeFloat(ln - rn) : (ln - rn);
      if (expr.op === "*") return eitherFloat ? makeFloat(ln * rn) : (ln * rn);
      if (expr.op === "/") {
        if (rn === 0) throw goPanic("runtime error: integer divide by zero");
        return eitherFloat ? makeFloat(ln / rn) : Math.trunc(ln / rn);
      }
      if (expr.op === "%") {
        if (rn === 0) throw goPanic("runtime error: integer divide by zero");
        return ln % rn;
      }
      if (expr.op === "<") return ln < rn;
      if (expr.op === "<=") return ln <= rn;
      if (expr.op === ">") return ln > rn;
      if (expr.op === ">=") return ln >= rn;
      if (expr.op === "&") return ln & rn;
      if (expr.op === "|") return ln | rn;
      if (expr.op === "^") return ln ^ rn;
      if (expr.op === "<<") return ln << rn;
      if (expr.op === ">>") return ln >> rn;
      if (expr.op === "&^") return ln & ~rn;
    }
    return null;
  }

  function inferGenericTypeArgs(fnDef, rawArgs) {
    var map = {};
    for (var i = 0; i < fnDef.params.length && i < rawArgs.length; i++) {
      var pt = fnDef.params[i].type;
      var arg = rawArgs[i];
      if (pt.kind === "named" && !map[pt.name]) {
        map[pt.name] = inferTypeNodeFromVal(arg);
      } else if (pt.kind === "slice" && pt.elem && pt.elem.kind === "named" && arg && arg.__goSlice && !map[pt.elem.name]) {
        map[pt.elem.name] = typeof arg.elemType === "string" ? { kind: "named", name: arg.elemType } : arg.elemType;
      }
    }
    return fnDef.typeParams.map(function (tp) { return map[tp.name] || { kind: "named", name: "any" }; });
  }

  function inferTypeNodeFromVal(v) {
    if (typeof v === "string") return { kind: "named", name: "string" };
    if (typeof v === "boolean") return { kind: "named", name: "bool" };
    if (typeof v === "number") return { kind: "named", name: "int" };
    if (v && v.__goFloat) return { kind: "named", name: "float64" };
    if (v && v.__goStruct) return { kind: "named", name: v.__baseName || v.__typeName };
    return { kind: "named", name: "any" };
  }

  function evalDecl(decl, scope) {
    if (!decl) return;
    if (decl.type === "multiDecl") {
      var prevConstType = null;
      var prevConstValues = null;
      for (var i = 0; i < decl.decls.length; i++) {
        activeIota = i;
        var sub = decl.decls[i];
        if (sub.type === "constDecl") {
          if (sub.values) {
            prevConstType = sub.varType;
            prevConstValues = sub.values;
          } else if (prevConstValues) {
            sub = {
              type: "constDecl",
              names: sub.names,
              varType: sub.varType || prevConstType,
              values: prevConstValues
            };
          }
        }
        evalDecl(sub, scope);
      }
      activeIota = 0;
      return;
    }
    if (decl.type === "importDecl") {
      decl.specs.forEach(function (sp) {
        if (sp.alias === "_") return;
        var pkg = builtinPackages[sp.path];
        if (pkg) {
          var bindName = sp.alias || sp.path.split("/").pop();
          scope.cells[bindName] = makeCell(pkg, "package");
        }
      });
      return;
    }
    if (decl.type === "typeDecl") {
      var def = decl.target;
      if (def.kind === "struct" || def.kind === "interface") {
        def.name = decl.name;
        def.typeParams = decl.typeParams || null;
        typeDefs[decl.name] = def;
      } else {
        typeDefs[decl.name] = { kind: "alias", name: decl.name, target: def, typeParams: decl.typeParams || null };
      }
      return;
    }
    if (decl.type === "funcDecl") {
      decl.closureScope = scope;
      if (decl.receiver) {
        registerMethod(decl.receiver.typeName, decl);
      } else {
        scope.cells[decl.name] = makeCell(wrapJsCallable(decl, null), "func");
      }
      return;
    }
    if (decl.type === "varDecl" || decl.type === "constDecl") {
      var tEnv = lookupTypeEnv(scope);
      var vals = decl.values ? evalRhsList(decl.values, decl.names.length, scope) : null;
      for (var j = 0; j < decl.names.length; j++) {
        var name = decl.names[j];
        var vType = decl.varType ? resolveTypeNode(decl.varType, tEnv) : null;
        var val = vals ? vals[j] : zeroVal(vType, tEnv);
        if (vType) val = coerceToType(val, vType, tEnv);
        else vType = inferTypeNodeFromVal(val);
        if (name !== "_") {
          scope.cells[name] = makeCell(deepCopyValue(val), vType);
        }
      }
    }
  }

  function evalBlock(stmts, scope, defers) {
    for (var i = 0; i < stmts.length; i++) {
      var sig = evalStmt(stmts[i], scope, defers);
      if (sig && sig.__signal) return sig;
    }
    return null;
  }

  function evalStmt(st, scope, defers) {
    tick();
    if (!st || st.type === "noop") return null;
    if (st.type === "varDecl" || st.type === "constDecl" || st.type === "typeDecl" || st.type === "multiDecl") {
      evalDecl(st, scope);
      return null;
    }
    if (st.type === "block") {
      return evalBlock(st.body, newScope(scope), defers);
    }
    if (st.type === "exprStmt") {
      evalExpr(st.expr, scope);
      return null;
    }
    if (st.type === "shortVarDecl") {
      var rhs = evalRhsList(st.right, st.left.length, scope);
      for (var i = 0; i < st.left.length; i++) {
        assignToTarget(st.left[i], rhs[i], scope, true);
      }
      return null;
    }
    if (st.type === "assign") {
      if (st.op === "=") {
        var rhs2 = evalRhsList(st.right, st.left.length, scope);
        for (var j = 0; j < st.left.length; j++) {
          assignToTarget(st.left[j], rhs2[j], scope, false);
        }
      } else {
        var lv = evalLValue(st.left[0], scope);
        var cur = lv.__mapSlot ? (function () {
          for (var k = 0; k < lv.map.entries.length; k++) {
            if (goEqual(lv.map.entries[k][0], lv.key)) return lv.map.entries[k][1];
          }
          return zeroVal(lv.map.valType, lookupTypeEnv(scope));
        })() : lv.val;
        var rv = evalExpr(st.right[0], scope);
        var binOp = st.op.slice(0, 1);
        var res;
        var ln = unwrapNum(cur), rn = unwrapNum(rv);
        var flt = isFloatVal(cur) || isFloatVal(rv);
        if (binOp === "+") res = (typeof ln === "string" || typeof rn === "string") ? (String(ln) + String(rn)) : (flt ? makeFloat(ln + rn) : ln + rn);
        else if (binOp === "-") res = flt ? makeFloat(ln - rn) : ln - rn;
        else if (binOp === "*") res = flt ? makeFloat(ln * rn) : ln * rn;
        else if (binOp === "/") res = flt ? makeFloat(ln / rn) : Math.trunc(ln / rn);
        else if (binOp === "%") res = ln % rn;
        assignToTarget(st.left[0], res, scope, false);
      }
      return null;
    }
    if (st.type === "incDec") {
      var lv2 = evalLValue(st.target, scope);
      if (lv2.__mapSlot) {
        var curM = zeroVal(lv2.map.valType, lookupTypeEnv(scope));
        for (var mk = 0; mk < lv2.map.entries.length; mk++) {
          if (goEqual(lv2.map.entries[mk][0], lv2.key)) { curM = lv2.map.entries[mk][1]; break; }
        }
        var mn = unwrapNum(curM);
        var mnv = st.op === "++" ? (mn + 1) : (mn - 1);
        assignToTarget(st.target, isFloatVal(curM) ? makeFloat(mnv) : mnv, scope, false);
        return null;
      }
      var n = unwrapNum(lv2.val);
      var nv = st.op === "++" ? (n + 1) : (n - 1);
      lv2.val = isFloatVal(lv2.val) ? makeFloat(nv) : nv;
      return null;
    }
    if (st.type === "return") {
      var vals = st.exprs.map(function (e) { return evalExpr(e, scope); });
      return { __signal: "return", values: vals };
    }
    if (st.type === "break") return { __signal: "break", label: st.label || null };
    if (st.type === "continue") return { __signal: "continue", label: st.label || null };
    if (st.type === "fallthrough") return { __signal: "fallthrough" };
    if (st.type === "defer") {
      var callNode = st.call;
      if (callNode.type !== "call") throw goErr("expression in defer must be function call");
      var evaluatedArgs = callNode.args.map(function (a) { return evalExpr(a, scope); });
      if (callNode.spread && evaluatedArgs.length > 0) {
        var lastA = evaluatedArgs.pop();
        if (lastA && lastA.__goSlice) evaluatedArgs = evaluatedArgs.concat(sliceToArray(lastA));
      }
      var fnVal = null;
      var recvTarget = null;
      var methodInfo = null;
      if (callNode.callee.type === "member") {
        recvTarget = evalExpr(callNode.callee.obj, scope);
        if (recvTarget && recvTarget.__goPkg) {
          fnVal = recvTarget.members[callNode.callee.name];
        } else {
          methodInfo = lookupMethodOnValue(recvTarget, callNode.callee.name);
          if (methodInfo && methodInfo.fnDef.receiver.pointer && recvTarget && recvTarget.__goStruct) {
            try { recvTarget = evalLValue(callNode.callee.obj, scope); } catch (e) {}
          }
        }
      } else {
        fnVal = evalExpr(callNode.callee, scope);
      }
      defers.push(function () {
        if (methodInfo) invokeMethod(recvTarget, methodInfo, evaluatedArgs);
        else if (typeof fnVal === "function") fnVal.apply(null, evaluatedArgs);
      });
      return null;
    }
    if (st.type === "if") {
      var ifScope = newScope(scope);
      if (st.init) evalStmt(st.init, ifScope, defers);
      if (evalExpr(st.cond, ifScope)) {
        return evalBlock(st.thenBody, newScope(ifScope), defers);
      } else if (st.elseBody) {
        return evalBlock(st.elseBody, newScope(ifScope), defers);
      }
      return null;
    }
    if (st.type === "for") {
      var loopScope = newScope(scope);
      if (st.init) evalStmt(st.init, loopScope, defers);
      while (true) {
        tick();
        if (st.cond && !evalExpr(st.cond, loopScope)) break;
        var sig = evalBlock(st.body, newScope(loopScope), defers);
        if (sig) {
          if (sig.__signal === "return") return sig;
          if (sig.__signal === "break") {
            if (sig.label) return sig;
            break;
          }
          if (sig.__signal === "continue" && sig.label) return sig;
        }
        if (st.post) evalStmt(st.post, loopScope, defers);
      }
      return null;
    }
    if (st.type === "forRange") {
      var iterVal = evalExpr(st.iter, scope);
      var pairs = [];
      if (typeof iterVal === "number") {
        for (var ri = 0; ri < iterVal; ri++) pairs.push([ri, ri]);
      } else if (typeof iterVal === "string") {
        var byteIdx = 0;
        var chars = Array.from(iterVal);
        for (var ci = 0; ci < chars.length; ci++) {
          pairs.push([byteIdx, chars[ci].codePointAt(0)]);
          byteIdx += chars[ci].length;
        }
      } else if (iterVal && iterVal.__goSlice) {
        var sArr = sliceToArray(iterVal);
        for (var si = 0; si < sArr.length; si++) pairs.push([si, sArr[si]]);
      } else if (iterVal && iterVal.__goArray) {
        for (var ai = 0; ai < iterVal.items.length; ai++) pairs.push([ai, iterVal.items[ai].val]);
      } else if (iterVal && iterVal.__goMap) {
        for (var mi = 0; mi < iterVal.entries.length; mi++) pairs.push([iterVal.entries[mi][0], iterVal.entries[mi][1]]);
      }
      for (var pi = 0; pi < pairs.length; pi++) {
        tick();
        var rs = newScope(scope);
        if (st.targets.length >= 1) assignToTarget(st.targets[0], pairs[pi][0], rs, st.isShort);
        if (st.targets.length >= 2) assignToTarget(st.targets[1], pairs[pi][1], rs, st.isShort);
        var rSig = evalBlock(st.body, rs, defers);
        if (rSig) {
          if (rSig.__signal === "return") return rSig;
          if (rSig.__signal === "break") {
            if (rSig.label) return rSig;
            break;
          }
          if (rSig.__signal === "continue" && rSig.label) return rSig;
        }
      }
      return null;
    }
    if (st.type === "switch") {
      var swScope = newScope(scope);
      if (st.init) evalStmt(st.init, swScope, defers);
      var tagVal = st.tag ? evalExpr(st.tag, swScope) : true;
      var matchedIdx = -1;
      var defaultIdx = -1;
      var tEnv = lookupTypeEnv(swScope);
      for (var ci2 = 0; ci2 < st.cases.length; ci2++) {
        var c = st.cases[ci2];
        if (c.isDefault) { defaultIdx = ci2; continue; }
        var hit = false;
        for (var ei = 0; ei < c.exprs.length; ei++) {
          if (st.isTypeSwitch) {
            if (matchesGoType(tagVal, c.exprs[ei], tEnv)) { hit = true; break; }
          } else {
            var cv = evalExpr(c.exprs[ei], swScope);
            if (goEqual(tagVal, cv)) { hit = true; break; }
          }
        }
        if (hit) { matchedIdx = ci2; break; }
      }
      var runIdx = matchedIdx !== -1 ? matchedIdx : defaultIdx;
      while (runIdx !== -1 && runIdx < st.cases.length) {
        var caseScope = newScope(swScope);
        if (st.isTypeSwitch && st.typeVar && st.typeVar !== "_") {
          caseScope.cells[st.typeVar] = makeCell(tagVal, inferTypeOfValue(tagVal));
        }
        var cSig = evalBlock(st.cases[runIdx].body, caseScope, defers);
        if (cSig) {
          if (cSig.__signal === "fallthrough") { runIdx++; continue; }
          if (cSig.__signal === "break") {
            if (cSig.label) return cSig;
            break;
          }
          if (cSig.__signal === "return" || cSig.__signal === "continue") return cSig;
        }
        break;
      }
      return null;
    }
    if (st.type === "labeled") {
      var lSig = evalStmt(st.stmt, scope, defers);
      if (lSig && (lSig.__signal === "break" || lSig.__signal === "continue") && lSig.label === st.label) {
        return null;
      }
      return lSig;
    }
    return null;
  }

  return {
    run: async function () {
      var files = (inputFiles || []).filter(function (f) { return /\.go$/.test(f.name); });
      if (!files.length) files = [{ name: "main.go", content: source || "" }];
      var parsedFiles = files.map(function (f) {
        return parseTokens(tokenize(f.content)).parseFile();
      });

      // Pass 1: imports, type declarations, and function/method declarations
      parsedFiles.forEach(function (pf) {
        pf.decls.forEach(function (d) {
          if (d.type === "importDecl" || d.type === "typeDecl" || d.type === "funcDecl") {
            evalDecl(d, globalScope);
          }
        });
      });

      // Pass 2: package-level const & var declarations
      parsedFiles.forEach(function (pf) {
        pf.decls.forEach(function (d) {
          if (d.type === "constDecl" || d.type === "varDecl" || d.type === "multiDecl") {
            evalDecl(d, globalScope);
          }
        });
      });

      // Pass 3: run main()
      var mainCell = globalScope.cells["main"];
      if (mainCell && typeof mainCell.val === "function") {
        try {
          mainCell.val();
        } catch (e) {
          if (e && e.__goPanic) throw goErr("panic: " + fmtVal(e.value));
          throw e;
        }
      }
      flushPrint();
      return globalScope;
    }
  };
}
`;

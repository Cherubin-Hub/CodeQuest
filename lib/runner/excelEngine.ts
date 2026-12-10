/**
 * Zero-network spreadsheet formula engine for the Excel journey (excelHarness.ts).
 *
 * Workbook text format (one entry per line, "#" starts a comment line):
 *   A1: Product              plain value (text, number, 5%, TRUE/FALSE, 2024-03-15 or 3/15/2024 dates)
 *   A2: "  keep spaces  "    quoted text keeps its spaces exactly
 *   A3: '00123               a leading apostrophe forces text (like Excel)
 *   D2: =B2*C2               a formula
 *   D2:D6: =B2*C2            fill a formula across a range (relative refs shift like the fill handle)
 *   A1: Item | Price | Qty   a row of values, left to right from A1
 *   [Sheet2]                 following lines go on Sheet2
 *   name TaxRate = $B$1      a defined name
 *
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside EXCEL_ENGINE_SOURCE.
 */
export const EXCEL_ENGINE_SOURCE = String.raw`
function __cq_excel_workbook() {
  var MAXROW = 1048576, MAXCOL = 16384;
  var ERR_RE = /^#(NULL!|DIV\/0!|VALUE!|REF!|NAME\?|NUM!|N\/A|SPILL!|CALC!)/i;

  function XErr(code) { this.code = code; }
  XErr.prototype.toString = function () { return this.code; };
  var ERRS = {};
  function E(code) { return ERRS[code] || (ERRS[code] = new XErr(code)); }
  function isErr(v) { return v instanceof XErr; }
  var MISSING = { missing: true };
  function isRange(v) { return !!v && v.rg === 1; }
  function isArr(v) { return !!v && v.ar === 1; }
  function XLError(msg) { var e = new Error(msg); e.xl = true; return e; }

  function colToNum(s) { s = s.toUpperCase(); var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64); return n; }
  function numToCol(n) { var s = ""; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function addr(r, c) { return numToCol(c) + r; }

  // ---------------------------------------------------------------- dates
  var DAY_MS = 86400000;
  var EPOCH = Date.UTC(1899, 11, 30);
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function ymdToSerial(y, m, d) {
    if (y < 1900) y += 1900;
    var dt = new Date(0);
    dt.setUTCFullYear(y, m - 1, d);
    dt.setUTCHours(0, 0, 0, 0);
    var s = Math.round((dt.getTime() - EPOCH) / DAY_MS);
    if (s < 61) s -= 1;
    return s;
  }
  function serialToParts(s) {
    var days = Math.floor(s);
    if (days === 60) return { y: 1900, m: 2, d: 29, wd: 3 };
    var t = days < 60 ? EPOCH + (days + 1) * DAY_MS : EPOCH + days * DAY_MS;
    var dt = new Date(t);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), wd: dt.getUTCDay() };
  }
  function validDate(y, m, d) {
    if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 9999) return null;
    var s = ymdToSerial(y, m, d);
    var p = serialToParts(s);
    if (p.m !== m || p.d !== d) return null;
    return { n: s, fmt: "date" };
  }

  // ---------------------------------------------------------------- numbers and text
  function parseNumText(s) {
    s = String(s).trim();
    if (!s) return null;
    var m;
    if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return { n: parseFloat(s), fmt: null };
    if ((m = /^([-+]?)\$?(\d{1,3}(?:,\d{3})+|\d+)(\.\d*)?$/.exec(s))) return { n: parseFloat(m[1] + m[2].replace(/,/g, "") + (m[3] || "")), fmt: null };
    if ((m = /^([-+]?(?:\d+\.?\d*|\.\d+))\s*%$/.exec(s))) return { n: parseFloat(m[1]) / 100, fmt: "pct" };
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) return validDate(+m[1], +m[2], +m[3]);
    if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) return validDate(+m[3], +m[1], +m[2]);
    return null;
  }
  function clean15(n) { return n === 0 ? 0 : Number(n.toPrecision(15)); }
  function expForm(n, digits) {
    var s = n.toExponential(digits), i = s.indexOf("e");
    var mant = s.slice(0, i), ex = parseInt(s.slice(i + 1), 10);
    if (mant.indexOf(".") >= 0) mant = mant.replace(/0+$/, "").replace(/\.$/, "");
    var ae = Math.abs(ex);
    return mant + "E" + (ex < 0 ? "-" : "+") + (ae < 10 ? "0" : "") + ae;
  }
  function fmtNum(n, sig, big, expDigits) {
    if (!isFinite(n)) return "#NUM!";
    if (n === 0) return "0";
    var a = Math.abs(n);
    if (a >= big || a < 1e-9) return expForm(n, expDigits);
    var s = String(Number(n.toPrecision(sig)));
    if (s.indexOf("e") >= 0) return expForm(n, expDigits);
    return s;
  }
  function fmt15(n) { return fmtNum(n, 15, 1e15, 14); }
  function fmtGeneral(n) { return fmtNum(n, 10, 1e11, 5); }

  function topLeft(v) {
    if (isRange(v)) return getCell(v.sk, v.r1, v.c1);
    if (isArr(v)) return v.rows[0][0];
    return v;
  }
  function num(v) {
    if (typeof v === "number") return v;
    if (v === null || v === undefined || v === MISSING) return 0;
    if (typeof v === "boolean") return v ? 1 : 0;
    if (isErr(v)) return v;
    if (typeof v === "string") { var p = parseNumText(v); return p ? p.n : E("#VALUE!"); }
    if (isRange(v) || isArr(v)) return num(topLeft(v));
    return E("#VALUE!");
  }
  function str(v) {
    if (typeof v === "string") return v;
    if (typeof v === "number") return fmt15(v);
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (v === null || v === undefined || v === MISSING) return "";
    if (isErr(v)) return v;
    if (isRange(v) || isArr(v)) return str(topLeft(v));
    return "";
  }
  function truth(v) {
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    if (v === null || v === undefined || v === MISSING) return false;
    if (isErr(v)) return v;
    if (typeof v === "string") {
      var u = v.toUpperCase();
      if (u === "TRUE") return true;
      if (u === "FALSE") return false;
      return E("#VALUE!");
    }
    if (isRange(v) || isArr(v)) return truth(topLeft(v));
    return E("#VALUE!");
  }
  function rank(v) { return typeof v === "number" ? 0 : typeof v === "string" ? 1 : 2; }
  function blankLike(o) { return typeof o === "string" ? "" : typeof o === "boolean" ? false : 0; }
  function cmp(x, y) {
    if (x === null || x === undefined || x === MISSING) x = blankLike(y);
    if (y === null || y === undefined || y === MISSING) y = blankLike(x);
    var rx = rank(x), ry = rank(y);
    if (rx !== ry) return rx < ry ? -1 : 1;
    if (rx === 0) { var a = clean15(x), b = clean15(y); return a < b ? -1 : a > b ? 1 : 0; }
    if (rx === 1) { var s = x.toLowerCase(), t = y.toLowerCase(); return s < t ? -1 : s > t ? 1 : 0; }
    return x === y ? 0 : x ? 1 : -1;
  }
  function escRe(ch) { return /[.*+?^$()|[\]{}\\\/]/.test(ch) ? "\\" + ch : ch; }
  function wildRe(pat, anchored) {
    var out = "";
    for (var i = 0; i < pat.length; i++) {
      var ch = pat.charAt(i);
      if (ch === "~" && i + 1 < pat.length) out += escRe(pat.charAt(++i));
      else if (ch === "*") out += "[\\s\\S]*";
      else if (ch === "?") out += "[\\s\\S]";
      else out += escRe(ch);
    }
    return new RegExp(anchored ? "^" + out + "$" : out, "i");
  }
  function roundTo(x, d, mode) {
    d = Math.trunc(d);
    var m = Math.pow(10, d), sign = x < 0 ? -1 : 1;
    var y = Number((Math.abs(x) * m).toPrecision(15));
    var r = mode === "up" ? Math.ceil(y) : mode === "down" ? Math.floor(y) : Math.round(y);
    var out = d >= 0 ? r / m : r * Math.pow(10, -d);
    return clean15(sign * out) || 0;
  }

  // ---------------------------------------------------------------- formula tokenizer / parser
  var RE_SHEET = /^(?:'((?:[^']|'')+)'|([A-Za-z_][A-Za-z0-9_.]*))!/;
  var RE_CELL = /^(\$?)([A-Za-z]{1,3})(\$?)([0-9]+)/;
  var RE_COLS = /^(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})(?![A-Za-z0-9_(.!])/;
  var RE_ROWS = /^(\$?)([0-9]+):(\$?)([0-9]+)(?![A-Za-z0-9_(.!])/;
  var BOUNDARY = /^[A-Za-z0-9_(.!$]/;

  function cellPart(s) {
    var m = RE_CELL.exec(s);
    if (!m) return null;
    var c = colToNum(m[2]), r = +m[4];
    if (c > MAXCOL || r < 1 || r > MAXROW) return null;
    return { len: m[0].length, ac: !!m[1], c: c, ar: !!m[3], r: r };
  }
  function matchRef(s) {
    var sheet = null, off = 0, sm = RE_SHEET.exec(s), m;
    if (sm) { sheet = sm[1] != null ? sm[1].replace(/''/g, "'") : sm[2]; off = sm[0].length; }
    var body = s.slice(off);
    var a = cellPart(body);
    if (a) {
      var rest = body.slice(a.len);
      if (rest.charAt(0) === ":") {
        var b = cellPart(rest.slice(1));
        if (b && !BOUNDARY.test(rest.slice(1 + b.len))) {
          return { len: off + a.len + 1 + b.len, tok: { t: "ref", kind: "range", sheet: sheet, c1: a.c, r1: a.r, ac1: a.ac, ar1: a.ar, c2: b.c, r2: b.r, ac2: b.ac, ar2: b.ar } };
        }
      }
      if (!BOUNDARY.test(rest)) return { len: off + a.len, tok: { t: "ref", kind: "cell", sheet: sheet, c1: a.c, r1: a.r, ac1: a.ac, ar1: a.ar } };
    }
    if ((m = RE_COLS.exec(body))) {
      var k1 = colToNum(m[2]), k2 = colToNum(m[4]);
      if (k1 <= MAXCOL && k2 <= MAXCOL) return { len: off + m[0].length, tok: { t: "ref", kind: "cols", sheet: sheet, c1: k1, ac1: !!m[1], c2: k2, ac2: !!m[3], r1: 1, r2: MAXROW } };
    }
    if ((m = RE_ROWS.exec(body))) {
      var q1 = +m[2], q2 = +m[4];
      if (q1 >= 1 && q2 >= 1 && q1 <= MAXROW && q2 <= MAXROW) return { len: off + m[0].length, tok: { t: "ref", kind: "rows", sheet: sheet, r1: q1, ar1: !!m[1], r2: q2, ar2: !!m[3], c1: 1, c2: MAXCOL } };
    }
    if (sheet !== null) throw XLError("'" + sm[0] + "' must be followed by a cell or range");
    return null;
  }
  function tokenize(src) {
    var toks = [], i = 0, n = src.length, m, rest;
    while (i < n) {
      rest = src.slice(i);
      var ch = rest.charAt(0);
      if (/\s/.test(ch)) { m = /^\s+/.exec(rest); toks.push({ t: "ws", s: m[0] }); i += m[0].length; continue; }
      if (ch === '"') {
        m = /^"((?:[^"]|"")*)"/.exec(rest);
        if (!m) throw XLError("a text value is missing its closing quote (\")");
        toks.push({ t: "str", v: m[1].replace(/""/g, '"') });
        i += m[0].length;
        continue;
      }
      if (ch === "#") {
        m = ERR_RE.exec(rest);
        if (!m) throw XLError("unexpected '#'");
        toks.push({ t: "err", v: m[0].toUpperCase() });
        i += m[0].length;
        continue;
      }
      var ref = matchRef(rest);
      if (ref) {
        i += ref.len;
        if (src.charAt(i) === "#" && !ERR_RE.test(src.slice(i))) { ref.tok.spill = true; i++; }
        toks.push(ref.tok);
        continue;
      }
      if ((m = /^(\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(rest))) { toks.push({ t: "num", v: parseFloat(m[0]), s: m[0] }); i += m[0].length; continue; }
      if ((m = /^(<=|>=|<>|[-+*\/^&=<>%])/.exec(rest))) { toks.push({ t: "op", s: m[0] }); i += m[0].length; continue; }
      if ((m = /^[A-Za-z_\\][A-Za-z0-9_.]*/.exec(rest))) {
        var word = m[0];
        i += word.length;
        var j = i;
        while (j < n && /\s/.test(src.charAt(j))) j++;
        if (src.charAt(j) === "(") toks.push({ t: "func", name: word });
        else if (/^(TRUE|FALSE)$/i.test(word)) toks.push({ t: "bool", v: word.toUpperCase() === "TRUE" });
        else toks.push({ t: "name", name: word });
        continue;
      }
      if ("(),;{}".indexOf(ch) >= 0) { toks.push({ t: "p", s: ch }); i++; continue; }
      throw XLError("unexpected character '" + ch + "'");
    }
    return toks;
  }
  function refPart(ac, c, ar, r) { return (ac ? "$" : "") + numToCol(c) + (ar ? "$" : "") + r; }
  function sheetText(name) { return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name) && !cellPart(name) ? name : "'" + name.replace(/'/g, "''") + "'"; }
  function refText(t) {
    var s = t.sheet != null ? sheetText(t.sheet) + "!" : "";
    if (t.kind === "cell") s += refPart(t.ac1, t.c1, t.ar1, t.r1);
    else if (t.kind === "range") s += refPart(t.ac1, t.c1, t.ar1, t.r1) + ":" + refPart(t.ac2, t.c2, t.ar2, t.r2);
    else if (t.kind === "cols") s += (t.ac1 ? "$" : "") + numToCol(t.c1) + ":" + (t.ac2 ? "$" : "") + numToCol(t.c2);
    else s += (t.ar1 ? "$" : "") + t.r1 + ":" + (t.ar2 ? "$" : "") + t.r2;
    if (t.spill) s += "#";
    return s;
  }
  function tokText(t) {
    switch (t.t) {
      case "ws": return t.s;
      case "str": return '"' + t.v.replace(/"/g, '""') + '"';
      case "err": return t.v;
      case "num": return t.s;
      case "op": case "p": return t.s;
      case "bool": return t.v ? "TRUE" : "FALSE";
      case "func": return t.name.toUpperCase();
      case "name": return t.name;
      case "ref": return refText(t);
    }
    return "";
  }
  function shiftToks(toks, dr, dc) {
    return toks.map(function (t) {
      if (t.t !== "ref" || (dr === 0 && dc === 0)) return t;
      var u = {};
      for (var k in t) u[k] = t[k];
      if (t.kind !== "rows") { if (!t.ac1) u.c1 += dc; if (t.kind !== "cell" && !t.ac2) u.c2 += dc; }
      if (t.kind !== "cols") { if (!t.ar1) u.r1 += dr; if (t.kind !== "cell" && !t.ar2) u.r2 += dr; }
      var bad = u.c1 < 1 || u.c1 > MAXCOL || u.r1 < 1 || u.r1 > MAXROW;
      if (t.kind !== "cell") bad = bad || u.c2 < 1 || u.c2 > MAXCOL || u.r2 < 1 || u.r2 > MAXROW;
      return bad ? { t: "err", v: "#REF!" } : u;
    });
  }
  function desc(t) {
    if (t.t === "p" || t.t === "op") return "'" + t.s + "'";
    if (t.t === "num") return "the number " + t.s;
    if (t.t === "str") return "the text \"" + t.v + "\"";
    if (t.t === "ref") return refText(t);
    if (t.t === "func") return t.name + "(";
    if (t.t === "bool") return t.v ? "TRUE" : "FALSE";
    return t.name || t.v || t.t;
  }
  function parse(toks) {
    var p = toks.filter(function (t) { return t.t !== "ws"; }), i = 0;
    function isP(t, s) { return !!t && t.t === "p" && t.s === s; }
    function isOp(t, re) { return !!t && t.t === "op" && re.test(t.s); }
    function expect(s) {
      if (!isP(p[i], s)) throw XLError(p[i] ? "expected '" + s + "' but found " + desc(p[i]) : "missing '" + s + "'");
      i++;
    }
    function level(next, re) {
      return function () {
        var a = next();
        while (isOp(p[i], re)) { var op = p[i++].s; a = { t: "bin", op: op, a: a, b: next() }; }
        return a;
      };
    }
    function unary() {
      var t = p[i];
      if (isOp(t, /^[-+]$/)) { i++; var a = unary(); return t.s === "-" ? { t: "neg", a: a } : a; }
      var x = primary();
      while (isOp(p[i], /^%$/)) { i++; x = { t: "pct", a: x }; }
      return x;
    }
    var pow = level(unary, /^\^$/), mul = level(pow, /^[*\/]$/), add = level(mul, /^[-+]$/), cat = level(add, /^&$/);
    var expr = level(cat, /^(=|<>|<=|>=|<|>)$/);
    function arrayConst() {
      var rows = [[]];
      while (true) {
        var t = p[i], neg = false, v;
        if (isOp(t, /^-$/)) { neg = true; i++; t = p[i]; }
        if (!t) throw XLError("missing '}'");
        i++;
        if (t.t === "num") v = neg ? -t.v : t.v;
        else if (!neg && t.t === "str") v = t.v;
        else if (!neg && t.t === "bool") v = t.v;
        else if (!neg && t.t === "err") v = E(t.v);
        else throw XLError("array constants like {1,2,3} can only hold numbers, text, TRUE/FALSE or errors");
        rows[rows.length - 1].push(v);
        if (isP(p[i], ",")) { i++; continue; }
        if (isP(p[i], ";")) { i++; rows.push([]); continue; }
        expect("}");
        break;
      }
      for (var r = 1; r < rows.length; r++) if (rows[r].length !== rows[0].length) throw XLError("every row of an array constant needs the same number of values");
      return { t: "arr", rows: rows };
    }
    function primary() {
      var t = p[i];
      if (!t) throw XLError("the formula ends too early");
      i++;
      switch (t.t) {
        case "num": return { t: "num", v: t.v };
        case "str": return { t: "str", v: t.v };
        case "bool": return { t: "bool", v: t.v };
        case "err": return { t: "err", v: t.v };
        case "ref": return t;
        case "name": return { t: "name", name: t.name };
        case "func": {
          expect("(");
          var args = [];
          if (isP(p[i], ")")) { i++; return { t: "func", name: t.name, args: args }; }
          while (true) {
            if (isP(p[i], ",") || isP(p[i], ")")) args.push(null);
            else args.push(expr());
            if (isP(p[i], ",")) { i++; continue; }
            expect(")");
            break;
          }
          return { t: "func", name: t.name, args: args };
        }
        case "p":
          if (t.s === "(") { var e = expr(); expect(")"); return e; }
          if (t.s === "{") return arrayConst();
      }
      i--;
      throw XLError("unexpected " + desc(t));
    }
    var ast = expr();
    if (i < p.length) throw XLError("unexpected " + desc(p[i]) + (p[i].t === "name" || p[i].t === "ref" ? " (are you missing an operator or a comma?)" : ""));
    return ast;
  }
  function compile(text) {
    var toks = tokenize(text.replace(/^=/, ""));
    var ast = parse(toks);
    return { toks: toks, ast: ast, text: "=" + toks.map(tokText).join("").trim() };
  }

  // ---------------------------------------------------------------- workbook
  var sheets = [], sheetMap = {}, cells = {}, names = {};
  function ensureSheet(name) {
    var k = name.toLowerCase();
    if (!sheetMap[k]) { sheetMap[k] = { name: name, key: k, idx: sheets.length }; sheets.push(sheetMap[k]); }
    return sheetMap[k];
  }
  function ck(sk, r, c) { return sk + "!" + r + "," + c; }

  function parseInput(val) {
    if (val.length >= 2 && /^"[\s\S]*"$/.test(val)) return { v: val.slice(1, -1).replace(/""/g, '"'), fmt: null };
    if (val.charAt(0) === "'") return { v: val.slice(1), fmt: null };
    var up = val.toUpperCase();
    if (up === "TRUE" || up === "FALSE") return { v: up === "TRUE", fmt: null };
    var em = ERR_RE.exec(val);
    if (em && em[0].length === val.length) return { v: E(up), fmt: null };
    var p = parseNumText(val);
    if (p) return { v: p.n, fmt: p.fmt };
    return { v: val, fmt: null };
  }
  function setFormula(sh, r, c, f) {
    var key = ck(sh.key, r, c);
    cells[key] = { key: key, sk: sh.key, r: r, c: c, text: f.text, toks: f.toks, ast: f.ast, pass: 0, busy: false, result: null, array: null };
  }
  function put(sh, r1, c1, r2, c2, val, where) {
    var r, c;
    if (val.charAt(0) === "=") {
      var f;
      try { f = compile(val); } catch (e) {
        if (!e.xl) throw e;
        throw XLError(where + " (" + addr(r1, c1) + "): There's a problem with this formula: " + e.message);
      }
      for (r = r1; r <= r2; r++) {
        for (c = c1; c <= c2; c++) {
          if (r === r1 && c === c1) { setFormula(sh, r, c, f); continue; }
          var toks = shiftToks(f.toks, r - r1, c - c1);
          setFormula(sh, r, c, { toks: toks, ast: parse(toks), text: "=" + toks.map(tokText).join("").trim() });
        }
      }
      return;
    }
    if (val === "") {
      for (r = r1; r <= r2; r++) for (c = c1; c <= c2; c++) delete cells[ck(sh.key, r, c)];
      return;
    }
    if (val.indexOf("|") >= 0 && !/^"[\s\S]*"$/.test(val)) {
      if (r1 !== r2 || c1 !== c2) throw XLError(where + ": a row of values (a | b | c) must start at one cell, like A1: a | b | c");
      var parts = val.split("|");
      for (var k = 0; k < parts.length; k++) {
        if (c1 + k > MAXCOL) break;
        put(sh, r1, c1 + k, r1, c1 + k, parts[k].trim(), where);
      }
      return;
    }
    var iv = parseInput(val);
    for (r = r1; r <= r2; r++) {
      for (c = c1; c <= c2; c++) {
        var key = ck(sh.key, r, c);
        cells[key] = { key: key, sk: sh.key, r: r, c: c, value: iv.v, fmt: iv.fmt };
      }
    }
  }
  var LINE_RE = /^(?:('(?:[^']|'')+'|[A-Za-z_][A-Za-z0-9_.]*)!)?(\$?[A-Za-z]{1,3}\$?[0-9]+)(?::(\$?[A-Za-z]{1,3}\$?[0-9]+))?\s*:(.*)$/;
  function load(text, label) {
    var cur = "Sheet1";
    var lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
    for (var li = 0; li < lines.length; li++) {
      var t = lines[li].trim();
      if (!t || t.charAt(0) === "#") continue;
      var where = label + " line " + (li + 1);
      var m = /^\[\s*(.+?)\s*\]$/.exec(t);
      if (m) { cur = m[1]; ensureSheet(cur); continue; }
      m = /^name\s+([A-Za-z_\\][A-Za-z0-9_.]*)\s*=\s*(.+)$/i.exec(t);
      if (m) {
        if (cellPart(m[1]) && cellPart(m[1]).len === m[1].length) throw XLError(where + ": the name " + m[1] + " looks like a cell address; pick another name");
        var nf;
        try { nf = compile(m[2]); } catch (e) {
          if (!e.xl) throw e;
          throw XLError(where + ": There's a problem with the name " + m[1] + ": " + e.message);
        }
        names[m[1].toLowerCase()] = { name: m[1], sk: ensureSheet(cur).key, ast: nf.ast, text: nf.text };
        continue;
      }
      m = LINE_RE.exec(t);
      if (!m) throw XLError(where + ": I can't read \"" + t + "\". Write one cell per line, like  B2: 19.99  or  D2: =B2*C2");
      var sheetName = m[1] ? (m[1].charAt(0) === "'" ? m[1].slice(1, -1).replace(/''/g, "'") : m[1]) : cur;
      var a = cellPart(m[2]), b = m[3] ? cellPart(m[3]) : a;
      if (!a || a.len !== m[2].length) throw XLError(where + ": " + m[2] + " is not a valid cell address");
      if (!b || (m[3] && b.len !== m[3].length)) throw XLError(where + ": " + m[3] + " is not a valid cell address");
      var sh = ensureSheet(sheetName);
      put(sh, Math.min(a.r, b.r), Math.min(a.c, b.c), Math.max(a.r, b.r), Math.max(a.c, b.c), m[4].trim(), where);
    }
  }

  // ---------------------------------------------------------------- calculation
  var pass = 0, spill = { claims: {}, list: [], blocked: {} }, boundsCache = {}, circular = {};
  function bounds(sk) {
    if (boundsCache[sk]) return boundsCache[sk];
    var mr = 0, mc = 0, k;
    for (k in cells) { var cl = cells[k]; if (cl.sk === sk) { if (cl.r > mr) mr = cl.r; if (cl.c > mc) mc = cl.c; } }
    for (var i = 0; i < spill.list.length; i++) {
      var s = spill.list[i];
      if (s.sk === sk) { if (s.r > mr) mr = s.r; if (s.c > mc) mc = s.c; }
    }
    return (boundsCache[sk] = { r: mr, c: mc });
  }
  function clamp(rg) {
    if (rg.r2 - rg.r1 < 5000 && rg.c2 - rg.c1 < 500) return rg;
    var b = bounds(rg.sk);
    return { rg: 1, sk: rg.sk, r1: rg.r1, c1: rg.c1, r2: Math.min(rg.r2, Math.max(b.r, rg.r1)), c2: Math.min(rg.c2, Math.max(b.c, rg.c1)) };
  }
  function evalCell(cell) {
    if (cell.pass === pass) {
      if (cell.busy) { circular[cell.key] = true; return 0; }
      return cell.result;
    }
    cell.pass = pass;
    cell.busy = true;
    var v;
    try {
      v = evalNode(cell.ast, { sk: cell.sk, r: cell.r, c: cell.c });
      var arr = null;
      if (isRange(v)) {
        if (v.r1 === v.r2 && v.c1 === v.c2) v = getCell(v.sk, v.r1, v.c1);
        else v = rangeToArr(v);
      }
      if (isArr(v)) {
        if (v.rows.length === 1 && v.rows[0].length === 1) v = v.rows[0][0];
        else { arr = v; v = spill.blocked[cell.key] ? E("#SPILL!") : v.rows[0][0]; }
      }
      if (v === null || v === undefined || v === MISSING) v = 0;
      if (isRange(v) || isArr(v)) v = topLeft(v);
      cell.result = v;
      cell.array = arr;
    } catch (e) {
      cell.busy = false;
      if (e.xl && !e.tagged) { e.message = sheetLabel(cell.sk) + addr(cell.r, cell.c) + ": " + e.message; e.tagged = true; }
      throw e;
    }
    cell.busy = false;
    return v;
  }
  function sheetLabel(sk) { return sheets.length > 1 ? sheetMap[sk].name + "!" : ""; }
  function getCell(sk, r, c) {
    var key = ck(sk, r, c), cell = cells[key];
    if (cell) return cell.ast ? evalCell(cell) : cell.value;
    var ak = spill.claims[key];
    if (ak) {
      var anchor = cells[ak];
      evalCell(anchor);
      if (anchor.array && !spill.blocked[ak]) {
        var row = anchor.array.rows[r - anchor.r];
        if (row && c - anchor.c < row.length) {
          var x = row[c - anchor.c];
          return x === null || x === undefined ? 0 : x;
        }
      }
    }
    return null;
  }
  function rangeToArr(rg) {
    rg = clamp(rg);
    var rows = [];
    for (var r = rg.r1; r <= rg.r2; r++) {
      var row = [];
      for (var c = rg.c1; c <= rg.c2; c++) row.push(getCell(rg.sk, r, c));
      rows.push(row);
    }
    return { ar: 1, rows: rows };
  }
  function deref(v) {
    if (isRange(v) && v.r1 === v.r2 && v.c1 === v.c2) return getCell(v.sk, v.r1, v.c1);
    return v;
  }
  function toArr(v) {
    if (isRange(v)) return rangeToArr(v);
    if (isArr(v)) return v;
    return { ar: 1, rows: [[v]] };
  }
  function grid(v) { return toArr(v).rows; }
  function pick(a, r, c) {
    var rows = a.rows;
    var rr = rows.length === 1 ? 0 : r, cc = rows[0].length === 1 ? 0 : c;
    if (rr >= rows.length || cc >= rows[rr].length) return E("#N/A");
    return rows[rr][cc];
  }
  function lift(vals, fn) {
    var R = 1, C = 1, any = false, i;
    for (i = 0; i < vals.length; i++) {
      var v = deref(vals[i]);
      if (isRange(v)) v = rangeToArr(v);
      vals[i] = v;
      if (isArr(v)) { any = true; R = Math.max(R, v.rows.length); C = Math.max(C, v.rows[0].length); }
    }
    if (!any) return fn.apply(null, vals);
    var out = [];
    for (var r = 0; r < R; r++) {
      var row = [];
      for (var c = 0; c < C; c++) {
        var a = vals.map(function (v) { return isArr(v) ? pick(v, r, c) : v; });
        var res = fn.apply(null, a);
        row.push(isRange(res) || isArr(res) ? topLeft(res) : res);
      }
      out.push(row);
    }
    return { ar: 1, rows: out };
  }
  function binop(op, x, y) {
    if (op === "&") {
      if (isErr(x)) return x;
      if (isErr(y)) return y;
      return str(x) + str(y);
    }
    if (op === "=" || op === "<>" || op === "<" || op === ">" || op === "<=" || op === ">=") {
      if (isErr(x)) return x;
      if (isErr(y)) return y;
      var c = cmp(x, y);
      switch (op) {
        case "=": return c === 0;
        case "<>": return c !== 0;
        case "<": return c < 0;
        case ">": return c > 0;
        case "<=": return c <= 0;
        default: return c >= 0;
      }
    }
    var a = num(x);
    if (isErr(a)) return a;
    var b = num(y);
    if (isErr(b)) return b;
    var r;
    switch (op) {
      case "+": r = a + b; break;
      case "-": r = a - b; break;
      case "*": r = a * b; break;
      case "/": if (b === 0) return E("#DIV/0!"); r = a / b; break;
      case "^": if (a === 0 && b === 0) return E("#NUM!"); if (a === 0 && b < 0) return E("#DIV/0!"); r = Math.pow(a, b); break;
    }
    if (!isFinite(r)) return E("#NUM!");
    if (op === "+" || op === "-") { var m = Math.max(Math.abs(a), Math.abs(b)); if (m && Math.abs(r) < m * 1e-15) r = 0; }
    return r;
  }
  function evalNode(node, ctx) {
    switch (node.t) {
      case "num": case "str": case "bool": return node.v;
      case "err": return E(node.v);
      case "arr": return { ar: 1, rows: node.rows };
      case "ref": {
        var sk = node.sheet != null ? node.sheet.toLowerCase() : ctx.sk;
        if (!sheetMap[sk]) return E("#REF!");
        if (node.spill) {
          var anchor = cells[ck(sk, node.r1, node.c1)];
          if (!anchor || !anchor.ast) return E("#REF!");
          evalCell(anchor);
          if (anchor.array && !spill.blocked[anchor.key]) {
            return { rg: 1, sk: sk, r1: anchor.r, c1: anchor.c, r2: anchor.r + anchor.array.rows.length - 1, c2: anchor.c + anchor.array.rows[0].length - 1 };
          }
          return anchor.array ? E("#SPILL!") : E("#REF!");
        }
        if (node.kind === "cell") return { rg: 1, sk: sk, r1: node.r1, c1: node.c1, r2: node.r1, c2: node.c1 };
        return { rg: 1, sk: sk, r1: Math.min(node.r1, node.r2), c1: Math.min(node.c1, node.c2), r2: Math.max(node.r1, node.r2), c2: Math.max(node.c1, node.c2) };
      }
      case "name": {
        var nm = names[node.name.toLowerCase()];
        if (!nm) return E("#NAME?");
        return evalNode(nm.ast, { sk: nm.sk, r: 1, c: 1 });
      }
      case "neg":
        return lift([evalNode(node.a, ctx)], function (x) { var n = num(x); return isErr(n) ? n : n === 0 ? 0 : -n; });
      case "pct":
        return lift([evalNode(node.a, ctx)], function (x) { var n = num(x); return isErr(n) ? n : n / 100; });
      case "bin": {
        var op = node.op;
        return lift([evalNode(node.a, ctx), evalNode(node.b, ctx)], function (x, y) { return binop(op, x, y); });
      }
      case "func": return callFunc(node, ctx);
    }
    return E("#VALUE!");
  }

  // ---------------------------------------------------------------- functions
  var FN = {};
  function def(names, min, max, fn, opts) {
    names.split(",").forEach(function (n) {
      var d = { min: min, max: max, fn: fn };
      if (opts) for (var k in opts) d[k] = opts[k];
      FN[n] = d;
    });
  }
  function callFunc(node, ctx) {
    var name = node.name.toUpperCase().replace(/^_XLFN\./, "");
    var d = FN[name];
    if (!d) return E("#NAME?");
    var n = node.args.length;
    if (n < d.min) throw XLError("You've entered too few arguments for " + name + " (it needs at least " + d.min + ")");
    if (n > d.max) throw XLError("You've entered too many arguments for " + name + " (it takes at most " + d.max + ")");
    if (d.lazy) return d.fn(node.args, ctx);
    var args = node.args.map(function (a) { return a === null ? MISSING : evalNode(a, ctx); });
    if (d.lift) {
      var idx = [];
      for (var i = 0; i < n; i++) if (d.lift === "all" || d.lift.indexOf(i) >= 0) idx.push(i);
      var lifted = idx.map(function (i) { return args[i]; });
      return lift(lifted, function () {
        var a = args.slice();
        for (var j = 0; j < idx.length; j++) {
          var v = arguments[j];
          if (!d.keepErr && isErr(v)) return v;
          a[idx[j]] = v;
        }
        return d.fn(a, ctx);
      });
    }
    return d.fn(args, ctx);
  }
  function opt(args, i, dflt) { return i < args.length && args[i] !== MISSING ? args[i] : dflt; }
  function eachIn(v, cb) {
    if (isRange(v) || isArr(v)) {
      var g = grid(v);
      for (var r = 0; r < g.length; r++) for (var c = 0; c < g[r].length; c++) if (cb(g[r][c], true) === false) return;
    } else cb(v, false);
  }
  function nums(args) {
    var out = [], bad = null;
    args.forEach(function (a) {
      if (bad) return;
      eachIn(a, function (x, inRange) {
        if (isErr(x)) { bad = x; return false; }
        if (typeof x === "number") out.push(x);
        else if (!inRange && x !== MISSING && x !== null) {
          var n = num(x);
          if (isErr(n)) { bad = n; return false; }
          out.push(n);
        }
      });
    });
    return bad || out;
  }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return clean15(s); }

  def("SUM", 1, 255, function (args) { var a = nums(args); return isErr(a) ? a : sum(a); });
  def("PRODUCT", 1, 255, function (args) { var a = nums(args); if (isErr(a)) return a; var p = 1; a.forEach(function (x) { p *= x; }); return a.length ? clean15(p) : 0; });
  def("AVERAGE", 1, 255, function (args) { var a = nums(args); if (isErr(a)) return a; return a.length ? clean15(sum(a) / a.length) : E("#DIV/0!"); });
  def("MIN", 1, 255, function (args) { var a = nums(args); if (isErr(a)) return a; return a.length ? Math.min.apply(null, a) : 0; });
  def("MAX", 1, 255, function (args) { var a = nums(args); if (isErr(a)) return a; return a.length ? Math.max.apply(null, a) : 0; });
  def("MEDIAN", 1, 255, function (args) {
    var a = nums(args); if (isErr(a)) return a; if (!a.length) return E("#NUM!");
    a.sort(function (x, y) { return x - y; });
    var m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : clean15((a[m - 1] + a[m]) / 2);
  });
  function kth(args, large) {
    var a = nums([args[0]]); if (isErr(a)) return a;
    var k = num(deref(args[1])); if (isErr(k)) return k;
    k = Math.ceil(k);
    if (k < 1 || k > a.length) return E("#NUM!");
    a.sort(function (x, y) { return large ? y - x : x - y; });
    return a[k - 1];
  }
  def("LARGE", 2, 2, function (args) { return kth(args, true); });
  def("SMALL", 2, 2, function (args) { return kth(args, false); });
  def("COUNT", 1, 255, function (args) {
    var n = 0;
    args.forEach(function (a) {
      eachIn(a, function (x, inRange) {
        if (typeof x === "number") n++;
        else if (!inRange && (typeof x === "boolean" || (typeof x === "string" && parseNumText(x)))) n++;
      });
    });
    return n;
  });
  def("COUNTA", 1, 255, function (args) {
    var n = 0;
    args.forEach(function (a) { eachIn(a, function (x, inRange) { if (inRange ? x !== null : x !== MISSING) n++; }); });
    return n;
  });
  def("COUNTBLANK", 1, 1, function (args) {
    var n = 0;
    eachIn(args[0], function (x) { if (x === null || x === "") n++; });
    return n;
  });
  def("SUMPRODUCT", 1, 255, function (args) {
    var gs = args.map(grid), R = gs[0].length, C = gs[0][0].length, i, r, c;
    for (i = 1; i < gs.length; i++) if (gs[i].length !== R || gs[i][0].length !== C) return E("#VALUE!");
    var s = 0;
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
      var p = 1;
      for (i = 0; i < gs.length; i++) {
        var x = gs[i][r][c];
        if (isErr(x)) return x;
        p *= typeof x === "number" ? x : 0;
      }
      s += p;
    }
    return clean15(s);
  });

  // math (scalar, lifted over arrays)
  function N(v) { return num(v); }
  def("ROUND", 2, 2, function (a) { var x = N(a[0]), d = N(a[1]); if (isErr(x)) return x; if (isErr(d)) return d; return roundTo(x, d, "half"); }, { lift: "all" });
  def("ROUNDUP", 2, 2, function (a) { var x = N(a[0]), d = N(a[1]); if (isErr(x)) return x; if (isErr(d)) return d; return roundTo(x, d, "up"); }, { lift: "all" });
  def("ROUNDDOWN", 2, 2, function (a) { var x = N(a[0]), d = N(a[1]); if (isErr(x)) return x; if (isErr(d)) return d; return roundTo(x, d, "down"); }, { lift: "all" });
  def("ABS", 1, 1, function (a) { var x = N(a[0]); return isErr(x) ? x : Math.abs(x); }, { lift: "all" });
  def("INT", 1, 1, function (a) { var x = N(a[0]); return isErr(x) ? x : Math.floor(clean15(x)); }, { lift: "all" });
  def("SQRT", 1, 1, function (a) { var x = N(a[0]); if (isErr(x)) return x; return x < 0 ? E("#NUM!") : clean15(Math.sqrt(x)); }, { lift: "all" });
  def("POWER", 2, 2, function (a) { return binop("^", a[0], a[1]); }, { lift: "all" });
  def("MOD", 2, 2, function (a) {
    var x = N(a[0]), y = N(a[1]); if (isErr(x)) return x; if (isErr(y)) return y;
    if (y === 0) return E("#DIV/0!");
    return clean15(x - y * Math.floor(x / y));
  }, { lift: "all" });
  def("PI", 0, 0, function () { return Math.PI; });

  // logical
  def("IF", 1, 3, function (args, ctx) {
    var cond = deref(evalNode(args[0], ctx));
    function branch(i) { if (i >= args.length) return i === 1 ? true : false; return args[i] === null ? 0 : evalNode(args[i], ctx); }
    if (isRange(cond) || isArr(cond)) {
      var t = branch(1), f = branch(2);
      return lift([cond, t, f], function (c, a, b) { var k = truth(c); if (isErr(k)) return k; var v = k ? a : b; return v === null ? 0 : v; });
    }
    var k = truth(cond);
    if (isErr(k)) return k;
    return branch(k ? 1 : 2);
  }, { lazy: true });
  def("IFS", 2, 254, function (args, ctx) {
    if (args.length % 2) throw XLError("IFS needs pairs of condition, value");
    for (var i = 0; i < args.length; i += 2) {
      var k = truth(deref(evalNode(args[i], ctx)));
      if (isErr(k)) return k;
      if (k) return evalNode(args[i + 1], ctx);
    }
    return E("#N/A");
  }, { lazy: true });
  function logicalAgg(args, mode) {
    var seen = 0, acc = mode === "and", bad = null;
    args.forEach(function (a) {
      if (bad) return;
      eachIn(a, function (x, inRange) {
        if (isErr(x)) { bad = x; return false; }
        var b;
        if (typeof x === "boolean") b = x;
        else if (typeof x === "number") b = x !== 0;
        else if (inRange || x === null || x === MISSING) return;
        else { b = truth(x); if (isErr(b)) { bad = b; return false; } }
        seen++;
        acc = mode === "and" ? acc && b : acc || b;
      });
    });
    if (bad) return bad;
    return seen ? acc : E("#VALUE!");
  }
  def("AND", 1, 255, function (args) { return logicalAgg(args, "and"); });
  def("OR", 1, 255, function (args) { return logicalAgg(args, "or"); });
  def("NOT", 1, 1, function (a) { var k = truth(a[0]); return isErr(k) ? k : !k; }, { lift: "all" });
  def("TRUE", 0, 0, function () { return true; });
  def("FALSE", 0, 0, function () { return false; });
  function errCatch(args, ctx, onlyNA) {
    var v = deref(evalNode(args[0], ctx));
    var alt = function () { return args[1] === null ? 0 : evalNode(args[1], ctx); };
    function hit(x) { return isErr(x) && (!onlyNA || x.code === "#N/A"); }
    if (isRange(v) || isArr(v)) {
      var g = grid(v), a = null;
      return { ar: 1, rows: g.map(function (row) { return row.map(function (x) { if (!hit(x)) return x; if (a === null) a = topLeft(deref(alt())); return a; }); }) };
    }
    return hit(v) ? alt() : v;
  }
  def("IFERROR", 2, 2, function (args, ctx) { return errCatch(args, ctx, false); }, { lazy: true });
  def("IFNA", 2, 2, function (args, ctx) { return errCatch(args, ctx, true); }, { lazy: true });
  def("SWITCH", 3, 254, function (args, ctx) {
    var v = deref(evalNode(args[0], ctx));
    if (isErr(v)) return v;
    var i = 1;
    for (; i + 1 < args.length; i += 2) {
      var w = deref(evalNode(args[i], ctx));
      if (isErr(w)) return w;
      if (cmp(v, w) === 0 && rank(v) === rank(w)) return evalNode(args[i + 1], ctx);
    }
    return i < args.length ? evalNode(args[i], ctx) : E("#N/A");
  }, { lazy: true });
  def("CHOOSE", 2, 255, function (args) {
    var i = num(deref(args[0])); if (isErr(i)) return i;
    i = Math.trunc(i);
    if (i < 1 || i >= args.length) return E("#VALUE!");
    return args[i];
  });

  // information
  def("ISBLANK", 1, 1, function (a) { return a[0] === null; }, { lift: "all", keepErr: true });
  def("ISNUMBER", 1, 1, function (a) { return typeof a[0] === "number"; }, { lift: "all", keepErr: true });
  def("ISTEXT", 1, 1, function (a) { return typeof a[0] === "string"; }, { lift: "all", keepErr: true });
  def("ISLOGICAL", 1, 1, function (a) { return typeof a[0] === "boolean"; }, { lift: "all", keepErr: true });
  def("ISERROR", 1, 1, function (a) { return isErr(a[0]); }, { lift: "all", keepErr: true });
  def("ISNA", 1, 1, function (a) { return isErr(a[0]) && a[0].code === "#N/A"; }, { lift: "all", keepErr: true });
  def("NA", 0, 0, function () { return E("#N/A"); });

  // conditional aggregation
  function makeCrit(c) {
    if (typeof c === "number") return function (v) { return typeof v === "number" && clean15(v) === clean15(c); };
    if (typeof c === "boolean") return function (v) { return v === c; };
    if (c === null || c === MISSING) c = "";
    var s = String(c), m = /^(<=|>=|<>|=|<|>)?([\s\S]*)$/.exec(s), op = m[1] || "", rest = m[2];
    if (rest === "") {
      if (op === "") return function (v) { return v === null || v === ""; };
      if (op === "=") return function (v) { return v === null; };
      if (op === "<>") return function (v) { return v !== null; };
      return function () { return false; };
    }
    var p = parseNumText(rest);
    if (p) {
      var n = clean15(p.n);
      return function (v) {
        if (typeof v === "string" && (op === "" || op === "=" || op === "<>")) { var q = parseNumText(v); var eq = !!q && clean15(q.n) === n; return op === "<>" ? !eq : eq; }
        if (typeof v !== "number") return op === "<>";
        var a = clean15(v);
        switch (op) {
          case "": case "=": return a === n;
          case "<>": return a !== n;
          case "<": return a < n;
          case ">": return a > n;
          case "<=": return a <= n;
          default: return a >= n;
        }
      };
    }
    var up = rest.toUpperCase();
    if (up === "TRUE" || up === "FALSE") {
      var bv = up === "TRUE";
      return function (v) { return op === "<>" ? v !== bv : op === "" || op === "=" ? v === bv : false; };
    }
    if (op === "" || op === "=" || op === "<>") {
      var re = wildRe(rest, true);
      return function (v) { var hit = typeof v === "string" && re.test(v); return op === "<>" ? !hit : hit; };
    }
    var lr = rest.toLowerCase();
    return function (v) {
      if (typeof v !== "string") return false;
      var a = v.toLowerCase();
      switch (op) { case "<": return a < lr; case ">": return a > lr; case "<=": return a <= lr; default: return a >= lr; }
    };
  }
  function critValue(v) { v = deref(v); if (isRange(v) || isArr(v)) v = topLeft(v); return v; }
  // pairs: [rangeArg, critArg, ...]; returns list of [r, c] positions that match all, or an error
  function matchPositions(pairs, shape) {
    var gs = [], tests = [], i;
    for (i = 0; i < pairs.length; i += 2) {
      var cv = critValue(pairs[i + 1]);
      if (isErr(cv)) return cv;
      gs.push(grid(pairs[i]));
      tests.push(makeCrit(cv));
    }
    var R = gs[0].length, C = gs[0][0].length;
    for (i = 1; i < gs.length; i++) if (gs[i].length !== R || gs[i][0].length !== C) return E("#VALUE!");
    if (shape && (shape.length !== R || shape[0].length !== C)) return E("#VALUE!");
    var out = [];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      var ok = true;
      for (i = 0; i < gs.length && ok; i++) ok = tests[i](gs[i][r][c]);
      if (ok) out.push([r, c]);
    }
    return out;
  }
  function resizeLike(target, like) {
    if (!isRange(target) || !isRange(like)) return target;
    var lc = clamp(like);
    return { rg: 1, sk: target.sk, r1: target.r1, c1: target.c1, r2: target.r1 + (lc.r2 - lc.r1), c2: target.c1 + (lc.c2 - lc.c1) };
  }
  function aggregateAt(valsArg, pos, mode) {
    var g = grid(valsArg), list = [];
    for (var i = 0; i < pos.length; i++) {
      var x = g[pos[i][0]] ? g[pos[i][0]][pos[i][1]] : null;
      if (isErr(x)) return x;
      if (typeof x === "number") list.push(x);
    }
    if (mode === "sum") return sum(list);
    if (mode === "avg") return list.length ? clean15(sum(list) / list.length) : E("#DIV/0!");
    if (mode === "max") return list.length ? Math.max.apply(null, list) : 0;
    return list.length ? Math.min.apply(null, list) : 0;
  }
  function checkPairs(args, from, name) { if ((args.length - from) % 2) throw XLError(name + " needs pairs of criteria_range, criteria"); }
  def("COUNTIF", 2, 2, function (a) { var p = matchPositions([a[0], a[1]]); return isErr(p) ? p : p.length; });
  def("COUNTIFS", 2, 254, function (a) { checkPairs(a, 0, "COUNTIFS"); var p = matchPositions(a); return isErr(p) ? p : p.length; });
  function ifOne(a, mode) {
    var p = matchPositions([a[0], a[1]]);
    if (isErr(p)) return p;
    var vals = a.length > 2 && a[2] !== MISSING ? resizeLike(a[2], a[0]) : a[0];
    return aggregateAt(vals, p, mode);
  }
  function ifMany(a, mode, name) {
    checkPairs(a, 1, name);
    var vg = grid(a[0]);
    var p = matchPositions(a.slice(1), vg);
    if (isErr(p)) return p;
    return aggregateAt(a[0], p, mode);
  }
  def("SUMIF", 2, 3, function (a) { return ifOne(a, "sum"); });
  def("AVERAGEIF", 2, 3, function (a) { return ifOne(a, "avg"); });
  def("SUMIFS", 3, 255, function (a) { return ifMany(a, "sum", "SUMIFS"); });
  def("AVERAGEIFS", 3, 255, function (a) { return ifMany(a, "avg", "AVERAGEIFS"); });
  def("MAXIFS", 3, 255, function (a) { return ifMany(a, "max", "MAXIFS"); });
  def("MINIFS", 3, 255, function (a) { return ifMany(a, "min", "MINIFS"); });

  // lookup
  function lookupEq(x, y, wild) {
    if (y === null || y === undefined) return false;
    if (typeof x === "string" && typeof y === "string") {
      if (wild && /[*?~]/.test(x)) return wildRe(x, true).test(y);
      return x.toLowerCase() === y.toLowerCase();
    }
    if (typeof x === "number" && typeof y === "number") return clean15(x) === clean15(y);
    return x === y;
  }
  function approxIndex(x, vals, desc) {
    var best = -1;
    for (var i = 0; i < vals.length; i++) {
      var y = vals[i];
      if (y === null || isErr(y) || rank(y) !== rank(x)) continue;
      var c = cmp(y, x);
      if (desc ? c >= 0 : c <= 0) best = i;
      else break;
    }
    return best;
  }
  function vector(v) {
    var g = grid(v);
    if (g.length === 1) return { vals: g[0], horiz: true, n: g[0].length };
    if (g[0].length === 1) return { vals: g.map(function (r) { return r[0]; }), horiz: false, n: g.length };
    return null;
  }
  function subRange(src, r0, c0, nr, nc) {
    if (isRange(src)) return { rg: 1, sk: src.sk, r1: src.r1 + r0, c1: src.c1 + c0, r2: src.r1 + r0 + nr - 1, c2: src.c1 + c0 + nc - 1 };
    var g = grid(src), rows = [];
    for (var r = 0; r < nr; r++) rows.push(g[r0 + r].slice(c0, c0 + nc));
    return rows.length === 1 && rows[0].length === 1 ? rows[0][0] : { ar: 1, rows: rows };
  }
  function vhlookup(a, vertical) {
    var x = a[0];
    if (isErr(x)) return x;
    var g = grid(a[1]);
    var idx = num(deref(a[2])); if (isErr(idx)) return idx;
    idx = Math.trunc(idx);
    var exact = a.length > 3 ? truth(deref(a[3])) : true;
    if (isErr(exact)) return exact;
    exact = !exact;
    var width = vertical ? g[0].length : g.length;
    if (idx < 1) return E("#VALUE!");
    if (idx > width) return E("#REF!");
    var keys = vertical ? g.map(function (r) { return r[0]; }) : g[0];
    var hit = -1;
    if (x === null) return E("#N/A");
    if (exact) { for (var i = 0; i < keys.length; i++) if (lookupEq(x, keys[i], true)) { hit = i; break; } }
    else hit = approxIndex(x, keys, false);
    if (hit < 0) return E("#N/A");
    var out = vertical ? g[hit][idx - 1] : g[idx - 1][hit];
    return out === null ? 0 : out;
  }
  def("VLOOKUP", 3, 4, function (a) { return vhlookup(a, true); }, { lift: [0] });
  def("HLOOKUP", 3, 4, function (a) { return vhlookup(a, false); }, { lift: [0] });
  def("XLOOKUP", 3, 6, function (a) {
    var x = a[0];
    if (isErr(x)) return x;
    var lv = vector(a[1]);
    if (!lv) return E("#VALUE!");
    var mm = num(deref(opt(a, 4, 0))), sm = num(deref(opt(a, 5, 1)));
    if (isErr(mm)) return mm;
    if (isErr(sm)) return sm;
    var order = [], i;
    for (i = 0; i < lv.n; i++) order.push(i);
    if (sm < 0) order.reverse();
    var hit = -1;
    if (x === null) x = 0;
    for (i = 0; i < order.length && hit < 0; i++) if (lookupEq(x, lv.vals[order[i]], mm === 2)) hit = order[i];
    if (hit < 0 && (mm === -1 || mm === 1)) {
      var bestV = null;
      for (i = 0; i < order.length; i++) {
        var y = lv.vals[order[i]];
        if (y === null || isErr(y) || rank(y) !== rank(x)) continue;
        var c = cmp(y, x);
        if ((mm === -1 && c < 0 && (bestV === null || cmp(y, bestV) > 0)) || (mm === 1 && c > 0 && (bestV === null || cmp(y, bestV) < 0))) { bestV = y; hit = order[i]; }
      }
    }
    if (hit < 0) return a.length > 3 && a[3] !== MISSING ? a[3] : E("#N/A");
    var rg = grid(a[2]), R = rg.length, C = rg[0].length;
    if (!lv.horiz) {
      if (R !== lv.n) return E("#VALUE!");
      return subRange(a[2], hit, 0, 1, C);
    }
    if (C !== lv.n) return E("#VALUE!");
    return subRange(a[2], 0, hit, R, 1);
  }, { lift: [0] });
  function dims(v) {
    if (isRange(v)) return { R: v.r2 - v.r1 + 1, C: v.c2 - v.c1 + 1 };
    var g = grid(v);
    return { R: g.length, C: g[0].length };
  }
  def("INDEX", 2, 3, function (a) {
    var src = a[0], d = dims(src);
    var r = num(deref(a[1])), c = a.length > 2 ? num(deref(a[2])) : null;
    if (isErr(r)) return r;
    if (isErr(c)) return c;
    r = Math.trunc(r);
    if (c === null) { if (d.R === 1) { c = r; r = 1; } else c = d.C === 1 ? 1 : 0; }
    c = Math.trunc(c);
    if (a.length > 2 && a[2] === MISSING) c = d.C === 1 ? 1 : 0;
    if (r < 0 || c < 0) return E("#VALUE!");
    if (r > d.R || c > d.C) return E("#REF!");
    if (r === 0 && c === 0) return src;
    if (r === 0) return subRange(src, 0, c - 1, d.R, 1);
    if (c === 0) return subRange(src, r - 1, 0, 1, d.C);
    return subRange(src, r - 1, c - 1, 1, 1);
  });
  def("MATCH", 2, 3, function (a) {
    var x = deref(a[0]);
    if (isErr(x)) return x;
    var lv = vector(a[1]);
    if (!lv) return E("#N/A");
    var type = a.length > 2 ? num(deref(a[2])) : 1;
    if (isErr(type)) return type;
    if (x === null) return E("#N/A");
    var hit = -1;
    if (type === 0) { for (var i = 0; i < lv.n; i++) if (lookupEq(x, lv.vals[i], true)) { hit = i; break; } }
    else hit = approxIndex(x, lv.vals, type < 0);
    return hit < 0 ? E("#N/A") : hit + 1;
  }, { lift: [0] });
  def("ROWS", 1, 1, function (a) { return dims(a[0]).R; });
  def("COLUMNS", 1, 1, function (a) { return dims(a[0]).C; });
  def("ROW", 0, 1, function (a, ctx) { return a.length && isRange(a[0]) ? a[0].r1 : ctx.r; });
  def("COLUMN", 0, 1, function (a, ctx) { return a.length && isRange(a[0]) ? a[0].c1 : ctx.c; });

  // text
  function S(v) { return str(v); }
  def("LEN", 1, 1, function (a) { return S(a[0]).length; }, { lift: "all" });
  def("UPPER", 1, 1, function (a) { return S(a[0]).toUpperCase(); }, { lift: "all" });
  def("LOWER", 1, 1, function (a) { return S(a[0]).toLowerCase(); }, { lift: "all" });
  def("PROPER", 1, 1, function (a) {
    var s = S(a[0]).toLowerCase(), out = "", prevLetter = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i), letter = ch.toLowerCase() !== ch.toUpperCase();
      out += letter && !prevLetter ? ch.toUpperCase() : ch;
      prevLetter = letter;
    }
    return out;
  }, { lift: "all" });
  def("TRIM", 1, 1, function (a) { return S(a[0]).replace(/^ +| +$/g, "").replace(/ {2,}/g, " "); }, { lift: "all" });
  def("LEFT", 1, 2, function (a) {
    var n = a.length > 1 ? N(a[1]) : 1; if (isErr(n)) return n;
    if (n < 0) return E("#VALUE!");
    return S(a[0]).slice(0, Math.trunc(n));
  }, { lift: "all" });
  def("RIGHT", 1, 2, function (a) {
    var n = a.length > 1 ? N(a[1]) : 1; if (isErr(n)) return n;
    if (n < 0) return E("#VALUE!");
    n = Math.trunc(n);
    var s = S(a[0]);
    return n === 0 ? "" : s.slice(Math.max(0, s.length - n));
  }, { lift: "all" });
  def("MID", 3, 3, function (a) {
    var st = N(a[1]), n = N(a[2]);
    if (isErr(st)) return st;
    if (isErr(n)) return n;
    if (st < 1 || n < 0) return E("#VALUE!");
    st = Math.trunc(st);
    return S(a[0]).substr(st - 1, Math.trunc(n));
  }, { lift: "all" });
  def("REPT", 2, 2, function (a) { var n = N(a[1]); if (isErr(n)) return n; if (n < 0) return E("#VALUE!"); return new Array(Math.trunc(n) + 1).join(S(a[0])); }, { lift: "all" });
  def("EXACT", 2, 2, function (a) { return S(a[0]) === S(a[1]); }, { lift: "all" });
  def("SUBSTITUTE", 3, 4, function (a) {
    var s = S(a[0]), old = S(a[1]), nw = S(a[2]);
    if (!old) return s;
    if (a.length > 3 && a[3] !== MISSING) {
      var k = N(a[3]); if (isErr(k)) return k;
      k = Math.trunc(k);
      if (k < 1) return E("#VALUE!");
      var pos = -1;
      for (var i = 0; i < k; i++) { pos = s.indexOf(old, pos + 1); if (pos < 0) return s; }
      return s.slice(0, pos) + nw + s.slice(pos + old.length);
    }
    return s.split(old).join(nw);
  }, { lift: "all" });
  function findText(a, insensitive) {
    var f = S(a[0]), w = S(a[1]), st = a.length > 2 && a[2] !== MISSING ? N(a[2]) : 1;
    if (isErr(st)) return st;
    st = Math.trunc(st);
    if (st < 1 || st > w.length + 1) return E("#VALUE!");
    if (f === "") return st;
    var idx;
    if (insensitive) {
      var re = wildRe(f, false), sub = w.slice(st - 1), m = re.exec(sub);
      idx = m ? m.index + st - 1 : -1;
    } else idx = w.indexOf(f, st - 1);
    return idx < 0 ? E("#VALUE!") : idx + 1;
  }
  def("FIND", 2, 3, function (a) { return findText(a, false); }, { lift: "all" });
  def("SEARCH", 2, 3, function (a) { return findText(a, true); }, { lift: "all" });
  def("VALUE", 1, 1, function (a) {
    var v = a[0];
    if (typeof v === "number") return v;
    if (typeof v === "boolean") return E("#VALUE!");
    var p = parseNumText(S(v));
    return p ? p.n : E("#VALUE!");
  }, { lift: "all" });
  def("TEXT", 2, 2, function (a) { return textFormat(a[0], S(a[1])); }, { lift: "all" });
  def("CONCATENATE", 1, 255, function (a) { return a.map(S).join(""); }, { lift: "all" });
  def("CONCAT", 1, 253, function (args) {
    var out = "", bad = null;
    args.forEach(function (a) { eachIn(a, function (x) { if (isErr(x)) { bad = bad || x; return false; } out += S(x); }); });
    return bad || out;
  });
  def("TEXTJOIN", 3, 252, function (args) {
    var d = S(critValue(args[0])), ig = truth(critValue(args[1]));
    if (isErr(d)) return d;
    if (isErr(ig)) return ig;
    var parts = [], bad = null;
    args.slice(2).forEach(function (a) {
      eachIn(a, function (x) {
        if (isErr(x)) { bad = bad || x; return false; }
        var s = S(x);
        if (ig && s === "") return;
        parts.push(s);
      });
    });
    return bad || parts.join(d);
  });
  function textSplitAt(a, before) {
    var s = S(a[0]), d = S(a[1]), k = a.length > 2 && a[2] !== MISSING ? N(a[2]) : 1;
    if (isErr(k)) return k;
    k = Math.trunc(k);
    if (k === 0 || d === "") return E("#VALUE!");
    var pos = -1;
    if (k > 0) { for (var i = 0; i < k; i++) { pos = s.indexOf(d, pos < 0 ? 0 : pos + d.length); if (pos < 0) return E("#N/A"); } }
    else { pos = s.length; for (var j = 0; j < -k; j++) { pos = s.lastIndexOf(d, pos - 1); if (pos < 0) return E("#N/A"); } }
    return before ? s.slice(0, pos) : s.slice(pos + d.length);
  }
  def("TEXTBEFORE", 2, 3, function (a) { return textSplitAt(a, true); }, { lift: "all" });
  def("TEXTAFTER", 2, 3, function (a) { return textSplitAt(a, false); }, { lift: "all" });

  // dates
  function serialArg(v) {
    var n = N(v);
    if (isErr(n)) return n;
    if (n < 0) return E("#NUM!");
    return n;
  }
  def("DATE", 3, 3, function (a) {
    var y = N(a[0]), m = N(a[1]), d = N(a[2]);
    if (isErr(y)) return y;
    if (isErr(m)) return m;
    if (isErr(d)) return d;
    y = Math.trunc(y);
    if (y < 0 || y > 9999) return E("#NUM!");
    var s = ymdToSerial(y, Math.trunc(m), Math.trunc(d));
    return s < 0 ? E("#NUM!") : s;
  }, { lift: "all" });
  def("YEAR", 1, 1, function (a) { var s = serialArg(a[0]); return isErr(s) ? s : serialToParts(s).y; }, { lift: "all" });
  def("MONTH", 1, 1, function (a) { var s = serialArg(a[0]); return isErr(s) ? s : serialToParts(s).m; }, { lift: "all" });
  def("DAY", 1, 1, function (a) { var s = serialArg(a[0]); return isErr(s) ? s : serialToParts(s).d; }, { lift: "all" });
  def("WEEKDAY", 1, 2, function (a) {
    var s = serialArg(a[0]); if (isErr(s)) return s;
    var t = a.length > 1 && a[1] !== MISSING ? N(a[1]) : 1;
    var wd = serialToParts(s).wd;
    if (t === 1) return wd + 1;
    if (t === 2) return wd === 0 ? 7 : wd;
    if (t === 3) return wd === 0 ? 6 : wd - 1;
    return E("#NUM!");
  }, { lift: "all" });
  def("TODAY", 0, 0, function () { var d = new Date(); return ymdToSerial(d.getFullYear(), d.getMonth() + 1, d.getDate()); });
  function addMonths(s, k, eom) {
    var p = serialToParts(s), m = p.m + Math.trunc(k);
    var last = serialToParts(ymdToSerial(p.y, m + 1, 0)).d;
    return ymdToSerial(p.y, m, eom ? last : Math.min(p.d, last));
  }
  def("EDATE", 2, 2, function (a) { var s = serialArg(a[0]), k = N(a[1]); if (isErr(s)) return s; if (isErr(k)) return k; return addMonths(Math.floor(s), k, false); }, { lift: "all" });
  def("EOMONTH", 2, 2, function (a) { var s = serialArg(a[0]), k = N(a[1]); if (isErr(s)) return s; if (isErr(k)) return k; return addMonths(Math.floor(s), k, true); }, { lift: "all" });
  def("DAYS", 2, 2, function (a) { var e = serialArg(a[0]), s = serialArg(a[1]); if (isErr(e)) return e; if (isErr(s)) return s; return Math.floor(e) - Math.floor(s); }, { lift: "all" });
  def("DATEDIF", 3, 3, function (a) {
    var s = serialArg(a[0]), e = serialArg(a[1]), u = S(a[2]).toUpperCase();
    if (isErr(s)) return s;
    if (isErr(e)) return e;
    s = Math.floor(s); e = Math.floor(e);
    if (s > e) return E("#NUM!");
    var p = serialToParts(s), q = serialToParts(e);
    var months = (q.y - p.y) * 12 + (q.m - p.m) - (q.d < p.d ? 1 : 0);
    if (u === "D") return e - s;
    if (u === "M") return months;
    if (u === "Y") return Math.floor(months / 12);
    if (u === "YM") return months % 12;
    if (u === "MD") { var md = q.d - p.d; if (md < 0) md += serialToParts(ymdToSerial(q.y, q.m, 0)).d; return md; }
    return E("#NUM!");
  }, { lift: "all" });
  def("DATEVALUE", 1, 1, function (a) { var p = typeof a[0] === "string" ? parseNumText(a[0]) : null; return p && p.fmt === "date" ? p.n : E("#VALUE!"); }, { lift: "all" });

  // dynamic arrays
  def("FILTER", 2, 3, function (a) {
    var g = grid(a[0]), inc = grid(a[1]), R = g.length, C = g[0].length, rows = [], r, c, k;
    if (inc[0].length === 1 && inc.length === R) {
      for (r = 0; r < R; r++) {
        k = inc[r][0];
        if (isErr(k)) return k;
        k = truth(k);
        if (isErr(k)) return k;
        if (k) rows.push(g[r].slice());
      }
    } else if (inc.length === 1 && inc[0].length === C) {
      var keep = [];
      for (c = 0; c < C; c++) { k = inc[0][c]; if (isErr(k)) return k; k = truth(k); if (isErr(k)) return k; if (k) keep.push(c); }
      if (keep.length) for (r = 0; r < R; r++) rows.push(keep.map(function (cc) { return g[r][cc]; }));
    } else return E("#VALUE!");
    if (!rows.length) return a.length > 2 && a[2] !== MISSING ? a[2] : E("#CALC!");
    return { ar: 1, rows: rows };
  });
  function sortRows(rows, keys) {
    var idx = rows.map(function (_, i) { return i; });
    idx.sort(function (x, y) {
      for (var k = 0; k < keys.length; k++) {
        var a = keys[k].vals[x], b = keys[k].vals[y];
        if (a === null && b === null) continue;
        if (a === null) return 1;
        if (b === null) return -1;
        var c = cmp(a, b);
        if (c) return c * keys[k].order;
      }
      return x - y;
    });
    return idx.map(function (i) { return rows[i]; });
  }
  function transpose(g) { var out = []; for (var c = 0; c < g[0].length; c++) out.push(g.map(function (r) { return r[c]; })); return out; }
  def("SORT", 1, 4, function (a) {
    var g = grid(a[0]);
    var si = num(deref(opt(a, 1, 1))), so = num(deref(opt(a, 2, 1))), byCol = truth(deref(opt(a, 3, false)));
    if (isErr(si)) return si;
    if (isErr(so)) return so;
    if (isErr(byCol)) return byCol;
    if (byCol) g = transpose(g);
    si = Math.trunc(si);
    if (si < 1 || si > g[0].length || (so !== 1 && so !== -1)) return E("#VALUE!");
    var out = sortRows(g, [{ vals: g.map(function (r) { return r[si - 1]; }), order: so }]);
    return { ar: 1, rows: byCol ? transpose(out) : out };
  });
  def("SORTBY", 2, 253, function (a) {
    var g = grid(a[0]), keys = [];
    for (var i = 1; i < a.length; i += 2) {
      var v = vector(a[i]);
      if (!v || v.n !== g.length) return E("#VALUE!");
      var o = i + 1 < a.length ? num(deref(a[i + 1])) : 1;
      if (isErr(o)) return o;
      keys.push({ vals: v.vals, order: o < 0 ? -1 : 1 });
    }
    return { ar: 1, rows: sortRows(g, keys) };
  });
  def("UNIQUE", 1, 3, function (a) {
    var g = grid(a[0]);
    var byCol = truth(deref(opt(a, 1, false))), once = truth(deref(opt(a, 2, false)));
    if (isErr(byCol)) return byCol;
    if (isErr(once)) return once;
    if (byCol) g = transpose(g);
    var seen = {}, order = [];
    g.forEach(function (row) {
      var key = row.map(function (x) { return rank(x === null ? 0 : x) + ":" + (x === null ? "" : typeof x === "string" ? x.toLowerCase() : String(x)); }).join("\u0001");
      if (!seen[key]) { seen[key] = { row: row, n: 0 }; order.push(key); }
      seen[key].n++;
    });
    var out = order.filter(function (k) { return !once || seen[k].n === 1; }).map(function (k) { return seen[k].row; });
    if (!out.length) return E("#CALC!");
    return { ar: 1, rows: byCol ? transpose(out) : out };
  });
  def("SEQUENCE", 1, 4, function (a) {
    var R = num(deref(a[0])), C = num(deref(opt(a, 1, 1))), st = num(deref(opt(a, 2, 1))), sp = num(deref(opt(a, 3, 1)));
    if (isErr(R)) return R;
    if (isErr(C)) return C;
    if (isErr(st)) return st;
    if (isErr(sp)) return sp;
    R = Math.trunc(R); C = Math.trunc(C);
    if (R < 1 || C < 1) return E("#CALC!");
    if (R * C > 100000) return E("#NUM!");
    var rows = [];
    for (var r = 0; r < R; r++) { var row = []; for (var c = 0; c < C; c++) row.push(clean15(st + (r * C + c) * sp)); rows.push(row); }
    return { ar: 1, rows: rows };
  });

  // ---------------------------------------------------------------- TEXT() number formats
  function splitSections(f) {
    var out = [], cur = "", q = false;
    for (var i = 0; i < f.length; i++) {
      var ch = f.charAt(i);
      if (ch === '"') q = !q;
      if (ch === ";" && !q) { out.push(cur); cur = ""; continue; }
      if (ch === "\\" && !q && i + 1 < f.length) { cur += ch + f.charAt(++i); continue; }
      cur += ch;
    }
    out.push(cur);
    return out;
  }
  function isDateFormat(f) {
    var s = f.replace(/"[^"]*"/g, "").replace(/\\./g, "");
    if (/[0#?]/.test(s)) return false;
    return /[ydhs]/i.test(s) || /m/i.test(s);
  }
  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  function formatDate(v, f) {
    var p = serialToParts(v), frac = v - Math.floor(v);
    var secs = Math.round(frac * 86400), hh = Math.floor(secs / 3600), mi = Math.floor((secs % 3600) / 60), ss = secs % 60;
    var ampm = /AM\/PM/i.test(f);
    var out = "", i = 0, lastH = false;
    while (i < f.length) {
      var rest = f.slice(i), m;
      if (rest.charAt(0) === '"') { var j = f.indexOf('"', i + 1); if (j < 0) j = f.length; out += f.slice(i + 1, j); i = j + 1; continue; }
      if (rest.charAt(0) === "\\") { out += f.charAt(i + 1); i += 2; continue; }
      if ((m = /^AM\/PM/i.exec(rest))) { out += hh < 12 ? "AM" : "PM"; i += 5; continue; }
      if ((m = /^(y+|m+|d+|h+|s+)/i.exec(rest))) {
        var tk = m[1].toLowerCase(), L = tk.length, ch = tk.charAt(0);
        if (ch === "y") out += L <= 2 ? pad2(p.y % 100) : String(p.y);
        else if (ch === "d") out += L === 1 ? p.d : L === 2 ? pad2(p.d) : L === 3 ? DAYS[p.wd].slice(0, 3) : DAYS[p.wd];
        else if (ch === "h") { var h = ampm ? (hh % 12 || 12) : hh; out += L === 1 ? h : pad2(h); lastH = true; }
        else if (ch === "s") out += L === 1 ? ss : pad2(ss);
        else if (lastH && L <= 2) { out += L === 1 ? mi : pad2(mi); lastH = false; }
        else out += L === 1 ? p.m : L === 2 ? pad2(p.m) : L === 3 ? MONTHS[p.m - 1].slice(0, 3) : L === 5 ? MONTHS[p.m - 1].charAt(0) : MONTHS[p.m - 1];
        i += L;
        continue;
      }
      out += rest.charAt(0);
      i++;
    }
    return out;
  }
  function formatNumber(v, sec, neg) {
    var prefix = "", pat = "", suffix = "", state = 0, pct = false, i = 0;
    while (i < sec.length) {
      var ch = sec.charAt(i), lit = null;
      if (ch === '"') { var j = sec.indexOf('"', i + 1); if (j < 0) j = sec.length; lit = sec.slice(i + 1, j); i = j + 1; }
      else if (ch === "\\") { lit = sec.charAt(i + 1); i += 2; }
      else if ("0#?.,".indexOf(ch) >= 0 && state < 2) { state = 1; pat += ch; i++; continue; }
      else if (ch === "%") { pct = true; lit = "%"; i++; }
      else if (ch === "_") { lit = " "; i += 2; }
      else if (ch === "*") { i += 2; continue; }
      else { lit = ch; i++; }
      if (state === 0) prefix += lit;
      else { state = 2; suffix += lit; }
    }
    var x = Math.abs(v) * (pct ? 100 : 1);
    var dot = pat.indexOf(".");
    var intPat = dot >= 0 ? pat.slice(0, dot) : pat, decPat = dot >= 0 ? pat.slice(dot + 1) : "";
    var trailingCommas = /,+$/.exec(intPat);
    if (trailingCommas && dot < 0) { x = x / Math.pow(1000, trailingCommas[0].length); intPat = intPat.slice(0, -trailingCommas[0].length); }
    var decimals = (decPat.match(/[0#?]/g) || []).length;
    var decZeros = (decPat.match(/0/g) || []).length;
    var minInt = (intPat.match(/0/g) || []).length;
    var thousands = intPat.indexOf(",") >= 0;
    var rounded = roundTo(x, decimals, "half");
    var s = rounded.toFixed(decimals);
    var ip = s.split(".")[0], dp = s.split(".")[1] || "";
    while (dp.length > decZeros && dp.charAt(dp.length - 1) === "0") dp = dp.slice(0, -1);
    if (ip === "0" && minInt === 0) ip = "";
    while (ip.length < minInt) ip = "0" + ip;
    if (thousands) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    var body = pat ? ip + (dot >= 0 ? "." + dp : "") : "";
    var isZero = rounded === 0;
    return (neg && !isZero ? "-" : "") + prefix + body + suffix;
  }
  function textFormat(v, f) {
    if (typeof v === "string") { var p = parseNumText(v); if (!p) return v; v = p.n; }
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (v === null || v === MISSING) v = 0;
    if (f === "" ) return "";
    if (/^general$/i.test(f)) return fmtGeneral(v);
    var secs = splitSections(f), sec = secs[0], neg = v < 0;
    if (neg && secs.length > 1) { sec = secs[1]; neg = false; v = -v; }
    else if (v === 0 && secs.length > 2) sec = secs[2];
    if (isDateFormat(sec)) return v < 0 ? E("#VALUE!") : formatDate(v, sec);
    return formatNumber(v, sec, neg);
  }

  // ---------------------------------------------------------------- run + inspect
  function orderedFormulaCells() {
    var list = [];
    for (var k in cells) if (cells[k].ast) list.push(cells[k]);
    list.sort(function (a, b) { return sheetMap[a.sk].idx - sheetMap[b.sk].idx || a.r - b.r || a.c - b.c; });
    return list;
  }
  function calculate() {
    var list = orderedFormulaCells();
    for (var round = 0; round < 8; round++) {
      pass++;
      boundsCache = {};
      circular = {};
      list.forEach(evalCell);
      var next = { claims: {}, list: [], blocked: {} };
      list.forEach(function (cell) {
        if (!cell.array) return;
        var rows = cell.array.rows, R = rows.length, C = rows[0].length, blocked = false, r, c;
        for (r = 0; r < R && !blocked; r++) for (c = 0; c < C && !blocked; c++) {
          if (!r && !c) continue;
          var rr = cell.r + r, cc = cell.c + c, key = ck(cell.sk, rr, cc);
          if (rr > MAXROW || cc > MAXCOL || cells[key] || next.claims[key]) blocked = true;
        }
        if (blocked) { next.blocked[cell.key] = true; return; }
        for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
          if (!r && !c) continue;
          var key2 = ck(cell.sk, cell.r + r, cell.c + c);
          next.claims[key2] = cell.key;
          next.list.push({ sk: cell.sk, r: cell.r + r, c: cell.c + c });
        }
      });
      var same = JSON.stringify(next.claims) === JSON.stringify(spill.claims) && JSON.stringify(next.blocked) === JSON.stringify(spill.blocked);
      spill = next;
      if (same) break;
    }
    // the final spill map matches the pass that produced it; recompute once more so cells see it
    pass++;
    boundsCache = {};
    circular = {};
    list.forEach(evalCell);
    var warn = [];
    for (var ckey in circular) { var cl = cells[ckey]; cl.result = 0; warn.push(sheetLabel(cl.sk) + addr(cl.r, cl.c)); }
    return warn;
  }
  function valueAt(sk, r, c) {
    var key = ck(sk, r, c), cell = cells[key];
    if (cell) return cell.ast ? cell.result : cell.value;
    var ak = spill.claims[key];
    if (ak) {
      var anchor = cells[ak];
      if (anchor.array && !spill.blocked[ak]) {
        var row = anchor.array.rows[r - anchor.r];
        var x = row ? row[c - anchor.c] : null;
        return x === null || x === undefined ? 0 : x;
      }
    }
    return null;
  }
  function fmtOf(node, sk, depth) {
    if (!node || depth > 20) return null;
    if (node.t === "func") {
      var nm = node.name.toUpperCase();
      if (/^(DATE|TODAY)$/.test(nm)) return "date";
      if ((nm === "MIN" || nm === "MAX") && node.args[0] && node.args[0].t === "ref") return fmtOfRef(node.args[0], sk, depth);
      return null;
    }
    if (node.t === "ref" && node.kind === "cell" && !node.spill) return fmtOfRef(node, sk, depth);
    if (node.t === "neg") return fmtOf(node.a, sk, depth + 1);
    if (node.t === "bin" && (node.op === "+" || node.op === "-")) {
      var fa = fmtOf(node.a, sk, depth + 1), fb = fmtOf(node.b, sk, depth + 1);
      if (fa === "date" && fb === "date") return node.op === "-" ? null : "date";
      if (fa === "date" || fb === "date") return "date";
      if (fa === "pct" && fb === "pct") return "pct";
      return null;
    }
    return null;
  }
  function fmtOfRef(node, sk, depth) {
    var s = node.sheet != null ? node.sheet.toLowerCase() : sk;
    var cell = cells[ck(s, node.r1, node.c1)];
    if (!cell) return null;
    return cell.ast ? fmtOf(cell.ast, cell.sk, depth + 1) : cell.fmt;
  }
  function displayValue(v, fmt) {
    if (v === null || v === undefined) return "";
    if (isErr(v)) return v.code;
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v === "string") return v;
    if (fmt === "date" && v >= 0 && v < 2958466) return formatDate(v, "m/d/yyyy");
    if (fmt === "pct") return String(roundTo(v * 100, 2, "half")) + "%";
    return fmtGeneral(v);
  }
  function displayAt(sk, r, c) {
    var cell = cells[ck(sk, r, c)];
    var v = valueAt(sk, r, c);
    var fmt = null;
    if (cell) fmt = cell.ast ? fmtOf(cell.ast, cell.sk, 0) : cell.fmt;
    return displayValue(v, typeof v === "number" ? fmt : null);
  }
  function render() {
    var lines = [];
    var multi = sheets.length > 1;
    if (!sheets.length) return ["(the sheet is empty)"];
    sheets.forEach(function (sh, si) {
      boundsCache = {};
      var b = bounds(sh.key);
      if (multi) { if (si) lines.push(""); lines.push("[" + sh.name + "]"); }
      if (!b.r) { lines.push("(empty sheet)"); return; }
      var R = b.r, C = b.c, rows = [], widths = [], r, c;
      for (c = 1; c <= C; c++) widths[c] = numToCol(c).length;
      for (r = 1; r <= R; r++) {
        var row = [];
        for (c = 1; c <= C; c++) {
          var v = valueAt(sh.key, r, c), text = displayAt(sh.key, r, c);
          row[c] = { text: text, align: typeof v === "number" ? "r" : typeof v === "boolean" || isErr(v) ? "c" : "l" };
          if (text.length > widths[c]) widths[c] = text.length;
        }
        rows.push(row);
      }
      var rw = String(R).length;
      function padTo(s, w, align) {
        var gap = w - s.length;
        if (gap <= 0) return s;
        if (align === "r") return new Array(gap + 1).join(" ") + s;
        if (align === "c") { var left = Math.floor(gap / 2); return new Array(left + 1).join(" ") + s + new Array(gap - left + 1).join(" "); }
        return s + new Array(gap + 1).join(" ");
      }
      var head = padTo("", rw, "l") + " |", sep = new Array(rw + 2).join("-") + "+";
      for (c = 1; c <= C; c++) {
        head += " " + padTo(numToCol(c), widths[c], "l") + (c < C ? " |" : "");
        sep += new Array(widths[c] + 3).join("-") + (c < C ? "+" : "");
      }
      lines.push(head.replace(/\s+$/, ""));
      lines.push(sep);
      for (r = 0; r < R; r++) {
        var line = padTo(String(r + 1), rw, "r") + " |";
        for (c = 1; c <= C; c++) line += " " + padTo(rows[r][c].text, widths[c], rows[r][c].align) + (c < C ? " |" : "");
        lines.push(line.replace(/\s+$/, ""));
      }
    });
    return lines;
  }
  function parseAddr(a) {
    var s = String(a).trim(), sk = null, m = /^(?:'((?:[^']|'')+)'|([^!]+))!(.*)$/.exec(s);
    if (m) { sk = (m[1] != null ? m[1].replace(/''/g, "'") : m[2]).toLowerCase(); s = m[3]; }
    if (sk === null) sk = sheets.length ? sheets[0].key : "sheet1";
    var parts = s.replace(/\$/g, "").split(":");
    var p1 = cellPart(parts[0]), p2 = parts[1] ? cellPart(parts[1]) : p1;
    if (!p1 || !p2) throw new Error("Bad cell address: " + a);
    return { sk: sk, r1: Math.min(p1.r, p2.r), c1: Math.min(p1.c, p2.c), r2: Math.max(p1.r, p2.r), c2: Math.max(p1.c, p2.c) };
  }
  function toJS(v) {
    if (isErr(v)) return v.code;
    if (v === undefined || v === MISSING) return null;
    return v;
  }
  function evalFormula(text) {
    var f = compile(String(text));
    var sk = sheets.length ? sheets[0].key : "sheet1";
    var v = evalNode(f.ast, { sk: sk, r: 1, c: 1 });
    if (isRange(v) && v.r1 === v.r2 && v.c1 === v.c2) v = getCell(v.sk, v.r1, v.c1);
    if (isRange(v) || isArr(v)) return grid(v).map(function (row) { return row.map(toJS); });
    return toJS(v);
  }

  return {
    load: load,
    calculate: calculate,
    render: render,
    value: function (a) { var p = parseAddr(a); return toJS(valueAt(p.sk, p.r1, p.c1)); },
    values: function (a) {
      var p = parseAddr(a), out = [];
      for (var r = p.r1; r <= p.r2; r++) for (var c = p.c1; c <= p.c2; c++) out.push(toJS(valueAt(p.sk, r, c)));
      return out;
    },
    text: function (a) { var p = parseAddr(a); return displayAt(p.sk, p.r1, p.c1); },
    formula: function (a) { var p = parseAddr(a); var cell = cells[ck(p.sk, p.r1, p.c1)]; return cell && cell.ast ? cell.text : null; },
    evalFormula: evalFormula,
    sheetNames: function () { return sheets.map(function (s) { return s.name; }); },
    nameList: function () { return Object.keys(names).map(function (k) { return names[k].name; }); }
  };
}
`;

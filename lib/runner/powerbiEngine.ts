/**
 * Zero-network DAX engine for Power BI lessons (used by powerbiHarness.ts).
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside POWERBI_ENGINE_SOURCE.
 *
 * ---------------------------------------------------------------------------------------------
 * SETUP FORMAT (a lesson's "=== setup" section, arrives as the file named "setup")
 *
 *   // comment (also "# comment")
 *   TABLE Product
 *   ProductKey:int | Product:text | Category:text | List Price:number
 *   1 | Mountain Bike | Bikes | 1200
 *   2 | Helmet | Accessories | 60
 *                                   <- a blank line ends the table
 *   DATETABLE Date 2023-01-01 2024-12-31
 *   RELATIONSHIP Sales[ProductKey] -> Product[ProductKey]
 *
 * - TABLE: the next line is the header ("Name:type" cells separated by "|"), then one row per line.
 *   Types: int, number (decimal/currency), text, date (YYYY-MM-DD), bool. An empty cell is BLANK.
 * - DATETABLE Name from to: generates a marked date table with one row per day and the columns
 *   Date, Year, Quarter ("Q1"), Month Number, Month Name ("January"), Year Month ("2023-01").
 * - RELATIONSHIP Many[Key] -> One[Key]: one-to-many, single direction (filters flow from the
 *   one side to the many side). Table names with spaces may be quoted: 'Sales Data'[Key].
 *
 * LEARNER FILE (model.dax), written the way Power BI Desktop shows definitions:
 *   Total Sales = SUM(Sales[Amount])                 -> measure (any name, may contain spaces/%)
 *   Sales[Profit] = Sales[Amount] - Sales[Cost]      -> calculated column in table Sales
 *   Top Products = TOPN(3, Product, [Total Sales])   -> calculated table (expression returns a table)
 *   EVALUATE SUMMARIZECOLUMNS(...) ORDER BY ...      -> DAX query; its result prints in the console
 *   DEFINE MEASURE Sales[X] = ...  VAR v = ...  EVALUATE ...   (DAX Studio style query)
 * Every definition starts on a new line; continuation lines are free-form. Comments: // -- /* * /
 * ---------------------------------------------------------------------------------------------
 */
export const POWERBI_ENGINE_SOURCE = String.raw`
function __cq_pbi_engine() {
  var SEP = "\u0001";
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function lower(s) { return String(s).toLowerCase(); }

  function DaxError(msg) { var e = new Error(msg); e.isDax = true; return e; }

  // ---------------------------------------------------------------- values
  function DDate(n) { this.n = n; }
  function mkDate(y, m, d) { return new DDate(Math.round(Date.UTC(y, m - 1, d) / 86400000)); }
  function isDate(v) { return v instanceof DDate; }
  function isTable(v) { return !!(v && v.__table); }
  function parts(v) { var dt = new Date(Math.floor(v.n) * 86400000); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), wd: dt.getUTCDay() }; }
  function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function isoDate(v) { var p = parts(v); return p.y + "-" + pad2(p.m) + "-" + pad2(p.d); }
  function parseDate(s) {
    var m = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/.exec(String(s));
    if (m) return mkDate(+m[1], +m[2], +m[3]);
    m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(String(s));
    if (m) return mkDate(+m[3], +m[1], +m[2]);
    return null;
  }
  function addMonths(n, k) {
    var p = parts(new DDate(n)); var tm = p.m - 1 + k;
    var y = p.y + Math.floor(tm / 12); var m = ((tm % 12) + 12) % 12 + 1;
    return mkDate(y, m, Math.min(p.d, dim(y, m))).n;
  }

  function keyOf(v) {
    if (v === null || v === undefined) return "_";
    if (typeof v === "number") return "n" + v;
    if (typeof v === "string") return "s" + v.toLowerCase();
    if (typeof v === "boolean") return v ? "T" : "F";
    if (isDate(v)) return "d" + v.n;
    return "?" + String(v);
  }
  function tupKey(arr) { var s = ""; for (var i = 0; i < arr.length; i++) s += (i ? SEP : "") + keyOf(arr[i]); return s; }

  function tname(v) {
    if (v === null || v === undefined) return "Blank";
    if (typeof v === "string") return "Text";
    if (typeof v === "boolean") return "True/False";
    if (isDate(v)) return "Date";
    if (typeof v === "number") return Number.isInteger(v) ? "Integer" : "Number";
    return "Table";
  }
  function toNum(v) {
    if (v === null || v === undefined) return 0;
    if (typeof v === "number") return v;
    if (typeof v === "boolean") return v ? 1 : 0;
    if (isDate(v)) return v.n + 25569;
    if (typeof v === "string") {
      var t = v.trim();
      if (t !== "" && isFinite(+t)) return +t;
      throw DaxError("Cannot convert value '" + v + "' of type Text to type Number.");
    }
    throw DaxError("A table was used where a single number was expected.");
  }
  function toBool(v) {
    if (v === null || v === undefined) return false;
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    if (isDate(v)) return true;
    if (typeof v === "string") {
      var l = v.trim().toLowerCase();
      if (l === "true") return true;
      if (l === "false") return false;
      throw DaxError("Cannot convert value '" + v + "' of type Text to type True/False.");
    }
    throw DaxError("A table was used where a single TRUE/FALSE value was expected.");
  }
  function numStr(v) {
    if (!isFinite(v)) return isNaN(v) ? "NaN" : (v > 0 ? "Infinity" : "-Infinity");
    if (Number.isInteger(v)) return String(v);
    return String(Number(v.toPrecision(15)));
  }
  function toStr(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "string") return v;
    if (typeof v === "number") return numStr(v);
    if (typeof v === "boolean") return v ? "True" : "False";
    if (isDate(v)) return isoDate(v);
    throw DaxError("A table was used where a single text value was expected.");
  }
  function toDate(v) {
    if (v === null || v === undefined) return null;
    if (isDate(v)) return v;
    if (typeof v === "number") return new DDate(Math.floor(v) - 25569);
    if (typeof v === "string") { var d = parseDate(v); if (d) return d; }
    throw DaxError("Cannot convert value '" + toStr(v) + "' of type " + tname(v) + " to type Date.");
  }
  function cmp(a, b) {
    if ((a === null || a === undefined) && (b === null || b === undefined)) return 0;
    if (a === null || a === undefined) a = typeof b === "string" ? "" : 0;
    if (b === null || b === undefined) b = typeof a === "string" ? "" : 0;
    var sa = typeof a === "string", sb = typeof b === "string";
    if (sa && sb) { var x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
    if (sa || sb) throw DaxError("DAX comparison operations do not support comparing values of type Text with values of type " + tname(sa ? b : a) + ". Consider using the VALUE or FORMAT function to convert one of the values.");
    var p = toNum(a), q = toNum(b);
    return p < q ? -1 : p > q ? 1 : 0;
  }
  function sortRank(v) { return v === null || v === undefined ? 0 : typeof v === "boolean" ? 1 : typeof v === "string" ? 3 : 2; }
  function sortCmp(a, b) {
    var ra = sortRank(a), rb = sortRank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 0) return 0;
    if (ra === 3) { var x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
    var p = toNum(a), q = toNum(b);
    return p < q ? -1 : p > q ? 1 : 0;
  }
  function roundHalf(x, d) { var m = Math.pow(10, d); var s = x < 0 ? -1 : 1; return s * Math.round(Number((Math.abs(x) * m).toPrecision(15))) / m; }

  // ---------------------------------------------------------------- tokenizer
  var TWO = ["&&", "||", "<=", ">=", "<>", "==", ":="];
  var ONE = "+-*/^&=<>(),{}";
  function tokenize(src) {
    var toks = [], i = 0, n = src.length, line = 1, ls = true, m;
    function err(msg) { throw DaxError(msg + " (line " + line + ")"); }
    while (i < n) {
      var ch = src.charAt(i);
      if (ch === "\n") { line++; ls = true; i++; continue; }
      if (/\s/.test(ch)) { i++; continue; }
      var two = src.substr(i, 2);
      if (two === "//" || two === "--") { while (i < n && src.charAt(i) !== "\n") i++; continue; }
      if (two === "/*") {
        var end = src.indexOf("*/", i + 2); var stop = end < 0 ? n : end + 2;
        for (var k = i; k < stop; k++) if (src.charAt(k) === "\n") { line++; ls = true; }
        i = stop; continue;
      }
      var tok = { s: i, line: line, ls: ls }; ls = false;
      var chunk = src.slice(i, i + 200);
      if ((m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(chunk))) { tok.t = "num"; tok.v = parseFloat(m[0]); i += m[0].length; }
      else if (ch === '"' || ch === "'") {
        var q = ch, j = i + 1, s = "";
        while (true) {
          if (j >= n) err("Unterminated " + (q === '"' ? "text string" : "quoted table name"));
          var c = src.charAt(j);
          if (c === q) { if (src.charAt(j + 1) === q) { s += q; j += 2; continue; } j++; break; }
          if (c === "\n") line++;
          s += c; j++;
        }
        tok.t = q === '"' ? "str" : "q"; tok.v = s; i = j;
      } else if (ch === "[") {
        var j2 = i + 1, s2 = "";
        while (true) {
          if (j2 >= n || src.charAt(j2) === "\n") err("Missing ] after [" + s2);
          var c2 = src.charAt(j2);
          if (c2 === "]") { if (src.charAt(j2 + 1) === "]") { s2 += "]"; j2 += 2; continue; } j2++; break; }
          s2 += c2; j2++;
        }
        tok.t = "br"; tok.v = s2.trim(); i = j2;
      } else if ((m = /^[A-Za-z_À-￿][A-Za-z0-9_.À-￿]*/.exec(chunk))) { tok.t = "id"; tok.v = m[0]; i += m[0].length; }
      else if (TWO.indexOf(two) >= 0) { tok.t = "op"; tok.v = two; i += 2; }
      else if (ONE.indexOf(ch) >= 0) { tok.t = "op"; tok.v = ch; i++; }
      else { tok.t = "punct"; tok.v = ch; i++; }
      tok.e = i;
      toks.push(tok);
    }
    toks.push({ t: "eof", v: "", s: n, e: n, line: line, ls: true });
    return toks;
  }

  // ---------------------------------------------------------------- parser
  var BIN = { "||": 1, "&&": 2, "=": 4, "==": 4, "<>": 4, "<": 4, ">": 4, "<=": 4, ">=": 4, "&": 5, "+": 6, "-": 6, "*": 7, "/": 7, "^": 9 };
  function Parser(src) { this.src = src; this.toks = tokenize(src); this.p = 0; }
  Parser.prototype.peek = function (o) { return this.toks[Math.min(this.p + (o || 0), this.toks.length - 1)]; };
  Parser.prototype.next = function () { var t = this.toks[Math.min(this.p, this.toks.length - 1)]; if (this.p < this.toks.length - 1) this.p++; return t; };
  Parser.prototype.isOp = function (v, o) { var t = this.peek(o); return t.t === "op" && t.v === v; };
  Parser.prototype.isKw = function (v, o) { var t = this.peek(o); return t.t === "id" && t.v.toUpperCase() === v; };
  Parser.prototype.text = function (t) { return this.src.slice(t.s, t.e); };
  Parser.prototype.fail = function (t, msg) {
    throw DaxError(msg + (t.t === "eof" ? " but reached the end of the code" : " but found '" + this.text(t) + "'") + " (line " + t.line + ")");
  };
  Parser.prototype.expectOp = function (v) { var t = this.peek(); if (t.t !== "op" || t.v !== v) this.fail(t, "Expected '" + v + "'"); return this.next(); };
  Parser.prototype.expr = function (min) {
    var left = this.prefix();
    while (true) {
      var t = this.peek(), op = null, bp = 0;
      if (t.t === "op" && BIN[t.v]) { op = t.v; bp = BIN[t.v]; }
      else if (t.t === "id" && t.v.toUpperCase() === "IN") { op = "IN"; bp = 4; }
      if (!op || bp <= min) break;
      this.next();
      var right = this.expr(op === "^" ? bp - 1 : bp);
      left = { k: "bin", op: op, l: left, r: right };
    }
    return left;
  };
  Parser.prototype.prefix = function () {
    var t = this.next();
    if (t.t === "num") return { k: "num", v: t.v };
    if (t.t === "str") return { k: "str", v: t.v };
    if (t.t === "br") return { k: "col", t: null, c: t.v };
    if (t.t === "op") {
      if (t.v === "-") return { k: "neg", e: this.expr(8) };
      if (t.v === "+") return this.expr(8);
      if (t.v === "(") {
        var e = this.expr(0);
        if (this.isOp(",")) {
          var items = [e];
          while (this.isOp(",")) { this.next(); items.push(this.expr(0)); }
          this.expectOp(")");
          return { k: "tuple", items: items };
        }
        this.expectOp(")");
        return e;
      }
      if (t.v === "{") {
        var rows = [];
        if (!this.isOp("}")) {
          rows.push(this.expr(0));
          while (this.isOp(",")) { this.next(); rows.push(this.expr(0)); }
        }
        this.expectOp("}");
        return { k: "ctor", rows: rows };
      }
    }
    if (t.t === "q") {
      if (this.peek().t === "br") { var b = this.next(); return { k: "col", t: t.v, c: b.v }; }
      return { k: "id", v: t.v, quoted: true };
    }
    if (t.t === "id") {
      var up = t.v.toUpperCase();
      if (up === "VAR") { this.p--; return this.varBlock(); }
      if (up === "NOT" && !this.isOp("(")) return { k: "not", e: this.expr(3) };
      if (this.isOp("(")) {
        this.next();
        var args = [];
        if (!this.isOp(")")) {
          while (true) {
            if (this.isOp(",") || this.isOp(")")) args.push(null); else args.push(this.expr(0));
            if (this.isOp(",")) { this.next(); continue; }
            break;
          }
        }
        this.expectOp(")");
        return { k: "call", f: up, a: args, line: t.line };
      }
      if (this.peek().t === "br" && !this.peek().ls) { var b2 = this.next(); return { k: "col", t: t.v, c: b2.v }; }
      return { k: "id", v: t.v };
    }
    this.fail(t, "Expected an expression");
  };
  Parser.prototype.varBlock = function () {
    var defs = [];
    while (this.isKw("VAR")) {
      this.next();
      var nt = this.next();
      if (nt.t !== "id" && nt.t !== "q") this.fail(nt, "Expected a variable name after VAR");
      this.expectOp("=");
      defs.push({ n: nt.v, e: this.expr(0) });
    }
    if (!this.isKw("RETURN")) this.fail(this.peek(), "Expected RETURN after the VAR definitions");
    this.next();
    return { k: "var", defs: defs, ret: this.expr(0) };
  };
  Parser.prototype.program = function () {
    var items = [];
    while (this.peek().t !== "eof") {
      var t = this.peek();
      if (!t.ls) this.fail(t, "Each definition must start on a new line. Expected a new definition");
      if (this.isKw("DEFINE") || this.isKw("EVALUATE")) items.push(this.query());
      else items.push(this.definition());
    }
    return items;
  };
  Parser.prototype.definition = function () {
    var first = this.peek(), start = this.p;
    if ((first.t === "id" || first.t === "q") && this.peek(1).t === "br" && (this.isOp("=", 2) || this.isOp(":=", 2))) {
      var br = this.peek(1);
      this.p += 3;
      var ce = this.expr(0);
      return { k: "column", table: first.v, name: br.v, e: ce, line: first.line, src: this.src.slice(first.s, this.peek(-1).e) };
    }
    var j = this.p;
    while (true) {
      var t = this.toks[j];
      if (t.t === "eof" || (j > start && t.ls) || t.t === "br" || t.t === "str") {
        this.fail(first, "Expected a definition such as 'Total Sales = SUM(Sales[Amount])', a column such as 'Sales[Profit] = Sales[Amount] - Sales[Cost]', or a query starting with EVALUATE,");
      }
      if (t.t === "op" && (t.v === "=" || t.v === ":=")) break;
      j++;
    }
    if (j === start) this.fail(first, "Missing a name before '='");
    var name = this.src.slice(first.s, this.toks[j - 1].e).replace(/\s+/g, " ").trim();
    this.p = j + 1;
    var e = this.expr(0);
    return { k: "def", name: name, e: e, line: first.line, src: this.src.slice(first.s, this.peek(-1).e) };
  };
  Parser.prototype.query = function () {
    var q = { k: "query", measures: [], vars: [], evals: [], line: this.peek().line };
    if (this.isKw("DEFINE")) {
      this.next();
      while (true) {
        if (this.isKw("MEASURE")) {
          this.next();
          var tt = this.next(), bt = this.next();
          if ((tt.t !== "id" && tt.t !== "q") || bt.t !== "br") this.fail(tt, "Expected MEASURE Table[Measure Name] = ...");
          this.expectOp("=");
          q.measures.push({ table: tt.v, name: bt.v, e: this.expr(0) });
        } else if (this.isKw("VAR")) {
          this.next();
          var vt = this.next();
          if (vt.t !== "id") this.fail(vt, "Expected a variable name after VAR");
          this.expectOp("=");
          q.vars.push({ n: vt.v, e: this.expr(0) });
        } else break;
      }
      if (!this.isKw("EVALUATE")) this.fail(this.peek(), "Expected EVALUATE after DEFINE");
    }
    while (this.isKw("EVALUATE")) {
      var et = this.next();
      var ev = { e: this.expr(0), order: [], line: et.line };
      if (this.isKw("ORDER") && this.isKw("BY", 1)) {
        this.next(); this.next();
        while (true) {
          var oe = this.expr(0), desc = false;
          if (this.isKw("DESC")) { this.next(); desc = true; } else if (this.isKw("ASC")) this.next();
          ev.order.push({ e: oe, desc: desc });
          if (this.isOp(",")) { this.next(); continue; }
          break;
        }
      }
      q.evals.push(ev);
    }
    return q;
  };

  var TABLE_FUNCS = { FILTER: 1, ALL: 1, ALLNOBLANKROW: 1, ALLSELECTED: 1, ALLEXCEPT: 1, VALUES: 1, DISTINCT: 1, CALCULATETABLE: 1, SUMMARIZE: 1, SUMMARIZECOLUMNS: 1, ADDCOLUMNS: 1, SELECTCOLUMNS: 1, TOPN: 1, RELATEDTABLE: 1, DATESYTD: 1, DATESMTD: 1, DATESQTD: 1, SAMEPERIODLASTYEAR: 1, DATEADD: 1, PREVIOUSMONTH: 1, PREVIOUSQUARTER: 1, PREVIOUSYEAR: 1, DATESBETWEEN: 1, DATESINPERIOD: 1, ROW: 1, CROSSJOIN: 1, UNION: 1, GENERATESERIES: 1, CALENDAR: 1 };
  var SCAN_FUNCS = { SUM: 1, AVERAGE: 1, MIN: 1, MAX: 1, COUNT: 1, COUNTA: 1, COUNTROWS: 1, COUNTBLANK: 1, DISTINCTCOUNT: 1, DISTINCTCOUNTNOBLANK: 1, SUMX: 1, AVERAGEX: 1, MINX: 1, MAXX: 1, COUNTX: 1, COUNTAX: 1, PRODUCTX: 1, CONCATENATEX: 1, RANKX: 1, CALCULATE: 1, SELECTEDVALUE: 1, HASONEVALUE: 1, ISFILTERED: 1, ISCROSSFILTERED: 1, ISINSCOPE: 1, LOOKUPVALUE: 1, TOTALYTD: 1, TOTALMTD: 1, TOTALQTD: 1, RELATED: 1, EARLIER: 1 };

  function isTableNode(node, names, vars) {
    if (!node) return false;
    if (node.k === "call") return !!TABLE_FUNCS[node.f];
    if (node.k === "ctor") return true;
    if (node.k === "id") { var l = lower(node.v); if (vars && hasOwn(vars, l)) return vars[l]; return !!names[l]; }
    if (node.k === "var") {
      var v2 = {}; var k;
      if (vars) for (k in vars) v2[k] = vars[k];
      node.defs.forEach(function (d) { v2[lower(d.n)] = isTableNode(d.e, names, v2); });
      return isTableNode(node.ret, names, v2);
    }
    return false;
  }

  // ---------------------------------------------------------------- model
  var tables = {}, tableOrder = [], rels = [], measures = {}, measureOrder = [], dateKeys = {}, pathCache = {};
  var learnerCols = {}, learnerTables = {};
  var depth = 0;

  function addColDef(T, name, type) {
    var k = lower(name);
    if (hasOwn(T.idx, k)) throw DaxError("The column '" + name + "' already exists in table '" + T.name + "'.");
    T.idx[k] = T.cols.length;
    T.cols.push({ name: name, key: k, type: type || "text" });
  }
  function addTable(name, cols) {
    var key = lower(name);
    if (tables[key]) throw DaxError("A table named '" + name + "' already exists.");
    var T = { name: name, key: key, cols: [], idx: {}, rows: [], lookups: {} };
    cols.forEach(function (c) { addColDef(T, c.name, c.type); });
    tables[key] = T; tableOrder.push(key); pathCache = {};
    return T;
  }
  function findTable(name) { var T = tables[lower(name)]; if (!T) throw DaxError("Cannot find table '" + name + "'."); return T; }
  function mkRef(T, ci) { var c = T.cols[ci]; return { t: T.key, ci: ci, id: T.key + "[" + c.key + "]", tn: T.name, cn: c.name, type: c.type }; }
  function ref(tName, cName) {
    var T = findTable(tName); var ci = T.idx[lower(cName)];
    if (ci === undefined) throw DaxError("Column '" + cName + "' in table '" + T.name + "' cannot be found or may not be used in this expression.");
    return mkRef(T, ci);
  }
  function rowRef(T) { return { t: T.key, ci: -1, id: T.key + "[#row]", tn: T.name, cn: "#row", isRow: true }; }
  function allRefs(T) { var out = [rowRef(T)]; for (var i = 0; i < T.cols.length; i++) out.push(mkRef(T, i)); return out; }
  function expandedKeys(tk) {
    var out = [tk], q = [tk];
    while (q.length) { var cur = q.shift(); rels.forEach(function (r) { if (r.from === cur && out.indexOf(r.to) < 0) { out.push(r.to); q.push(r.to); } }); }
    return out;
  }
  function expandedRefs(tk) { var out = []; expandedKeys(tk).forEach(function (k) { out = out.concat(allRefs(tables[k])); }); return out; }
  function pathTo(from, to) {
    if (from === to) return [];
    var ck = from + ">" + to;
    if (hasOwn(pathCache, ck)) return pathCache[ck];
    var q = [{ t: from, p: [] }], seen = {}, res = null;
    seen[from] = 1;
    while (q.length && !res) {
      var cur = q.shift();
      for (var i = 0; i < rels.length; i++) {
        var r = rels[i];
        if (r.from === cur.t && !seen[r.to]) {
          var np = cur.p.concat([r]);
          if (r.to === to) { res = np; break; }
          seen[r.to] = 1; q.push({ t: r.to, p: np });
        }
      }
    }
    pathCache[ck] = res;
    return res;
  }
  function lookupRow(rel, v) {
    if (v === null || v === undefined) return -1;
    var T = tables[rel.to]; var map = T.lookups[rel.toCol];
    if (!map) { map = {}; T.rows.forEach(function (row, i) { map[keyOf(row[rel.toCol])] = i; }); T.lookups[rel.toCol] = map; }
    var r = map[keyOf(v)];
    return r === undefined ? -1 : r;
  }
  function colValue(tk, r, rf) {
    if (rf.t !== tk) {
      var path = pathTo(tk, rf.t);
      if (!path) return undefined;
      for (var i = 0; i < path.length; i++) {
        var rel = path[i];
        r = lookupRow(rel, tables[rel.from].rows[r][rel.fromCol]);
        if (r < 0) return null;
      }
    }
    return rf.isRow ? r : tables[rf.t].rows[r][rf.ci];
  }
  function parseColSpec(s) {
    var m = /^\s*'?([^'\[]+?)'?\s*\[([^\]]+)\]\s*$/.exec(String(s));
    if (!m) throw DaxError("Expected a column like Table[Column] but got '" + s + "'.");
    return ref(m[1], m[2]);
  }
  function addRel(manySpec, oneSpec) {
    var a = parseColSpec(manySpec), b = parseColSpec(oneSpec);
    var T = tables[b.t], seen = {};
    T.rows.forEach(function (row) {
      var k = keyOf(row[b.ci]);
      if (seen[k]) throw DaxError("Relationship " + manySpec + " -> " + oneSpec + ": the one side " + oneSpec + " has duplicate values, so it cannot be the 'one' side.");
      seen[k] = 1;
    });
    rels.push({ from: a.t, fromCol: a.ci, to: b.t, toCol: b.ci, label: a.tn + "[" + a.cn + "] -> " + b.tn + "[" + b.cn + "]" });
    if (b.type === "date") dateKeys[b.id] = true;
    pathCache = {};
  }
  function addDateTable(name, from, to) {
    var a = parseDate(from), b = parseDate(to);
    if (!a || !b) throw DaxError("DATETABLE needs two dates like 2023-01-01 2024-12-31.");
    var T = addTable(name, [{ name: "Date", type: "date" }, { name: "Year", type: "int" }, { name: "Quarter", type: "text" }, { name: "Month Number", type: "int" }, { name: "Month Name", type: "text" }, { name: "Year Month", type: "text" }]);
    for (var n = a.n; n <= b.n; n++) {
      var d = new DDate(n), p = parts(d);
      T.rows.push([d, p.y, "Q" + Math.ceil(p.m / 3), p.m, MONTHS[p.m - 1], p.y + "-" + pad2(p.m)]);
    }
    dateKeys[T.key + "[date]"] = true;
  }
  function parseCell(c, type, where) {
    if (c === "") return null;
    if (type === "int" || type === "number" || type === "decimal" || type === "currency" || type === "integer") {
      var x = +c; if (!isFinite(x)) throw DaxError(where + ": '" + c + "' is not a number."); return x;
    }
    if (type === "date") { var d = parseDate(c); if (!d) throw DaxError(where + ": '" + c + "' is not a date (use YYYY-MM-DD)."); return d; }
    if (type === "bool" || type === "boolean") return /^true$/i.test(c);
    return c;
  }
  function parseSetup(text) {
    var lines = String(text || "").replace(/\r/g, "").split("\n"), cur = null;
    for (var ln = 0; ln < lines.length; ln++) {
      var line = lines[ln].trim(), m;
      var where = "setup line " + (ln + 1);
      if (!line) { cur = null; continue; }
      if (line.charAt(0) === "#" || line.slice(0, 2) === "//") continue;
      if ((m = /^TABLE\s+(.+)$/i.exec(line))) { cur = { name: m[1].trim().replace(/^'|'$/g, ""), T: null, header: null }; continue; }
      if ((m = /^DATETABLE\s+(.+?)\s+(\S+)\s+(\S+)$/i.exec(line))) { addDateTable(m[1].trim().replace(/^'|'$/g, ""), m[2], m[3]); cur = null; continue; }
      if ((m = /^RELATIONSHIP\s+(.+?)\s*->\s*(.+)$/i.exec(line))) { addRel(m[1], m[2]); cur = null; continue; }
      if (!cur) throw DaxError(where + ": expected TABLE, DATETABLE or RELATIONSHIP.");
      var cells = line.split("|").map(function (c) { return c.trim(); });
      if (!cur.header) {
        cur.header = cells.map(function (c) { var i = c.lastIndexOf(":"); return i > 0 ? { name: c.slice(0, i).trim(), type: c.slice(i + 1).trim().toLowerCase() } : { name: c, type: "text" }; });
        cur.T = addTable(cur.name, cur.header);
        continue;
      }
      if (cells.length !== cur.header.length) throw DaxError(where + ": expected " + cur.header.length + " cells but found " + cells.length + ".");
      cur.T.rows.push(cells.map(function (c, i) { return parseCell(c, cur.header[i].type, where); }));
    }
  }

  // ---------------------------------------------------------------- filter context
  function makeFilter(refs, tuples) {
    var set = {}, uniq = [];
    tuples.forEach(function (t) { var k = tupKey(t); if (!set[k]) { set[k] = true; uniq.push(t); } });
    return { refs: refs, set: set, tuples: uniq, proj: {} };
  }
  function projectFilter(f, idxs) {
    var k = idxs.join(",");
    if (!f.proj[k]) f.proj[k] = makeFilter(idxs.map(function (i) { return f.refs[i]; }), f.tuples.map(function (t) { return idxs.map(function (i) { return t[i]; }); }));
    return f.proj[k];
  }
  function mkFC(filters) { return { filters: filters, vis: {} }; }
  var EMPTY = mkFC([]);
  function removeIds(fc, ids) {
    var changed = false, out = [];
    fc.filters.forEach(function (f) {
      var keep = [];
      f.refs.forEach(function (r, i) { if (!ids[r.id]) keep.push(i); });
      if (keep.length === f.refs.length) out.push(f);
      else { changed = true; if (keep.length) out.push(projectFilter(f, keep)); }
    });
    return changed ? mkFC(out) : fc;
  }
  function idsOf(refs) { var ids = {}; refs.forEach(function (r) { ids[r.id] = true; }); return ids; }
  function addFilter(fc, f, keep) {
    if (!f) return fc;
    if (!keep) {
      var ids = idsOf(f.refs);
      f.refs.forEach(function (r) { if (dateKeys[r.id]) allRefs(tables[r.t]).forEach(function (x) { ids[x.id] = true; }); });
      fc = removeIds(fc, ids);
    }
    return mkFC(fc.filters.concat([f]));
  }
  function visibleRows(tk, fc) {
    if (hasOwn(fc.vis, tk)) return fc.vis[tk];
    var T = tables[tk], checks = [];
    fc.filters.forEach(function (f) {
      var idxs = [];
      f.refs.forEach(function (rf, i) { if (rf.t === tk || pathTo(tk, rf.t)) idxs.push(i); });
      if (!idxs.length) return;
      checks.push(idxs.length === f.refs.length ? f : projectFilter(f, idxs));
    });
    var out = [];
    for (var r = 0; r < T.rows.length; r++) {
      var ok = true;
      for (var c = 0; c < checks.length && ok; c++) {
        var g = checks[c], key = "";
        for (var j = 0; j < g.refs.length; j++) key += (j ? SEP : "") + keyOf(colValue(tk, r, g.refs[j]));
        if (!g.set[key]) ok = false;
      }
      if (ok) out.push(r);
    }
    fc.vis[tk] = out;
    return out;
  }
  function baseCtx(fc, sel, qm, qv) { return { fc: fc, rows: [], vars: qv || {}, sel: sel || fc, qm: qm || {}, qv: qv || {}, scope: {} }; }
  function withFc(ctx, fc) { return { fc: fc, rows: [], vars: ctx.vars, sel: ctx.sel, qm: ctx.qm, qv: ctx.qv, scope: ctx.scope }; }
  function pushRow(ctx, tv, i) { return { fc: ctx.fc, rows: ctx.rows.concat([{ tv: tv, i: i }]), vars: ctx.vars, sel: ctx.sel, qm: ctx.qm, qv: ctx.qv, scope: ctx.scope }; }

  // ---------------------------------------------------------------- table values
  function tvMake(cols, rows) { return { __table: true, cols: cols, rows: rows, base: null, ids: null }; }
  function tvBase(tk, ids) {
    var T = tables[tk];
    var cols = T.cols.map(function (c, i) { return { name: c.name, ref: mkRef(T, i) }; });
    return { __table: true, cols: cols, rows: ids.map(function (i) { return T.rows[i]; }), base: tk, ids: ids };
  }
  function tvSubset(tv, idxs) {
    return { __table: true, cols: tv.cols, rows: idxs.map(function (i) { return tv.rows[i]; }), base: tv.base, ids: tv.base ? idxs.map(function (i) { return tv.ids[i]; }) : null };
  }
  function allIds(T) { var a = []; for (var i = 0; i < T.rows.length; i++) a.push(i); return a; }
  function header(c) { return c.ref && lower(c.name) === lower(c.ref.cn) ? c.ref.tn + "[" + c.ref.cn + "]" : "[" + c.name + "]"; }
  function tableToFilter(tv) {
    if (tv.base) {
      var refs = expandedRefs(tv.base);
      return makeFilter(refs, tv.ids.map(function (id) { return refs.map(function (r) { return colValue(tv.base, id, r); }); }));
    }
    var idxs = [], refs2 = [];
    tv.cols.forEach(function (c, i) { if (c.ref) { idxs.push(i); refs2.push(c.ref); } });
    if (!refs2.length) throw DaxError("This table cannot be used as a filter because none of its columns come from the model.");
    return makeFilter(refs2, tv.rows.map(function (row) { return idxs.map(function (i) { return row[i]; }); }));
  }
  function rowFilter(rc) {
    var tv = rc.tv, i = rc.i, refs = [], vals = [];
    if (tv.base) { refs.push(rowRef(tables[tv.base])); vals.push(tv.ids[i]); }
    tv.cols.forEach(function (c, j) { if (c.ref && (!tv.base || c.ref.t === tv.base)) { refs.push(c.ref); vals.push(tv.rows[i][j]); } });
    return refs.length ? makeFilter(refs, [vals]) : null;
  }
  function transition(ctx) {
    var fc = ctx.fc;
    for (var k = 0; k < ctx.rows.length; k++) fc = addFilter(fc, rowFilter(ctx.rows[k]), false);
    return fc;
  }

  // ---------------------------------------------------------------- evaluation
  function evScalar(node, ctx) {
    var v = ev(node, ctx);
    if (isTable(v)) {
      if (v.rows.length === 0) return null;
      if (v.rows.length === 1 && v.cols.length === 1) return v.rows[0][0];
      throw DaxError(v.rows.length > 1 ? "A table of multiple values was supplied where a single value was expected." : "The expression refers to multiple columns. Multiple columns cannot be converted to a scalar value.");
    }
    return v === undefined ? null : v;
  }
  function evalTable(node, ctx, fname) {
    if (!node) throw DaxError((fname ? fname + ": " : "") + "a table expression was expected.");
    var v = ev(node, ctx);
    if (!isTable(v)) throw DaxError((fname ? "The function " + fname + " expects a table" : "A table expression was expected") + ", but the expression returned a single value.");
    return v;
  }
  function lookupCol(ctx, rf) {
    for (var k = ctx.rows.length - 1; k >= 0; k--) {
      var tv = ctx.rows[k].tv;
      for (var j = 0; j < tv.cols.length; j++) { var c = tv.cols[j]; if (c.ref && c.ref.id === rf.id) return tv.rows[ctx.rows[k].i][j]; }
    }
    throw DaxError("A single value for column '" + rf.cn + "' in table '" + rf.tn + "' cannot be determined. This can happen when a measure formula refers to a column that contains many values without specifying an aggregation such as SUM, MIN, MAX or COUNT to get a single result.");
  }
  function nameLookup(ctx, name, withLineage) {
    var l = lower(name);
    for (var k = ctx.rows.length - 1; k >= 0; k--) {
      var tv = ctx.rows[k].tv;
      for (var j = 0; j < tv.cols.length; j++) {
        var c = tv.cols[j];
        if ((withLineage ? !!c.ref : !c.ref) && lower(c.ref && withLineage ? c.ref.cn : c.name) === l) return { v: tv.rows[ctx.rows[k].i][j] };
      }
    }
    return null;
  }
  function findMeasure(ctx, name) { var l = lower(name); return (ctx.qm && hasOwn(ctx.qm, l) && ctx.qm[l]) || (hasOwn(measures, l) && measures[l]) || null; }
  function bracketRef(ctx, name) {
    var hit = nameLookup(ctx, name, false);
    if (hit) return hit.v;
    var m = findMeasure(ctx, name);
    if (m) return evalMeasure(m, ctx);
    hit = nameLookup(ctx, name, true);
    if (hit) return hit.v;
    throw DaxError("The measure or column '" + name + "' cannot be found. Check the spelling, or define it first.");
  }
  function evalMeasure(m, ctx) {
    if (depth > 60) throw DaxError("A circular dependency was detected: measure '" + m.name + "' refers to itself.");
    var fc = transition(ctx);
    depth++;
    try { return evScalar(m.e, { fc: fc, rows: [], vars: ctx.qv || {}, sel: ctx.sel, qm: ctx.qm, qv: ctx.qv, scope: ctx.scope }); }
    finally { depth--; }
  }
  function arith(op, a, b) {
    if (op === "+" || op === "-") {
      if ((a === null) && (b === null)) return null;
      if (isDate(a) && !isDate(b)) return new DDate(a.n + (op === "+" ? 1 : -1) * toNum(b));
      if (op === "+" && isDate(b) && !isDate(a)) return new DDate(b.n + toNum(a));
      var x = toNum(a), y = toNum(b);
      return op === "+" ? x + y : x - y;
    }
    if (op === "*") { if (a === null || b === null) return null; return toNum(a) * toNum(b); }
    if (op === "/") { if (a === null) return null; return toNum(a) / toNum(b); }
    if (op === "^") { if (a === null) return null; return Math.pow(toNum(a), toNum(b)); }
    throw DaxError("Unknown operator " + op);
  }
  function ev(node, ctx) {
    if (!node) throw DaxError("An expression is missing.");
    switch (node.k) {
      case "num": return node.v;
      case "str": return node.v;
      case "col": {
        if (node.t === null) return bracketRef(ctx, node.c);
        var tl = lower(node.t);
        if (!tables[tl] && ctx.vars && hasOwn(ctx.vars, tl)) {
          var hit = nameLookup(ctx, node.c, false) || nameLookup(ctx, node.c, true);
          if (hit) return hit.v;
          throw DaxError("Column '" + node.c + "' of variable '" + node.t + "' cannot be determined in the current context.");
        }
        return lookupCol(ctx, ref(node.t, node.c));
      }
      case "id": {
        var l = lower(node.v);
        if (ctx.vars && hasOwn(ctx.vars, l)) return ctx.vars[l];
        if (!node.quoted && (l === "true" || l === "false")) return l === "true";
        if (tables[l]) return tvBase(l, visibleRows(l, ctx.fc));
        throw DaxError("Failed to resolve name '" + node.v + "'. It is not a valid table, variable, or function name.");
      }
      case "call": {
        var fn = hasOwn(FN, node.f) ? FN[node.f] : null;
        if (!fn) throw DaxError("The function " + node.f + " is not supported in this lesson's engine (check the spelling).");
        return fn(node.a, ctx, node);
      }
      case "neg": { var nv = evScalar(node.e, ctx); return nv === null ? null : -toNum(nv); }
      case "not": return !toBool(evScalar(node.e, ctx));
      case "ctor": {
        var rows = node.rows.map(function (r) { return r.k === "tuple" ? r.items.map(function (x) { return evScalar(x, ctx); }) : [evScalar(r, ctx)]; });
        var n = rows.length ? rows[0].length : 1, cols = [];
        for (var i = 0; i < n; i++) cols.push({ name: n === 1 ? "Value" : "Value" + (i + 1), ref: null });
        return tvMake(cols, rows);
      }
      case "tuple": throw DaxError("A list of values in parentheses can only be used inside a table constructor { }.");
      case "var": {
        var vars = {}, k2;
        for (k2 in ctx.vars) vars[k2] = ctx.vars[k2];
        var c2 = { fc: ctx.fc, rows: ctx.rows, vars: vars, sel: ctx.sel, qm: ctx.qm, qv: ctx.qv, scope: ctx.scope };
        node.defs.forEach(function (d) { vars[lower(d.n)] = ev(d.e, c2); });
        return ev(node.ret, c2);
      }
      case "bin": {
        var op = node.op;
        if (op === "&&") return toBool(evScalar(node.l, ctx)) && toBool(evScalar(node.r, ctx));
        if (op === "||") return toBool(evScalar(node.l, ctx)) || toBool(evScalar(node.r, ctx));
        if (op === "IN") {
          var lv0 = evScalar(node.l, ctx), tv0 = evalTable(node.r, ctx);
          return tv0.rows.some(function (r) { return cmp(r[0], lv0) === 0; });
        }
        var lv = evScalar(node.l, ctx), rv = evScalar(node.r, ctx);
        switch (op) {
          case "=": return cmp(lv, rv) === 0;
          case "==": if (lv === null || rv === null) return lv === null && rv === null; return cmp(lv, rv) === 0;
          case "<>": return cmp(lv, rv) !== 0;
          case "<": return cmp(lv, rv) < 0;
          case ">": return cmp(lv, rv) > 0;
          case "<=": return cmp(lv, rv) <= 0;
          case ">=": return cmp(lv, rv) >= 0;
          case "&": return toStr(lv) + toStr(rv);
          default: return arith(op, lv, rv);
        }
      }
    }
    throw DaxError("Unsupported expression.");
  }

  // ---------------------------------------------------------------- CALCULATE machinery
  function colArg(node, fname) {
    if (!node || node.k !== "col" || node.t === null) throw DaxError("The function " + fname + " expects a fully qualified column reference such as Sales[Amount].");
    return ref(node.t, node.c);
  }
  function colVals(node, ctx, fname) {
    var rf = colArg(node, fname), T = tables[rf.t];
    return visibleRows(rf.t, ctx.fc).map(function (r) { return T.rows[r][rf.ci]; });
  }
  function tableArgKey(node) {
    if (node && node.k === "id" && tables[lower(node.v)]) return lower(node.v);
    return null;
  }
  function removalIds(args, ctx, fname) {
    var ids = {};
    args.forEach(function (n) {
      if (!n) return;
      if (n.k === "col" && n.t !== null) { ids[ref(n.t, n.c).id] = true; return; }
      var tk = tableArgKey(n);
      if (tk) { expandedRefs(tk).forEach(function (r) { ids[r.id] = true; }); return; }
      throw DaxError("The function " + fname + " expects table or column references, such as " + fname + "(Product) or " + fname + "(Product[Category]).");
    });
    return ids;
  }
  function collectCols(node, out, ctx) {
    if (!node) return;
    if (node.k === "col" && node.t !== null) {
      if (!tables[lower(node.t)]) return;
      var r = ref(node.t, node.c);
      if (!out.some(function (x) { return x.id === r.id; })) out.push(r);
      return;
    }
    if (node.k === "call") { if (SCAN_FUNCS[node.f] || TABLE_FUNCS[node.f]) return; node.a.forEach(function (a) { collectCols(a, out, ctx); }); return; }
    if (node.k === "bin") { collectCols(node.l, out, ctx); collectCols(node.r, out, ctx); return; }
    if (node.k === "neg" || node.k === "not") { collectCols(node.e, out, ctx); return; }
    if (node.k === "var") { node.defs.forEach(function (d) { collectCols(d.e, out, ctx); }); collectCols(node.ret, out, ctx); }
  }
  function distinctTuples(tk, refs, rowsIdx) {
    var seen = {}, out = [], T = tables[tk];
    rowsIdx.forEach(function (r) {
      var tup = refs.map(function (rf) { return rf.t === tk ? T.rows[r][rf.ci] : colValue(tk, r, rf); });
      var k = tupKey(tup);
      if (!seen[k]) { seen[k] = 1; out.push(tup); }
    });
    return out;
  }
  function boolFilter(node, ctx) {
    var cols = [];
    collectCols(node, cols, ctx);
    if (!cols.length) throw DaxError("A condition used as a filter must reference a column, for example Product[Color] = \"Red\".");
    var tk = cols[0].t;
    if (cols.some(function (c) { return c.t !== tk; })) throw DaxError("A True/False filter expression can only reference columns from a single table. Use FILTER() for conditions that span several tables.");
    var tuples = distinctTuples(tk, cols, allIds(tables[tk]));
    var tv = tvMake(cols.map(function (c) { return { name: c.cn, ref: c }; }), tuples);
    var keep = [];
    tuples.forEach(function (t, i) { if (toBool(evScalar(node, pushRow(ctx, tv, i)))) keep.push(t); });
    return { kind: "filter", filter: makeFilter(cols, keep) };
  }
  function filterMod(node, ctx) {
    if (node.k === "call") {
      var f = node.f;
      if (f === "KEEPFILTERS") {
        if (!node.a[0]) throw DaxError("KEEPFILTERS needs a filter argument.");
        var inner = filterMod(node.a[0], ctx);
        if (inner.kind === "filter") inner.keep = true;
        return inner;
      }
      if (f === "ALL" || f === "REMOVEFILTERS" || f === "ALLNOBLANKROW") {
        if (!node.a.length || !node.a[0]) return { kind: "clear" };
        return { kind: "remove", ids: removalIds(node.a, ctx, f) };
      }
      if (f === "ALLEXCEPT") return { kind: "remove", ids: allExceptIds(node.a) };
      if (f === "ALLSELECTED") return { kind: "allsel", ids: node.a.length && node.a[0] ? removalIds(node.a, ctx, f) : null };
      if (TABLE_FUNCS[f]) return { kind: "filter", filter: tableToFilter(evalTable(node, ctx)) };
      return boolFilter(node, ctx);
    }
    if (node.k === "id") {
      var v = ev(node, ctx);
      if (isTable(v)) return { kind: "filter", filter: tableToFilter(v) };
      throw DaxError("A CALCULATE filter must be a table or a condition such as Product[Color] = \"Red\", but '" + node.v + "' is a single value.");
    }
    if (node.k === "ctor") return { kind: "filter", filter: tableToFilter(ev(node, ctx)) };
    if (node.k === "col") throw DaxError("A column on its own is not a filter. Write a condition such as " + (node.t ? node.t + "[" + node.c + "]" : "[" + node.c + "]") + " = \"value\".");
    if (node.k === "var") {
      var vv = ev(node, ctx);
      if (isTable(vv)) return { kind: "filter", filter: tableToFilter(vv) };
    }
    return boolFilter(node, ctx);
  }
  function allExceptIds(a) {
    var tk = tableArgKey(a[0]);
    if (!tk) throw DaxError("ALLEXCEPT expects a table as its first argument, e.g. ALLEXCEPT(Product, Product[Category]).");
    var keep = {};
    a.slice(1).forEach(function (n) { keep[colArg(n, "ALLEXCEPT").id] = true; });
    var ids = {};
    expandedRefs(tk).forEach(function (r) { if (!keep[r.id]) ids[r.id] = true; });
    return ids;
  }
  function applyAllSel(fc, mod, ctx) {
    var sel = ctx.sel || EMPTY;
    if (!mod.ids) return sel;
    fc = removeIds(fc, mod.ids);
    sel.filters.forEach(function (f) {
      var idxs = [];
      f.refs.forEach(function (r, i) { if (mod.ids[r.id]) idxs.push(i); });
      if (idxs.length) fc = addFilter(fc, projectFilter(f, idxs), true);
    });
    return fc;
  }
  function calcCtx(ctx, nodes, extra) {
    var mods = [];
    nodes.forEach(function (n) { if (n) mods.push(filterMod(n, ctx)); });
    if (extra) mods = mods.concat(extra);
    var fc = transition(ctx);
    mods.forEach(function (m) {
      if (m.kind === "clear") fc = EMPTY;
      else if (m.kind === "remove") fc = removeIds(fc, m.ids);
      else if (m.kind === "allsel") fc = applyAllSel(fc, m, ctx);
    });
    mods.forEach(function (m) { if (m.kind === "filter") fc = addFilter(fc, m.filter, m.keep); });
    return withFc(ctx, fc);
  }
  function distinctVisible(rf, ctx) {
    var T = tables[rf.t], seen = {}, out = [];
    visibleRows(rf.t, ctx.fc).forEach(function (r) { var v = T.rows[r][rf.ci]; var k = keyOf(v); if (!seen[k]) { seen[k] = 1; out.push(v); } });
    return out;
  }
  function argsTable(a, ctx, fc, fname) {
    var tk = a.length === 1 ? tableArgKey(a[0]) : null;
    if (tk) return tvBase(tk, visibleRows(tk, fc));
    var refs = a.filter(function (n) { return n; }).map(function (n) { return colArg(n, fname); });
    if (!refs.length) throw DaxError("The function " + fname + " needs a table or column argument.");
    var t0 = refs[0].t;
    if (refs.some(function (r) { return r.t !== t0; })) throw DaxError("All column arguments of " + fname + " must come from the same table.");
    return tvMake(refs.map(function (r) { return { name: r.cn, ref: r }; }), distinctTuples(t0, refs, visibleRows(t0, fc)));
  }
  function orderAsc(node, ctx, defAsc) {
    if (!node) return defAsc;
    if (node.k === "id") { var u = node.v.toUpperCase(); if (u === "ASC") return true; if (u === "DESC") return false; }
    return toBool(evScalar(node, ctx));
  }
  function dateRefArg(node, fname) { return colArg(node, fname); }
  function visibleDates(rf, ctx) {
    var nums = [];
    distinctVisible(rf, ctx).forEach(function (v) { if (v !== null) nums.push(toDate(v).n); });
    return nums.sort(function (a, b) { return a - b; });
  }
  function allDateSet(rf) {
    var T = tables[rf.t], set = {}, list = [];
    T.rows.forEach(function (row) { var v = row[rf.ci]; if (v !== null) { var n = toDate(v).n; if (!set[n]) { set[n] = 1; list.push(n); } } });
    list.sort(function (a, b) { return a - b; });
    return { set: set, list: list };
  }
  function datesTable(rf, nums) {
    var seen = {}, rows = [];
    nums.slice().sort(function (a, b) { return a - b; }).forEach(function (n) { if (!seen[n]) { seen[n] = 1; rows.push([new DDate(n)]); } });
    return tvMake([{ name: rf.cn, ref: rf }], rows);
  }
  function periodToDate(a, ctx, fname, kind) {
    var rf = dateRefArg(a[0], fname), vis = visibleDates(rf, ctx);
    if (!vis.length) return datesTable(rf, []);
    var last = vis[vis.length - 1], p = parts(new DDate(last)), start;
    if (kind === "Y") start = mkDate(p.y, 1, 1).n;
    else if (kind === "Q") start = mkDate(p.y, Math.floor((p.m - 1) / 3) * 3 + 1, 1).n;
    else start = mkDate(p.y, p.m, 1).n;
    return datesTable(rf, allDateSet(rf).list.filter(function (n) { return n >= start && n <= last; }));
  }
  function intervalArg(node) {
    var u = node && node.k === "id" ? node.v.toUpperCase() : node && node.k === "str" ? node.v.toUpperCase() : "";
    if (["DAY", "MONTH", "QUARTER", "YEAR", "WEEK", "HOUR", "MINUTE", "SECOND"].indexOf(u) < 0) throw DaxError("Expected an interval: DAY, MONTH, QUARTER or YEAR.");
    return u;
  }
  function shiftDates(vis, n, interval, all) {
    var out = [];
    if (interval === "DAY") vis.forEach(function (d) { out.push(d + n); });
    else {
      var months = interval === "YEAR" ? n * 12 : interval === "QUARTER" ? n * 3 : n;
      var groups = {}, order = [];
      vis.forEach(function (d) { var p = parts(new DDate(d)); var k = p.y + "-" + p.m; if (!groups[k]) { groups[k] = { y: p.y, m: p.m, days: [] }; order.push(k); } groups[k].days.push(d); });
      order.forEach(function (k) {
        var g = groups[k];
        if (g.days.length === dim(g.y, g.m)) {
          var first = addMonths(mkDate(g.y, g.m, 1).n, months), fp = parts(new DDate(first));
          for (var i = 0; i < dim(fp.y, fp.m); i++) out.push(first + i);
        } else g.days.forEach(function (d) { out.push(addMonths(d, months)); });
      });
    }
    return out.filter(function (d) { return all.set[d]; });
  }
  function monthsOf(interval, n) { return interval === "YEAR" ? n * 12 : interval === "QUARTER" ? n * 3 : n; }

  // ---------------------------------------------------------------- functions
  var FN = {};
  function def(name, min, max, fn) {
    FN[name] = function (a, ctx, node) {
      for (var i = 0; i < min; i++) if (!a[i]) throw DaxError("Too few arguments were passed to the " + name + " function. The minimum argument count for the function is " + min + ".");
      if (max >= 0 && a.length > max) throw DaxError("Too many arguments were passed to the " + name + " function. The maximum argument count for the function is " + max + ".");
      return fn(a, ctx, node);
    };
  }
  function S(n, ctx) { return evScalar(n, ctx); }
  function sumOf(vals) { var s = null; vals.forEach(function (v) { if (v !== null && v !== undefined) s = (s || 0) + toNum(v); }); return s; }
  function avgOf(vals) { var s = 0, c = 0; vals.forEach(function (v) { if (v !== null && v !== undefined) { s += toNum(v); c++; } }); return c ? s / c : null; }
  function extreme(vals, dir) { var best = null; vals.forEach(function (v) { if (v === null || v === undefined) return; if (best === null || cmp(v, best) * dir > 0) best = v; }); return best; }
  function iterVals(a, ctx, fname) {
    var tv = evalTable(a[0], ctx, fname);
    return tv.rows.map(function (r, i) { return S(a[1], pushRow(ctx, tv, i)); });
  }

  // aggregations
  def("SUM", 1, 1, function (a, ctx) { return sumOf(colVals(a[0], ctx, "SUM")); });
  def("AVERAGE", 1, 1, function (a, ctx) { return avgOf(colVals(a[0], ctx, "AVERAGE")); });
  def("MIN", 1, 2, function (a, ctx) {
    if (a.length === 2) { var x = S(a[0], ctx), y = S(a[1], ctx); if (x === null) return y; if (y === null) return x; return cmp(x, y) <= 0 ? x : y; }
    return extreme(colVals(a[0], ctx, "MIN"), -1);
  });
  def("MAX", 1, 2, function (a, ctx) {
    if (a.length === 2) { var x = S(a[0], ctx), y = S(a[1], ctx); if (x === null) return y; if (y === null) return x; return cmp(x, y) >= 0 ? x : y; }
    return extreme(colVals(a[0], ctx, "MAX"), 1);
  });
  def("COUNT", 1, 1, function (a, ctx) { var n = colVals(a[0], ctx, "COUNT").filter(function (v) { return v !== null; }).length; return n || null; });
  def("COUNTA", 1, 1, function (a, ctx) { var n = colVals(a[0], ctx, "COUNTA").filter(function (v) { return v !== null; }).length; return n || null; });
  def("COUNTBLANK", 1, 1, function (a, ctx) { var n = colVals(a[0], ctx, "COUNTBLANK").filter(function (v) { return v === null || v === ""; }).length; return n || null; });
  def("COUNTROWS", 1, 1, function (a, ctx) { var n = evalTable(a[0], ctx, "COUNTROWS").rows.length; return n || null; });
  def("DISTINCTCOUNT", 1, 1, function (a, ctx) { var s = {}; colVals(a[0], ctx, "DISTINCTCOUNT").forEach(function (v) { s[keyOf(v)] = 1; }); var n = Object.keys(s).length; return n || null; });
  def("DISTINCTCOUNTNOBLANK", 1, 1, function (a, ctx) { var s = {}; colVals(a[0], ctx, "DISTINCTCOUNTNOBLANK").forEach(function (v) { if (v !== null) s[keyOf(v)] = 1; }); var n = Object.keys(s).length; return n || null; });

  // iterators
  def("SUMX", 2, 2, function (a, ctx) { return sumOf(iterVals(a, ctx, "SUMX")); });
  def("AVERAGEX", 2, 2, function (a, ctx) { return avgOf(iterVals(a, ctx, "AVERAGEX")); });
  def("MINX", 2, 2, function (a, ctx) { return extreme(iterVals(a, ctx, "MINX"), -1); });
  def("MAXX", 2, 2, function (a, ctx) { return extreme(iterVals(a, ctx, "MAXX"), 1); });
  def("COUNTX", 2, 2, function (a, ctx) { var n = iterVals(a, ctx, "COUNTX").filter(function (v) { return v !== null; }).length; return n || null; });
  def("COUNTAX", 2, 2, function (a, ctx) { var n = iterVals(a, ctx, "COUNTAX").filter(function (v) { return v !== null; }).length; return n || null; });
  def("PRODUCTX", 2, 2, function (a, ctx) { var p = null; iterVals(a, ctx, "PRODUCTX").forEach(function (v) { if (v !== null) p = (p === null ? 1 : p) * toNum(v); }); return p; });
  def("CONCATENATEX", 2, 5, function (a, ctx) {
    var tv = evalTable(a[0], ctx, "CONCATENATEX");
    var items = tv.rows.map(function (r, i) { var c = pushRow(ctx, tv, i); return { v: S(a[1], c), k: a[3] ? S(a[3], c) : null }; });
    if (a[3]) { var asc = orderAsc(a[4], ctx, true); items.sort(function (x, y) { var c = sortCmp(x.k, y.k); return asc ? c : -c; }); }
    var delim = a[2] ? toStr(S(a[2], ctx)) : "";
    return items.map(function (x) { return toStr(x.v); }).join(delim);
  });
  def("RANKX", 2, 5, function (a, ctx) {
    var tv = evalTable(a[0], ctx, "RANKX");
    var vals = tv.rows.map(function (r, i) { return S(a[1], pushRow(ctx, tv, i)); });
    var v = a[2] ? S(a[2], ctx) : S(a[1], ctx);
    var asc = orderAsc(a[3], ctx, false);
    var dense = !!(a[4] && a[4].k === "id" && a[4].v.toUpperCase() === "DENSE");
    var better = vals.filter(function (x) { var c = cmp(x, v); return asc ? c < 0 : c > 0; });
    if (dense) { var s = {}; better.forEach(function (x) { s[keyOf(x === null ? 0 : x)] = 1; }); return Object.keys(s).length + 1; }
    return better.length + 1;
  });

  // CALCULATE and friends
  def("CALCULATE", 1, -1, function (a, ctx) { return S(a[0], calcCtx(ctx, a.slice(1))); });
  def("CALCULATETABLE", 1, -1, function (a, ctx) { return evalTable(a[0], calcCtx(ctx, a.slice(1)), "CALCULATETABLE"); });
  def("KEEPFILTERS", 1, 1, function () { throw DaxError("KEEPFILTERS can only be used as a filter argument of CALCULATE or CALCULATETABLE."); });
  def("REMOVEFILTERS", 0, -1, function () { throw DaxError("REMOVEFILTERS can only be used as a filter argument of CALCULATE or CALCULATETABLE."); });
  def("ALL", 1, -1, function (a, ctx) { return argsTable(a, ctx, EMPTY, "ALL"); });
  def("ALLNOBLANKROW", 1, -1, function (a, ctx) { return argsTable(a, ctx, EMPTY, "ALLNOBLANKROW"); });
  def("ALLSELECTED", 0, -1, function (a, ctx) {
    if (!a.length || !a[0]) throw DaxError("ALLSELECTED() without arguments can only be used as a CALCULATE filter.");
    var fc = applyAllSel(ctx.fc, { ids: removalIds(a, ctx, "ALLSELECTED") }, ctx);
    return argsTable(a, ctx, fc, "ALLSELECTED");
  });
  def("ALLEXCEPT", 2, -1, function (a, ctx) {
    var tk = tableArgKey(a[0]);
    return tvBase(tk, visibleRows(tk, removeIds(ctx.fc, allExceptIds(a))));
  });
  def("VALUES", 1, 1, function (a, ctx) {
    if (a[0].k === "col" && a[0].t !== null) { var rf = colArg(a[0], "VALUES"); return tvMake([{ name: rf.cn, ref: rf }], distinctVisible(rf, ctx).map(function (v) { return [v]; })); }
    return dedupe(evalTable(a[0], ctx, "VALUES"));
  });
  def("DISTINCT", 1, 1, function (a, ctx) { return FN.VALUES(a, ctx); });
  function dedupe(tv) {
    if (tv.base) return tv;
    var seen = {}, idx = [];
    tv.rows.forEach(function (r, i) { var k = tupKey(r.slice(0, tv.cols.length)); if (!seen[k]) { seen[k] = 1; idx.push(i); } });
    return tvSubset(tv, idx);
  }
  def("FILTER", 2, 2, function (a, ctx) {
    var tv = evalTable(a[0], ctx, "FILTER"), keep = [];
    tv.rows.forEach(function (r, i) { if (toBool(S(a[1], pushRow(ctx, tv, i)))) keep.push(i); });
    return tvSubset(tv, keep);
  });
  def("RELATEDTABLE", 1, 1, function (a, ctx) { return evalTable(a[0], calcCtx(ctx, []), "RELATEDTABLE"); });
  def("RELATED", 1, 1, function (a, ctx) {
    var rf = colArg(a[0], "RELATED");
    for (var k = ctx.rows.length - 1; k >= 0; k--) {
      var rc = ctx.rows[k], tv = rc.tv;
      if (tv.base && pathTo(tv.base, rf.t)) return colValue(tv.base, tv.ids[rc.i], rf);
    }
    throw DaxError("RELATED(" + rf.tn + "[" + rf.cn + "]) needs a row context on a table that is on the many side of a relationship to '" + rf.tn + "' (for example a calculated column on the fact table, or SUMX over it).");
  });
  def("EARLIER", 1, 2, function (a, ctx) {
    var rf = colArg(a[0], "EARLIER"), skip = a[1] ? toNum(S(a[1], ctx)) : 1, found = 0;
    for (var k = ctx.rows.length - 1; k >= 0; k--) {
      var tv = ctx.rows[k].tv;
      for (var j = 0; j < tv.cols.length; j++) if (tv.cols[j].ref && tv.cols[j].ref.id === rf.id) { if (found === skip) return tv.rows[ctx.rows[k].i][j]; found++; break; }
    }
    throw DaxError("EARLIER refers to an earlier row context which doesn't exist.");
  });
  def("LOOKUPVALUE", 3, -1, function (a, ctx) {
    var rf = colArg(a[0], "LOOKUPVALUE"), T = tables[rf.t], pairs = [], i;
    for (i = 1; i + 1 < a.length; i += 2) pairs.push({ r: colArg(a[i], "LOOKUPVALUE"), v: S(a[i + 1], ctx) });
    var alt = a.length % 2 === 0 ? a[a.length - 1] : null, seen = {}, found = [];
    T.rows.forEach(function (row, r) {
      if (pairs.every(function (p) { return cmp(colValue(rf.t, r, p.r), p.v) === 0; })) { var v = row[rf.ci], k = keyOf(v); if (!seen[k]) { seen[k] = 1; found.push(v); } }
    });
    if (found.length === 1) return found[0];
    if (found.length === 0) return alt ? S(alt, ctx) : null;
    if (alt) return S(alt, ctx);
    throw DaxError("A table of multiple values was supplied where a single value was expected (LOOKUPVALUE found several matches).");
  });

  // logic
  def("IF", 2, 3, function (a, ctx) { return toBool(S(a[0], ctx)) ? S(a[1], ctx) : (a[2] ? S(a[2], ctx) : null); });
  FN["IF.EAGER"] = FN.IF;
  def("SWITCH", 3, -1, function (a, ctx) {
    var v = S(a[0], ctx), i;
    for (i = 1; i + 1 < a.length; i += 2) {
      var cand = S(a[i], ctx);
      var eq = (typeof v === "boolean" || typeof cand === "boolean") ? (v === null ? false : toBool(v)) === (cand === null ? false : toBool(cand)) && cand !== null : cmp(v, cand) === 0;
      if (eq) return S(a[i + 1], ctx);
    }
    return a.length % 2 === 0 ? S(a[a.length - 1], ctx) : null;
  });
  def("AND", 2, 2, function (a, ctx) { return toBool(S(a[0], ctx)) && toBool(S(a[1], ctx)); });
  def("OR", 2, 2, function (a, ctx) { return toBool(S(a[0], ctx)) || toBool(S(a[1], ctx)); });
  def("NOT", 1, 1, function (a, ctx) { return !toBool(S(a[0], ctx)); });
  def("TRUE", 0, 0, function () { return true; });
  def("FALSE", 0, 0, function () { return false; });
  def("BLANK", 0, 0, function () { return null; });
  def("ISBLANK", 1, 1, function (a, ctx) { return S(a[0], ctx) === null; });
  def("COALESCE", 2, -1, function (a, ctx) { for (var i = 0; i < a.length; i++) { var v = S(a[i], ctx); if (v !== null) return v; } return null; });
  def("IFERROR", 2, 2, function (a, ctx) { try { var v = S(a[0], ctx); if (typeof v === "number" && !isFinite(v)) return S(a[1], ctx); return v; } catch (e) { if (e && e.isDax) return S(a[1], ctx); throw e; } });
  def("ERROR", 1, 1, function (a, ctx) { throw DaxError(toStr(S(a[0], ctx))); });
  def("DIVIDE", 2, 3, function (a, ctx) {
    var n = S(a[0], ctx), d = S(a[1], ctx);
    if (d === null || toNum(d) === 0) return a[2] ? S(a[2], ctx) : null;
    if (n === null) return null;
    return toNum(n) / toNum(d);
  });

  // math
  function num1(name, f) { def(name, 1, 1, function (a, ctx) { var v = S(a[0], ctx); return v === null ? null : f(toNum(v)); }); }
  num1("ABS", Math.abs);
  num1("INT", Math.floor);
  num1("SQRT", function (x) { if (x < 0) throw DaxError("SQRT of a negative number."); return Math.sqrt(x); });
  num1("SIGN", function (x) { return x > 0 ? 1 : x < 0 ? -1 : 0; });
  num1("EXP", Math.exp);
  num1("LN", Math.log);
  num1("LOG10", function (x) { return Math.log(x) / Math.LN10; });
  def("TRUNC", 1, 2, function (a, ctx) { var x = toNum(S(a[0], ctx)), m = Math.pow(10, a[1] ? toNum(S(a[1], ctx)) : 0); return (x < 0 ? Math.ceil(x * m) : Math.floor(x * m)) / m; });
  def("ROUND", 2, 2, function (a, ctx) { var v = S(a[0], ctx); return v === null ? null : roundHalf(toNum(v), toNum(S(a[1], ctx))); });
  def("ROUNDUP", 2, 2, function (a, ctx) { var x = toNum(S(a[0], ctx)), m = Math.pow(10, toNum(S(a[1], ctx))); var s = x < 0 ? -1 : 1; return s * Math.ceil(Number((Math.abs(x) * m).toPrecision(15))) / m; });
  def("ROUNDDOWN", 2, 2, function (a, ctx) { var x = toNum(S(a[0], ctx)), m = Math.pow(10, toNum(S(a[1], ctx))); var s = x < 0 ? -1 : 1; return s * Math.floor(Number((Math.abs(x) * m).toPrecision(15))) / m; });
  def("MOD", 2, 2, function (a, ctx) { var x = toNum(S(a[0], ctx)), y = toNum(S(a[1], ctx)); if (y === 0) throw DaxError("MOD: division by zero."); return x - y * Math.floor(x / y); });
  def("QUOTIENT", 2, 2, function (a, ctx) { var x = toNum(S(a[0], ctx)), y = toNum(S(a[1], ctx)); if (y === 0) throw DaxError("QUOTIENT: division by zero."); return Math.trunc(x / y); });
  def("POWER", 2, 2, function (a, ctx) { return Math.pow(toNum(S(a[0], ctx)), toNum(S(a[1], ctx))); });
  def("CEILING", 1, 2, function (a, ctx) { var x = toNum(S(a[0], ctx)), s = a[1] ? toNum(S(a[1], ctx)) : 1; return s === 0 ? 0 : Math.ceil(x / s) * s; });
  def("FLOOR", 1, 2, function (a, ctx) { var x = toNum(S(a[0], ctx)), s = a[1] ? toNum(S(a[1], ctx)) : 1; return s === 0 ? 0 : Math.floor(x / s) * s; });
  def("VALUE", 1, 1, function (a, ctx) { return toNum(S(a[0], ctx)); });

  // text
  function str1(name, f) { def(name, 1, 1, function (a, ctx) { return f(toStr(S(a[0], ctx))); }); }
  str1("LEN", function (s) { return s.length; });
  str1("UPPER", function (s) { return s.toUpperCase(); });
  str1("LOWER", function (s) { return s.toLowerCase(); });
  str1("TRIM", function (s) { return s.trim().replace(/ +/g, " "); });
  def("LEFT", 1, 2, function (a, ctx) { return toStr(S(a[0], ctx)).slice(0, a[1] ? toNum(S(a[1], ctx)) : 1); });
  def("RIGHT", 1, 2, function (a, ctx) { var s = toStr(S(a[0], ctx)), n = a[1] ? toNum(S(a[1], ctx)) : 1; return n <= 0 ? "" : s.slice(-n); });
  def("MID", 3, 3, function (a, ctx) { return toStr(S(a[0], ctx)).substr(toNum(S(a[1], ctx)) - 1, toNum(S(a[2], ctx))); });
  def("SUBSTITUTE", 3, 4, function (a, ctx) { var s = toStr(S(a[0], ctx)), o = toStr(S(a[1], ctx)), n = toStr(S(a[2], ctx)); return o === "" ? s : s.split(o).join(n); });
  def("CONCATENATE", 2, 2, function (a, ctx) { return toStr(S(a[0], ctx)) + toStr(S(a[1], ctx)); });
  def("REPT", 2, 2, function (a, ctx) { var n = toNum(S(a[1], ctx)), s = toStr(S(a[0], ctx)), o = ""; for (var i = 0; i < n; i++) o += s; return o; });
  def("EXACT", 2, 2, function (a, ctx) { return toStr(S(a[0], ctx)) === toStr(S(a[1], ctx)); });
  def("CONTAINSSTRING", 2, 2, function (a, ctx) { return toStr(S(a[0], ctx)).toLowerCase().indexOf(toStr(S(a[1], ctx)).toLowerCase()) >= 0; });
  function finder(name, ci) {
    def(name, 2, 4, function (a, ctx) {
      var f = toStr(S(a[0], ctx)), w = toStr(S(a[1], ctx)), st = a[2] ? toNum(S(a[2], ctx)) : 1;
      var i = ci ? w.toLowerCase().indexOf(f.toLowerCase(), st - 1) : w.indexOf(f, st - 1);
      if (i < 0) { if (a[3]) return S(a[3], ctx); throw DaxError("The search Text provided to function '" + name + "' could not be found in the given text."); }
      return i + 1;
    });
  }
  finder("SEARCH", true);
  finder("FIND", false);
  def("FORMAT", 2, 3, function (a, ctx) { return formatValue(S(a[0], ctx), S(a[1], ctx)); });

  // dates
  function date1(name, f) { def(name, 1, 1, function (a, ctx) { var v = S(a[0], ctx); return v === null ? null : f(parts(toDate(v))); }); }
  date1("YEAR", function (p) { return p.y; });
  date1("MONTH", function (p) { return p.m; });
  date1("DAY", function (p) { return p.d; });
  date1("QUARTER", function (p) { return Math.ceil(p.m / 3); });
  def("DATE", 3, 3, function (a, ctx) { return mkDate(toNum(S(a[0], ctx)), toNum(S(a[1], ctx)), toNum(S(a[2], ctx))); });
  def("DATEVALUE", 1, 1, function (a, ctx) { return toDate(S(a[0], ctx)); });
  def("TODAY", 0, 0, function () { var d = new Date(); return mkDate(d.getFullYear(), d.getMonth() + 1, d.getDate()); });
  FN.NOW = FN.TODAY;
  def("WEEKDAY", 1, 2, function (a, ctx) {
    var v = S(a[0], ctx); if (v === null) return null;
    var wd = parts(toDate(v)).wd, t = a[1] ? toNum(S(a[1], ctx)) : 1;
    return t === 2 ? (wd + 6) % 7 + 1 : t === 3 ? (wd + 6) % 7 : wd + 1;
  });
  def("EOMONTH", 2, 2, function (a, ctx) { var v = S(a[0], ctx); if (v === null) return null; var p = parts(new DDate(addMonths(toDate(v).n, toNum(S(a[1], ctx))))); return mkDate(p.y, p.m, dim(p.y, p.m)); });
  def("EDATE", 2, 2, function (a, ctx) { var v = S(a[0], ctx); if (v === null) return null; return new DDate(addMonths(toDate(v).n, toNum(S(a[1], ctx)))); });
  def("DATEDIFF", 3, 3, function (a, ctx) {
    var x = S(a[0], ctx), y = S(a[1], ctx); if (x === null || y === null) return null;
    var d1 = toDate(x), d2 = toDate(y), p = parts(d1), q = parts(d2), u = intervalArg(a[2]);
    if (u === "DAY") return d2.n - d1.n;
    if (u === "WEEK") return Math.floor((d2.n + 4) / 7) - Math.floor((d1.n + 4) / 7);
    if (u === "MONTH") return (q.y - p.y) * 12 + q.m - p.m;
    if (u === "QUARTER") return (q.y - p.y) * 4 + Math.ceil(q.m / 3) - Math.ceil(p.m / 3);
    if (u === "YEAR") return q.y - p.y;
    return (d2.n - d1.n) * (u === "HOUR" ? 24 : u === "MINUTE" ? 1440 : 86400);
  });

  // information
  def("HASONEVALUE", 1, 1, function (a, ctx) { return distinctVisible(colArg(a[0], "HASONEVALUE"), ctx).length === 1; });
  def("SELECTEDVALUE", 1, 2, function (a, ctx) { var vals = distinctVisible(colArg(a[0], "SELECTEDVALUE"), ctx); return vals.length === 1 ? vals[0] : (a[1] ? S(a[1], ctx) : null); });
  def("ISFILTERED", 1, 1, function (a, ctx) {
    var tk = tableArgKey(a[0]);
    if (tk) return ctx.fc.filters.some(function (f) { return f.refs.some(function (r) { return r.t === tk && !r.isRow; }); });
    var rf = colArg(a[0], "ISFILTERED");
    return ctx.fc.filters.some(function (f) { return f.refs.some(function (r) { return r.id === rf.id; }); });
  });
  def("ISCROSSFILTERED", 1, 1, function (a, ctx) {
    var tk = tableArgKey(a[0]) || colArg(a[0], "ISCROSSFILTERED").t;
    return visibleRows(tk, ctx.fc).length < tables[tk].rows.length;
  });
  def("ISINSCOPE", 1, 1, function (a, ctx) { return !!(ctx.scope && ctx.scope[colArg(a[0], "ISINSCOPE").id]); });
  def("ISNUMBER", 1, 1, function (a, ctx) { return typeof S(a[0], ctx) === "number"; });
  def("ISTEXT", 1, 1, function (a, ctx) { return typeof S(a[0], ctx) === "string"; });

  // time intelligence
  def("DATESYTD", 1, 2, function (a, ctx) { return periodToDate(a, ctx, "DATESYTD", "Y"); });
  def("DATESQTD", 1, 1, function (a, ctx) { return periodToDate(a, ctx, "DATESQTD", "Q"); });
  def("DATESMTD", 1, 1, function (a, ctx) { return periodToDate(a, ctx, "DATESMTD", "M"); });
  function totalPTD(name, fname, kind) {
    def(name, 2, 4, function (a, ctx) {
      var mods = [{ kind: "filter", filter: tableToFilter(periodToDate([a[1]], ctx, fname, kind)) }];
      if (a[2] && a[2].k !== "str") mods.push(filterMod(a[2], ctx));
      return S(a[0], calcCtx(ctx, [], mods));
    });
  }
  totalPTD("TOTALYTD", "DATESYTD", "Y");
  totalPTD("TOTALQTD", "DATESQTD", "Q");
  totalPTD("TOTALMTD", "DATESMTD", "M");
  def("SAMEPERIODLASTYEAR", 1, 1, function (a, ctx) { var rf = dateRefArg(a[0], "SAMEPERIODLASTYEAR"); return datesTable(rf, shiftDates(visibleDates(rf, ctx), -1, "YEAR", allDateSet(rf))); });
  def("DATEADD", 3, 3, function (a, ctx) { var rf = dateRefArg(a[0], "DATEADD"); return datesTable(rf, shiftDates(visibleDates(rf, ctx), toNum(S(a[1], ctx)), intervalArg(a[2]), allDateSet(rf))); });
  function previous(name, months, useLast) {
    def(name, 1, 1, function (a, ctx) {
      var rf = dateRefArg(a[0], name), vis = visibleDates(rf, ctx), all = allDateSet(rf);
      if (!vis.length) return datesTable(rf, []);
      var p = parts(new DDate(useLast ? vis[vis.length - 1] : vis[0])), startM;
      if (months === 12) startM = mkDate(p.y - 1, 1, 1).n;
      else if (months === 3) startM = addMonths(mkDate(p.y, Math.floor((p.m - 1) / 3) * 3 + 1, 1).n, -3);
      else startM = addMonths(mkDate(p.y, p.m, 1).n, -1);
      var endM = addMonths(startM, months) - 1;
      return datesTable(rf, all.list.filter(function (n) { return n >= startM && n <= endM; }));
    });
  }
  previous("PREVIOUSMONTH", 1, false);
  previous("PREVIOUSQUARTER", 3, false);
  previous("PREVIOUSYEAR", 12, true);
  def("DATESBETWEEN", 3, 3, function (a, ctx) {
    var rf = dateRefArg(a[0], "DATESBETWEEN"), all = allDateSet(rf), s = S(a[1], ctx), e = S(a[2], ctx);
    var lo = s === null ? -Infinity : toDate(s).n, hi = e === null ? Infinity : toDate(e).n;
    return datesTable(rf, all.list.filter(function (n) { return n >= lo && n <= hi; }));
  });
  def("DATESINPERIOD", 4, 4, function (a, ctx) {
    var rf = dateRefArg(a[0], "DATESINPERIOD"), all = allDateSet(rf), s = toDate(S(a[1], ctx)).n, k = toNum(S(a[2], ctx)), u = intervalArg(a[3]);
    var other = u === "DAY" ? s + k : addMonths(s, monthsOf(u, k));
    var lo = k < 0 ? other + 1 : s, hi = k < 0 ? s : other - 1;
    return datesTable(rf, all.list.filter(function (n) { return n >= lo && n <= hi; }));
  });

  // table construction
  function namedPairs(a, from, fname) {
    var out = [];
    for (var i = from; i < a.length; i += 2) {
      if (!a[i] || a[i].k !== "str") throw DaxError("The function " + fname + " expects a column name in double quotes followed by an expression, e.g. \"Total\", [Total Sales].");
      if (!a[i + 1]) throw DaxError("The function " + fname + " is missing the expression for column \"" + a[i].v + "\".");
      out.push({ name: a[i].v, e: a[i + 1] });
    }
    return out;
  }
  def("ADDCOLUMNS", 3, -1, function (a, ctx) {
    var tv = evalTable(a[0], ctx, "ADDCOLUMNS"), pairs = namedPairs(a, 1, "ADDCOLUMNS"), n = tv.cols.length;
    var rows = tv.rows.map(function (row, i) { var c = pushRow(ctx, tv, i); return row.slice(0, n).concat(pairs.map(function (p) { return S(p.e, c); })); });
    return { __table: true, cols: tv.cols.concat(pairs.map(function (p) { return { name: p.name, ref: null }; })), rows: rows, base: tv.base, ids: tv.ids };
  });
  def("SELECTCOLUMNS", 2, -1, function (a, ctx) {
    var tv = evalTable(a[0], ctx, "SELECTCOLUMNS"), specs = [], i = 1;
    while (i < a.length) {
      var n = a[i];
      if (n && n.k === "str") { if (!a[i + 1]) throw DaxError("SELECTCOLUMNS is missing the expression for \"" + n.v + "\"."); specs.push({ name: n.v, e: a[i + 1] }); i += 2; }
      else if (n && n.k === "col") { specs.push({ name: n.c, e: n }); i++; }
      else throw DaxError("SELECTCOLUMNS expects \"Name\", expression pairs.");
    }
    var cols = specs.map(function (s) { return { name: s.name, ref: s.e.k === "col" && s.e.t !== null && tables[lower(s.e.t)] ? ref(s.e.t, s.e.c) : null }; });
    var rows = tv.rows.map(function (row, r) { var c = pushRow(ctx, tv, r); return specs.map(function (s) { return S(s.e, c); }); });
    return tvMake(cols, rows);
  });
  def("ROW", 2, -1, function (a, ctx) { var pairs = namedPairs(a, 0, "ROW"); return tvMake(pairs.map(function (p) { return { name: p.name, ref: null }; }), [pairs.map(function (p) { return S(p.e, ctx); })]); });
  def("CROSSJOIN", 2, -1, function (a, ctx) {
    var ts = a.map(function (n) { return evalTable(n, ctx, "CROSSJOIN"); }), rows = [[]], cols = [];
    ts.forEach(function (tv) { var next = []; rows.forEach(function (r) { tv.rows.forEach(function (x) { next.push(r.concat(x.slice(0, tv.cols.length))); }); }); rows = next; cols = cols.concat(tv.cols); });
    return tvMake(cols, rows);
  });
  def("UNION", 2, -1, function (a, ctx) {
    var ts = a.map(function (n) { return evalTable(n, ctx, "UNION"); }), w = ts[0].cols.length, rows = [];
    ts.forEach(function (tv) { if (tv.cols.length !== w) throw DaxError("Each table argument of UNION must have the same number of columns."); tv.rows.forEach(function (r) { rows.push(r.slice(0, w)); }); });
    return tvMake(ts[0].cols, rows);
  });
  def("GENERATESERIES", 2, 3, function (a, ctx) {
    var s = toNum(S(a[0], ctx)), e = toNum(S(a[1], ctx)), st = a[2] ? toNum(S(a[2], ctx)) : 1, rows = [];
    if (st <= 0) throw DaxError("GENERATESERIES needs a positive increment.");
    for (var x = s; x <= e + 1e-9 && rows.length < 10000; x += st) rows.push([Number(x.toPrecision(12))]);
    return tvMake([{ name: "Value", ref: null }], rows);
  });
  def("CALENDAR", 2, 2, function (a, ctx) {
    var s = toDate(S(a[0], ctx)), e = toDate(S(a[1], ctx)), rows = [];
    if (e.n - s.n > 40000) throw DaxError("CALENDAR range is too large.");
    for (var n = s.n; n <= e.n; n++) rows.push([new DDate(n)]);
    return tvMake([{ name: "Date", ref: null }], rows);
  });
  def("TOPN", 2, -1, function (a, ctx) {
    var n = toNum(S(a[0], ctx)), tv = evalTable(a[1], ctx, "TOPN"), specs = [];
    for (var i = 2; i < a.length; i += 2) specs.push({ e: a[i], asc: orderAsc(a[i + 1], ctx, false) });
    var keys = tv.rows.map(function (r, j) { var c = pushRow(ctx, tv, j); return specs.map(function (s) { return S(s.e, c); }); });
    var idx = tv.rows.map(function (r, j) { return j; });
    idx.sort(function (x, y) { for (var k = 0; k < specs.length; k++) { var c = sortCmp(keys[x][k], keys[y][k]); if (c) return specs[k].asc ? c : -c; } return x - y; });
    if (n <= 0) return tvSubset(tv, []);
    if (idx.length <= n) return tvSubset(tv, idx);
    var cut = n, lastKey = tupKey(keys[idx[n - 1]]);
    while (cut < idx.length && tupKey(keys[idx[cut]]) === lastKey) cut++;
    return tvSubset(tv, idx.slice(0, cut));
  });
  def("SUMMARIZECOLUMNS", 1, -1, function (a, ctx) {
    var groups = [], filters = [], pairs = [], i;
    for (i = 0; i < a.length; i++) {
      var n = a[i];
      if (!n) continue;
      if (n.k === "str") { if (!a[i + 1]) throw DaxError("SUMMARIZECOLUMNS is missing the expression for \"" + n.v + "\"."); pairs.push({ name: n.v, e: a[i + 1] }); i++; continue; }
      if (pairs.length) throw DaxError("In SUMMARIZECOLUMNS, group-by columns and filter tables come first, then \"Name\", expression pairs.");
      if (n.k === "col" && n.t !== null) { groups.push(ref(n.t, n.c)); continue; }
      filters.push(n);
    }
    var fc = ctx.fc;
    filters.forEach(function (f) { fc = addFilter(fc, tableToFilter(evalTable(f, ctx, "SUMMARIZECOLUMNS")), false); });
    var sel = fc, byT = {}, order = [], scope = {};
    groups.forEach(function (r, gi) { scope[r.id] = true; if (!byT[r.t]) { byT[r.t] = []; order.push(r.t); } byT[r.t].push(gi); });
    var combos = [[]];
    order.forEach(function (tk) {
      var gis = byT[tk], tuples = distinctTuples(tk, gis.map(function (gi) { return groups[gi]; }), visibleRows(tk, fc)), next = [];
      combos.forEach(function (c) { tuples.forEach(function (t) { var nc = c.slice(); gis.forEach(function (gi, j) { nc[gi] = t[j]; }); next.push(nc); }); });
      combos = next;
    });
    var out = [];
    combos.forEach(function (c) {
      var fc2 = fc;
      order.forEach(function (tk) { var gis = byT[tk]; fc2 = addFilter(fc2, makeFilter(gis.map(function (gi) { return groups[gi]; }), [gis.map(function (gi) { return c[gi]; })]), false); });
      var c2 = { fc: fc2, rows: [], vars: ctx.vars, sel: sel, qm: ctx.qm, qv: ctx.qv, scope: scope };
      var vals = pairs.map(function (p) { return S(p.e, c2); });
      if (pairs.length && vals.every(function (v) { return v === null; })) return;
      out.push(c.concat(vals));
    });
    out.sort(function (x, y) { for (var k = 0; k < groups.length; k++) { var r = sortCmp(x[k], y[k]); if (r) return r; } return 0; });
    return tvMake(groups.map(function (r) { return { name: r.cn, ref: r }; }).concat(pairs.map(function (p) { return { name: p.name, ref: null }; })), out);
  });
  def("SUMMARIZE", 2, -1, function (a, ctx) {
    var tv = evalTable(a[0], ctx, "SUMMARIZE"), groups = [], pairs = [], i;
    for (i = 1; i < a.length; i++) {
      var n = a[i];
      if (n && n.k === "str") { pairs.push({ name: n.v, e: a[i + 1] }); i++; continue; }
      groups.push(colArg(n, "SUMMARIZE"));
    }
    function val(r, rf) {
      if (tv.base) { var v = colValue(tv.base, tv.ids[r], rf); if (v === undefined) throw DaxError("SUMMARIZE: column " + rf.tn + "[" + rf.cn + "] is not related to the table being summarized."); return v; }
      for (var j = 0; j < tv.cols.length; j++) if (tv.cols[j].ref && tv.cols[j].ref.id === rf.id) return tv.rows[r][j];
      throw DaxError("SUMMARIZE: column " + rf.tn + "[" + rf.cn + "] is not part of the table.");
    }
    var seen = {}, list = [];
    tv.rows.forEach(function (row, r) {
      var tup = groups.map(function (g) { return val(r, g); }), k = tupKey(tup);
      if (!seen[k]) { seen[k] = { tup: tup, ids: [] }; list.push(seen[k]); }
      if (tv.base) seen[k].ids.push(tv.ids[r]);
    });
    list.sort(function (x, y) { for (var k = 0; k < groups.length; k++) { var c = sortCmp(x.tup[k], y.tup[k]); if (c) return c; } return 0; });
    var rows = list.map(function (g) {
      if (!pairs.length) return g.tup;
      var fc = addFilter(transition(ctx), groups.length ? makeFilter(groups, [g.tup]) : null, false);
      if (tv.base) fc = addFilter(fc, makeFilter([rowRef(tables[tv.base])], g.ids.map(function (id) { return [id]; })), true);
      var c2 = withFc(ctx, fc);
      return g.tup.concat(pairs.map(function (p) { return S(p.e, c2); }));
    });
    return tvMake(groups.map(function (r) { return { name: r.cn, ref: r }; }).concat(pairs.map(function (p) { return { name: p.name, ref: null }; })), rows);
  });

  // ---------------------------------------------------------------- FORMAT
  var NAMED = { "currency": "$#,##0.00", "fixed": "0.00", "standard": "#,##0.00", "percent": "0.00%", "short date": "m/d/yyyy", "long date": "dddd, mmmm d, yyyy", "medium date": "dd-mmm-yy" };
  function splitSections(f) {
    var out = [], cur = "", q = false;
    for (var i = 0; i < f.length; i++) {
      var ch = f.charAt(i);
      if (ch === '"') q = !q;
      if (!q && ch === "\\" && i + 1 < f.length) { cur += ch + f.charAt(++i); continue; }
      if (ch === ";" && !q) { out.push(cur); cur = ""; continue; }
      cur += ch;
    }
    out.push(cur);
    return out;
  }
  function literal(s) {
    var out = "", q = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '"') { q = !q; continue; }
      if (!q && ch === "\\" && i + 1 < s.length) { out += s.charAt(++i); continue; }
      out += ch;
    }
    return out;
  }
  function unquoted(s) { return s.replace(/"[^"]*"/g, "").replace(/\\./g, ""); }
  function formatNumber(x, f) {
    var secs = splitSections(f), sec = secs[0], neg = x < 0;
    if (x < 0 && secs.length > 1 && secs[1] !== "") { sec = secs[1]; x = -x; neg = false; }
    else if (x === 0 && secs.length > 2 && secs[2] !== "") sec = secs[2];
    var first = -1, last = -1, q = false;
    for (var i = 0; i < sec.length; i++) {
      var ch = sec.charAt(i);
      if (ch === '"') { q = !q; continue; }
      if (q) continue;
      if (ch === "\\") { i++; continue; }
      if (ch === "0" || ch === "#") { if (first < 0) first = i; last = i; }
      else if (ch === "." && first < 0 && /[0#]/.test(sec.charAt(i + 1))) { first = i; last = i; }
      else if ((ch === "." || ch === ",") && first >= 0) last = i;
    }
    if (first < 0) return literal(sec);
    var prefix = sec.slice(0, first), pat = sec.slice(first, last + 1), suffix = sec.slice(last + 1);
    var pct = (unquoted(prefix + suffix).match(/%/g) || []).length;
    for (var p = 0; p < pct; p++) x *= 100;
    var m = /,+$/.exec(pat);
    if (m) { x /= Math.pow(1000, m[0].length); pat = pat.slice(0, -m[0].length); }
    var dot = pat.indexOf("."), ip = dot < 0 ? pat : pat.slice(0, dot), dp = dot < 0 ? "" : pat.slice(dot + 1);
    var group = ip.indexOf(",") >= 0;
    var minInt = (ip.match(/0/g) || []).length, minDec = (dp.match(/0/g) || []).length, maxDec = (dp.match(/[0#]/g) || []).length;
    var s = roundHalf(Math.abs(x), maxDec).toFixed(maxDec), ii = s, dd = "", di = s.indexOf(".");
    if (di >= 0) { ii = s.slice(0, di); dd = s.slice(di + 1); }
    while (dd.length > minDec && dd.charAt(dd.length - 1) === "0") dd = dd.slice(0, -1);
    if (ii === "0" && minInt === 0) ii = "";
    while (ii.length < minInt) ii = "0" + ii;
    if (group) ii = ii.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    var body = ii + (dd.length ? "." + dd : "");
    var isNeg = neg && /[1-9]/.test(body);
    return (isNeg ? "-" : "") + literal(prefix) + body + literal(suffix);
  }
  function formatDate(d, f) {
    var p = parts(d), out = "", i = 0;
    while (i < f.length) {
      var ch = f.charAt(i);
      if (ch === '"') { var j = f.indexOf('"', i + 1); if (j < 0) j = f.length; out += f.slice(i + 1, j); i = j + 1; continue; }
      if (ch === "\\") { out += f.charAt(i + 1); i += 2; continue; }
      var mt = /^(yyyy|yy|mmmm|mmm|mm|m|dddd|ddd|dd|d|q|hh|h|nn|n|ss|s)/.exec(f.slice(i).toLowerCase());
      if (mt) {
        var t = mt[1];
        if (t === "yyyy") out += p.y;
        else if (t === "yy") out += pad2(p.y % 100);
        else if (t === "mmmm") out += MONTHS[p.m - 1];
        else if (t === "mmm") out += MONTHS[p.m - 1].slice(0, 3);
        else if (t === "mm") out += pad2(p.m);
        else if (t === "m") out += p.m;
        else if (t === "dddd") out += DAYS[p.wd];
        else if (t === "ddd") out += DAYS[p.wd].slice(0, 3);
        else if (t === "dd") out += pad2(p.d);
        else if (t === "d") out += p.d;
        else if (t === "q") out += Math.ceil(p.m / 3);
        else out += t.length === 2 ? "00" : "0";
        i += t.length;
        continue;
      }
      out += ch; i++;
    }
    return out;
  }
  function isDateFmt(f) { var s = unquoted(f); return /[ymdq]/i.test(s) && !/[0#]/.test(s); }
  function formatValue(v, fmt) {
    if (v === null) return "";
    if (fmt === null || fmt === undefined) return toStr(v);
    var f = toStr(fmt), lf = f.toLowerCase().trim();
    if (lf === "general number" || lf === "general") return toStr(typeof v === "string" ? v : toNum(v));
    if (lf === "yes/no" || lf === "true/false" || lf === "on/off") { var w = lf.split("/"), b = toBool(v), x0 = b ? w[0] : w[1]; return x0.charAt(0).toUpperCase() + x0.slice(1); }
    if (hasOwn(NAMED, lf)) f = NAMED[lf];
    if (isDate(v)) return formatDate(v, f);
    if (typeof v === "string") { var dd = parseDate(v); if (dd && isDateFmt(f)) return formatDate(dd, f); if (!isFinite(+v) || v.trim() === "") return v; }
    var x = toNum(v);
    if (isDateFmt(f)) return formatDate(toDate(x), f);
    return formatNumber(x, f);
  }

  // ---------------------------------------------------------------- output helpers
  function display(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "number") { if (!isFinite(v)) return numStr(v); return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(4))); }
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (isDate(v)) return isoDate(v);
    return String(v);
  }
  function pad(s, w, right) { while (s.length < w) s = right ? " " + s : s + " "; return s; }
  function printTable(tv, logs, max) {
    max = max || 40;
    var heads = tv.cols.map(header);
    var shown = tv.rows.slice(0, max);
    var cells = shown.map(function (r) { return tv.cols.map(function (c, j) { return display(r[j]); }); });
    var numeric = tv.cols.map(function (c, j) { return tv.rows.length > 0 && tv.rows.every(function (r) { return r[j] === null || typeof r[j] === "number"; }); });
    var widths = heads.map(function (h, j) { var w = h.length; cells.forEach(function (r) { if (r[j].length > w) w = r[j].length; }); return w; });
    logs.push(heads.map(function (h, j) { return pad(h, widths[j], false); }).join(" | "));
    logs.push(widths.map(function (w) { var s = ""; while (s.length < w) s += "-"; return s; }).join("-+-"));
    cells.forEach(function (r) { logs.push(r.map(function (c, j) { return pad(c, widths[j], numeric[j]); }).join(" | ")); });
    if (!tv.rows.length) logs.push("(no rows)");
    if (tv.rows.length > max) logs.push("... " + (tv.rows.length - max) + " more rows");
  }
  function toJs(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") return isFinite(v) ? Math.round(v * 1e9) / 1e9 : v;
    if (isDate(v)) return isoDate(v);
    if (isTable(v)) return rowsOf(v);
    return v;
  }
  function rowsOf(tv) {
    return tv.rows.map(function (r) {
      var o = {};
      tv.cols.forEach(function (c, j) { o[header(c)] = toJs(r[j]); });
      tv.cols.forEach(function (c, j) { if (!hasOwn(o, c.name)) o[c.name] = toJs(r[j]); });
      return o;
    });
  }
  function filterCtx(spec) {
    var fc = EMPTY;
    Object.keys(spec || {}).forEach(function (k) {
      var rf = parseColSpec(k), vals = spec[k];
      if (!Array.isArray(vals)) vals = [vals];
      vals = vals.map(function (v) { return rf.type === "date" && typeof v === "string" ? parseDate(v) : v; });
      fc = addFilter(fc, makeFilter([rf], vals.map(function (v) { return [v]; })), false);
    });
    return baseCtx(fc, fc);
  }

  // ---------------------------------------------------------------- build & run
  function addMeasure(name, e, table) {
    var l = lower(name);
    if (hasOwn(measures, l)) throw DaxError("A measure named '" + name + "' is defined more than once.");
    measures[l] = { name: name, e: e, table: table || null };
    measureOrder.push(l);
  }
  function inferType(vals) {
    var t = null;
    vals.forEach(function (v) { if (v === null || t === "text") return; var k = isDate(v) ? "date" : typeof v === "number" ? "number" : typeof v === "boolean" ? "bool" : "text"; if (t && t !== k) t = "text"; else t = k; });
    return t || "text";
  }
  function computeColumn(it) {
    var T = findTable(it.table);
    if (hasOwn(T.idx, lower(it.name))) throw DaxError("The column '" + it.name + "' already exists in table '" + T.name + "'.");
    var tv = tvBase(T.key, allIds(T));
    var vals = T.rows.map(function (row, i) { return evScalar(it.e, { fc: EMPTY, rows: [{ tv: tv, i: i }], vars: {}, sel: EMPTY, qm: {}, qv: {}, scope: {} }); });
    addColDef(T, it.name, inferType(vals));
    T.rows.forEach(function (row, i) { row.push(vals[i]); });
    learnerCols[T.key + "[" + lower(it.name) + "]"] = true;
    return { T: T, vals: vals };
  }
  function computeTable(it) {
    var tv = evalTable(it.e, baseCtx(EMPTY, EMPTY), null);
    var n = tv.cols.length, names = {};
    tv.cols.forEach(function (c) { var l = lower(c.name); if (names[l]) throw DaxError("The calculated table has two columns named '" + c.name + "'. Rename one with SELECTCOLUMNS."); names[l] = 1; });
    var T = addTable(it.name, tv.cols.map(function (c, j) { return { name: c.name, type: inferType(tv.rows.map(function (r) { return r[j]; })) }; }));
    T.rows = tv.rows.map(function (r) { return r.slice(0, n); });
    learnerTables[T.key] = true;
    return T;
  }
  function runQuery(q, evq) {
    var qm = {};
    q.measures.forEach(function (m) { findTable(m.table); qm[lower(m.name)] = { name: m.name, e: m.e, table: m.table }; });
    var ctx = baseCtx(EMPTY, EMPTY, qm, {});
    q.vars.forEach(function (v) { ctx.vars[lower(v.n)] = ev(v.e, ctx); });
    ctx.qv = ctx.vars;
    var res = ev(evq.e, ctx);
    if (!isTable(res)) throw DaxError("EVALUATE needs a table expression. To see a single value, wrap it in braces, e.g. EVALUATE { [Total Sales] }.");
    if (evq.order.length) {
      var keys = res.rows.map(function (r, i) { var c = pushRow(ctx, res, i); return evq.order.map(function (o) { return evScalar(o.e, c); }); });
      var idx = res.rows.map(function (r, i) { return i; });
      idx.sort(function (x, y) { for (var k = 0; k < evq.order.length; k++) { var c = sortCmp(keys[x][k], keys[y][k]); if (c) return evq.order[k].desc ? -c : c; } return x - y; });
      res = tvSubset(res, idx);
    }
    return res;
  }

  function run(files) {
    var logs = [], firstError = null, learner = "", setup = "", results = [];
    (files || []).forEach(function (f, i) { if (i === 0) learner = f.content || ""; else if (f.name === "setup") setup = f.content || ""; });
    function fail(prefix, e) {
      var msg = (prefix ? prefix + ": " : "") + (e && e.message ? e.message : String(e));
      if (!firstError) firstError = msg;
      logs.push("Error: " + msg);
    }
    var api = { logs: logs, results: results, error: function () { return firstError; } };
    try { parseSetup(setup); } catch (e) { fail("Setup", e); return api; }
    var items;
    try { items = new Parser(learner).program(); } catch (e) { fail("Syntax error", e); return api; }

    var names = {};
    tableOrder.forEach(function (k) { names[k] = true; });
    items.forEach(function (it) {
      if (it.k !== "def") return;
      if (isTableNode(it.e, names, null)) { it.kind = "table"; names[lower(it.name)] = true; }
      else { it.kind = "measure"; try { addMeasure(it.name, it.e); } catch (e) { it.err = e; } }
    });
    items.forEach(function (it) {
      try {
        if (it.k === "column") it.out = computeColumn(it);
        else if (it.kind === "table") it.out = computeTable(it);
      } catch (e) { it.err = e; }
    });
    var qn = 0;
    items.forEach(function (it) {
      if (it.k === "column") {
        if (it.err) return fail("Column " + it.table + "[" + it.name + "]", it.err);
        var vals = it.out.vals, preview = vals.slice(0, 6).map(display).join(", ");
        logs.push("Column   " + it.out.T.name + "[" + it.name + "] = " + preview + (vals.length > 6 ? ", ..." : "") + "  (" + vals.length + " rows)");
      } else if (it.k === "def" && it.kind === "measure") {
        if (it.err) return fail("Measure [" + it.name + "]", it.err);
        try { logs.push("Measure  [" + it.name + "] = " + display(evalMeasure(measures[lower(it.name)], baseCtx(EMPTY, EMPTY)))); }
        catch (e) { fail("Measure [" + it.name + "]", e); }
      } else if (it.k === "def") {
        if (it.err) return fail("Table " + it.name, it.err);
        logs.push("Table    " + it.name + "  (" + it.out.rows.length + " rows)");
        printTable(tvBase(it.out.key, allIds(it.out)), logs, 15);
      } else if (it.k === "query") {
        it.evals.forEach(function (evq) {
          qn++;
          try {
            var tv = runQuery(it, evq);
            results.push(tv);
            logs.push("");
            logs.push("EVALUATE #" + qn + "  (" + tv.rows.length + " row" + (tv.rows.length === 1 ? "" : "s") + ")");
            printTable(tv, logs, 40);
          } catch (e) { results.push(null); fail("EVALUATE #" + qn + " (line " + evq.line + ")", e); }
        });
      }
    });
    if (!items.length) logs.push("(model.dax has no definitions yet)");

    api.measure = function (name, spec) {
      var m = measures[lower(name)];
      if (!m) throw new Error("Measure [" + name + "] is not defined");
      return toJs(evalMeasure(m, filterCtx(spec)));
    };
    api.value = function (src, spec) {
      var p = new Parser(String(src)), node = p.expr(0);
      if (p.peek().t !== "eof") p.fail(p.peek(), "Unexpected text after the expression");
      return toJs(evScalar(node, filterCtx(spec)));
    };
    api.query = function (i) {
      i = i || 0;
      if (i >= results.length) throw new Error("There is no EVALUATE #" + (i + 1));
      if (!results[i]) throw new Error("EVALUATE #" + (i + 1) + " failed");
      return rowsOf(results[i]);
    };
    api.runQuery = function (src) {
      var qs = new Parser(String(src)).program().filter(function (x) { return x.k === "query"; });
      if (!qs.length) throw new Error("No EVALUATE in the query text");
      return rowsOf(runQuery(qs[0], qs[0].evals[0]));
    };
    api.table = function (name) { var T = findTable(name); return rowsOf(tvBase(T.key, allIds(T))); };
    api.column = function (spec) { var rf = parseColSpec(spec); return tables[rf.t].rows.map(function (r) { return toJs(r[rf.ci]); }); };
    api.isMeasure = function (name) { return hasOwn(measures, lower(name)); };
    api.isColumn = function (spec) { try { var rf = parseColSpec(spec); return !!learnerCols[rf.id]; } catch (e) { return false; } };
    api.isTable = function (name) { return !!learnerTables[lower(name)]; };
    return api;
  }

  return { run: run };
}
`;

import { SHELL_COMMON_SOURCE } from "./shellParser.ts";

/**
 * Zero-network PowerShell 7 object-pipeline interpreter & cmdlet sandbox.
 * Shared by the browser Web Worker (lib/runner/runPowershell.ts) and scripts/verify-content.ts.
 *
 *   __cq_ps_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const POWERSHELL_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  String.raw`
function __cq_ps_run(inputFiles, source, tests) {
  function psObject(props) {
    var obj = { __psObj: true, __order: [], props: {} };
    if (props) {
      Object.keys(props).forEach(function (k) {
        obj.__order.push(k);
        obj.props[k] = props[k];
      });
    }
    return obj;
  }

  function isPsObj(v) { return !!(v && typeof v === "object" && v.__psObj); }
  function isHash(v) { return !!(v && typeof v === "object" && v.__psHash); }

  function getProp(obj, name) {
    if (obj === null || obj === undefined) return undefined;
    var lname = String(name).toLowerCase();
    if (isPsObj(obj)) {
      for (var i = 0; i < obj.__order.length; i++) {
        var k = obj.__order[i];
        if (k.toLowerCase() === lname) return obj.props[k];
      }
      if (lname === "psobject") return { Properties: obj.__order.map(function (k) { return { Name: k, Value: obj.props[k] }; }) };
      return undefined;
    }
    if (isHash(obj)) {
      if (lname === "count") return Object.keys(obj.map).length;
      if (lname === "keys") return Object.keys(obj.map);
      if (lname === "values") return Object.keys(obj.map).map(function (k) { return obj.map[k]; });
      var hk = Object.keys(obj.map).find(function (k) { return k.toLowerCase() === lname; });
      return hk !== undefined ? obj.map[hk] : undefined;
    }
    if (Array.isArray(obj)) {
      if (lname === "count" || lname === "length") return obj.length;
      return obj.map(function (item) { return getProp(item, name); });
    }
    if (typeof obj === "string") {
      if (lname === "length") return obj.length;
      return undefined;
    }
    if (typeof obj === "object") {
      var rk = Object.keys(obj).find(function (k) { return k.toLowerCase() === lname; });
      return rk !== undefined ? obj[rk] : undefined;
    }
    return undefined;
  }

  function toPlain(v) {
    if (v === null || v === undefined) return null;
    if (Array.isArray(v)) return v.map(toPlain);
    if (isPsObj(v)) {
      var out = {};
      v.__order.forEach(function (k) { out[k] = toPlain(v.props[k]); });
      return out;
    }
    if (isHash(v)) {
      var hout = {};
      Object.keys(v.map).forEach(function (k) { hout[k] = toPlain(v.map[k]); });
      return hout;
    }
    return v;
  }

  function fromPlain(v) {
    if (Array.isArray(v)) return v.map(fromPlain);
    if (v && typeof v === "object") {
      var o = psObject();
      Object.keys(v).forEach(function (k) { o.__order.push(k); o.props[k] = fromPlain(v[k]); });
      return o;
    }
    return v;
  }

  function fmtScalar(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "boolean") return v ? "True" : "False";
    if (isPsObj(v)) {
      return v.__order.map(function (k) { return k + "=" + fmtScalar(v.props[k]); }).join("; ");
    }
    if (isHash(v)) {
      return "@{" + Object.keys(v.map).map(function (k) { return k + "=" + fmtScalar(v.map[k]); }).join("; ") + "}";
    }
    if (Array.isArray(v)) return v.map(fmtScalar).join(" ");
    return String(v);
  }

  function renderTable(items, propsList) {
    if (!items.length) return [];
    var cols = propsList && propsList.length ? propsList.slice() : null;
    if (!cols) {
      var seen = {};
      cols = [];
      items.forEach(function (it) {
        var keys = isPsObj(it) ? it.__order : (isHash(it) ? Object.keys(it.map) : []);
        keys.forEach(function (k) { if (!seen[k]) { seen[k] = true; cols.push(k); } });
      });
    }
    if (!cols.length) return items.map(fmtScalar);
    var widths = cols.map(function (c) { return c.length; });
    var rows = items.map(function (it) {
      return cols.map(function (c, i) {
        var txt = fmtScalar(getProp(it, c));
        if (txt.length > widths[i]) widths[i] = txt.length;
        return txt;
      });
    });
    var lines = [];
    lines.push(cols.map(function (c, i) { return c.padEnd(widths[i]); }).join("  "));
    lines.push(widths.map(function (w) { return "-".repeat(w); }).join("  "));
    rows.forEach(function (r) {
      lines.push(r.map(function (cell, i) { return cell.padEnd(widths[i]); }).join("  "));
    });
    return lines;
  }

  function flattenOutput(vals, logs) {
    if (!vals || !vals.length) return;
    var objs = [];
    function flushObjs() {
      if (!objs.length) return;
      renderTable(objs).forEach(function (l) { logs.push(l); });
      objs = [];
    }
    vals.forEach(function (v) {
      if (v === undefined || v === null) return;
      if (v && v.__formattedLines) {
        flushObjs();
        v.__formattedLines.forEach(function (l) { logs.push(l); });
        return;
      }
      if (Array.isArray(v)) {
        flattenOutput(v, logs);
        return;
      }
      if (isPsObj(v)) {
        objs.push(v);
        return;
      }
      flushObjs();
      var s = fmtScalar(v);
      s.split("\n").forEach(function (l) { logs.push(l); });
    });
    flushObjs();
  }

  function psWildcardToRegex(pat) {
    var out = "^";
    for (var i = 0; i < pat.length; i++) {
      var ch = pat.charAt(i);
      if (ch === "*") out += ".*";
      else if (ch === "?") out += ".";
      else if ("\\^$.|+(){}".indexOf(ch) !== -1) out += "\\" + ch;
      else out += ch;
    }
    return new RegExp(out + "$", "i");
  }

  function psPathToVfs(cwd, p) {
    var s = String(p || "").trim();
    if (!s) return cwd;
    s = s.replace(/\\/g, "/");
    if (/^[A-Za-z]:\//.test(s)) s = "/" + s.slice(3);
    if (s === "/workspace" || s.slice(0, 11) === "/workspace/") return s;
    if (s.charAt(0) === "/") return "/workspace" + s;
    return s;
  }

  function vfsToPsPath(abs) {
    var clean = abs === "/workspace" ? "" : abs.replace(/^\/workspace/, "");
    return "C:\\workspace" + clean.replace(/\//g, "\\");
  }

  // ---- Lexer for PowerShell ----
  function tokenize(src) {
    var tokens = [];
    var i = 0, len = src.length;
    while (i < len) {
      var ch = src.charAt(i);
      if (ch === "\r") { i++; continue; }
      if (ch === "\n" || ch === ";") {
        tokens.push({ type: "SEP", value: ch });
        i++; continue;
      }
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === "#" ) { while (i < len && src.charAt(i) !== "\n") i++; continue; }
      if (src.slice(i, i + 2) === "<#") {
        var endC = src.indexOf("#>", i + 2);
        i = endC === -1 ? len : endC + 2;
        continue;
      }
      // Here-strings @" ... "@ or @' ... '@
      if ((src.slice(i, i + 2) === '@"' || src.slice(i, i + 2) === "@'") && (src.charAt(i + 2) === "\n" || src.charAt(i + 2) === "\r")) {
        var q = src.charAt(i + 1);
        var nl = src.indexOf("\n", i + 2);
        var start = nl === -1 ? len : nl + 1;
        var endTag = "\n" + q + "@";
        var closeIdx = src.indexOf(endTag, start);
        var body = closeIdx === -1 ? src.slice(start) : src.slice(start, closeIdx);
        tokens.push({ type: q === '"' ? "DSTR" : "SSTR", value: body });
        i = closeIdx === -1 ? len : closeIdx + 3;
        continue;
      }
      // Two-char punctuation
      var two = src.slice(i, i + 2);
      if (two === "@{" || two === "@(" || two === "$(" || two === "::" || two === ".." || two === "+=" || two === "-=" || two === "++" || two === "--" || two === ">>") {
        tokens.push({ type: "SYM", value: two });
        i += 2; continue;
      }
      if ("{}()[]|,.=+-*/%!".indexOf(ch) !== -1 || ch === ">") {
        // Distinguish negative number or command flag -Name vs -gt vs subtraction
        if (ch === "-") {
          var nextC = src.charAt(i + 1);
          if (/[A-Za-z]/.test(nextC)) {
            var j = i + 1;
            while (j < len && /[A-Za-z0-9_-]/.test(src.charAt(j))) j++;
            var word = src.slice(i, j);
            var low = word.toLowerCase();
            var OPS = { "-eq":1,"-ne":1,"-gt":1,"-ge":1,"-lt":1,"-le":1,"-like":1,"-notlike":1,"-match":1,"-notmatch":1,"-contains":1,"-notcontains":1,"-in":1,"-notin":1,"-and":1,"-or":1,"-xor":1,"-not":1,"-replace":1,"-split":1,"-join":1,"-f":1,"-is":1 };
            if (OPS[low]) tokens.push({ type: "OP", value: low });
            else tokens.push({ type: "PARAM", value: word });
            i = j; continue;
          }
        }
        tokens.push({ type: "SYM", value: ch });
        i++; continue;
      }
      if (ch === "'") {
        var jS = i + 1, sBuf = "";
        while (jS < len) {
          if (src.charAt(jS) === "'") {
            if (src.charAt(jS + 1) === "'") { sBuf += "'"; jS += 2; continue; }
            break;
          }
          sBuf += src.charAt(jS++);
        }
        tokens.push({ type: "SSTR", value: sBuf });
        i = jS + 1; continue;
      }
      if (ch === '"') {
        var jD = i + 1, dBuf = "";
        while (jD < len) {
          var dc = src.charAt(jD);
          if (dc === String.fromCharCode(96) && jD + 1 < len) {
            var esc = src.charAt(jD + 1);
            dBuf += esc === "n" ? "\n" : esc === "t" ? "\t" : esc === "r" ? "\r" : esc;
            jD += 2; continue;
          }
          if (dc === "$" && src.charAt(jD + 1) === "(") {
            dBuf += "$("; jD += 2;
            var pD = 1;
            while (jD < len && pD > 0) {
              var c2 = src.charAt(jD++);
              dBuf += c2;
              if (c2 === "(") pD++;
              else if (c2 === ")") pD--;
            }
            continue;
          }
          if (dc === '"') break;
          dBuf += dc; jD++;
        }
        tokens.push({ type: "DSTR", value: dBuf });
        i = jD + 1; continue;
      }
      if (ch === "$") {
        var k = i + 1;
        if (src.slice(k, k + 4).toLowerCase() === "env:") k += 4;
        while (k < len && /[A-Za-z0-9_]/.test(src.charAt(k))) k++;
        var vname = src.slice(i, k);
        if (vname === "$") {
          tokens.push({ type: "WORD", value: "$" });
          i++; continue;
        }
        tokens.push({ type: "VAR", value: vname });
        i = k; continue;
      }
      if (/[0-9]/.test(ch)) {
        var nEnd = i;
        while (nEnd < len && /[0-9.]/.test(src.charAt(nEnd))) {
          if (src.slice(nEnd, nEnd + 2) === "..") break;
          nEnd++;
        }
        tokens.push({ type: "NUM", value: Number(src.slice(i, nEnd)) });
        i = nEnd; continue;
      }
      // Bare word / identifier / path / cmdlet name (includes dots, slashes, colons if path)
      var wEnd = i;
      while (wEnd < len && !/[\s;{}()\[\]|,=+\*/%"'#]/.test(src.charAt(wEnd))) {
        if (src.slice(wEnd, wEnd + 2) === ".." || src.slice(wEnd, wEnd + 2) === "::") break;
        wEnd++;
      }
      tokens.push({ type: "WORD", value: src.slice(i, wEnd) });
      i = wEnd;
    }
    return tokens;
  }

  // ---- Runtime ----
  function runSession(vfs, state, scriptSrc, silent) {
    var logs = [];
    var funcs = state.funcs;
    var vars = state.vars;
    var exitCode = null;
    var returnSignal = null;
    var loopBreak = false;
    var loopContinue = false;
    var steps = 0;

    function getVar(name) {
      var low = name.replace(/^\$/, "").toLowerCase();
      if (low === "true") return true;
      if (low === "false") return false;
      if (low === "null") return null;
      if (low === "pwd") return vfsToPsPath(state.cwd);
      if (low === "home") return "C:\\home\\dev";
      if (low === "_" || low === "psitem") return state.psItem;
      if (low.slice(0, 4) === "env:") return state.env[low.slice(4).toUpperCase()];
      var k = Object.keys(vars).find(function (x) { return x.toLowerCase() === low; });
      return k !== undefined ? vars[k] : undefined;
    }

    function setVar(name, val) {
      var low = name.replace(/^\$/, "");
      if (/^env:/i.test(low)) { state.env[low.slice(4).toUpperCase()] = String(val); return; }
      var existing = Object.keys(vars).find(function (x) { return x.toLowerCase() === low.toLowerCase(); });
      vars[existing || low] = val;
    }

    var ALIASES = {
      echo: "Write-Output", write: "Write-Output", ls: "Get-ChildItem", dir: "Get-ChildItem", gci: "Get-ChildItem",
      cd: "Set-Location", sl: "Set-Location", pwd: "Get-Location",
      gc: "Get-Content", cat: "Get-Content", type: "Get-Content",
      sc: "Set-Content", ac: "Add-Content", ni: "New-Item", ri: "Remove-Item", rm: "Remove-Item", del: "Remove-Item",
      cp: "Copy-Item", mv: "Move-Item", rni: "Rename-Item",
      where: "Where-Object", "?": "Where-Object", select: "Select-Object", sort: "Sort-Object",
      foreach: "ForEach-Object", "%": "ForEach-Object", group: "Group-Object", measure: "Measure-Object",
      sls: "Select-String", ft: "Format-Table", fl: "Format-List", ps: "Get-Process",
      gv: "Get-Variable", sv: "Set-Variable", gcm: "Get-Command",
    };

    var tokens = tokenize(scriptSrc);
    var pos = 0;
    function peek(off) { return tokens[pos + (off || 0)] || null; }
    function skipSep() { while (pos < tokens.length && tokens[pos].type === "SEP") pos++; }
    function atStop(stops) {
      var t = peek();
      if (!t) return true;
      if (stops && t.type === "SYM" && stops.indexOf(t.value) !== -1) return true;
      return false;
    }

    function parseScriptBlock() {
      if (peek() && peek().type === "SYM" && peek().value === "{") pos++;
      var body = parseStmtList(["}"]);
      if (peek() && peek().type === "SYM" && peek().value === "}") pos++;
      return body;
    }

    function parseStmtList(stops) {
      var stmts = [];
      while (pos < tokens.length) {
        skipSep();
        if (atStop(stops)) break;
        stmts.push(parseStatement());
        if (peek() && peek().type === "SEP") pos++;
      }
      return stmts;
    }

    function parseStatement() {
      var t = peek();
      if (!t) return { type: "noop" };
      if (t.type === "WORD") {
        var lw = t.value.toLowerCase();
        if (lw === "if") return parseIf();
        if (lw === "foreach") return parseForeach();
        if (lw === "for") return parseFor();
        if (lw === "while") return parseWhile();
        if (lw === "switch") return parseSwitch();
        if (lw === "try") return parseTry();
        if (lw === "function" || lw === "filter") return parseFunc();
        if (lw === "param") { pos++; return parseParamDecl(); }
        if (lw === "begin" || lw === "process" || lw === "end") {
          if (peek(1) && peek(1).type === "SYM" && peek(1).value === "{") {
            pos++;
            return { type: "block", kind: lw, stmts: parseScriptBlock() };
          }
        }
        if (lw === "return") {
          pos++;
          var rv = (peek() && peek().type !== "SEP" && (!peek().type || peek().value !== "}")) ? parsePipeline() : null;
          return { type: "return", expr: rv };
        }
        if (lw === "throw") {
          pos++;
          var tv = (peek() && peek().type !== "SEP") ? parsePipeline() : null;
          return { type: "throw", expr: tv };
        }
        if (lw === "break") { pos++; return { type: "break" }; }
        if (lw === "continue") { pos++; return { type: "continue" }; }
        if (lw === "exit") { pos++; var ev = (peek() && peek().type !== "SEP") ? parsePipeline() : null; return { type: "exit", expr: ev }; }
      }
      // Assignment check: $var = ... or $var += ...
      if (t.type === "VAR" && peek(1) && peek(1).type === "SYM" && (peek(1).value === "=" || peek(1).value === "+=" || peek(1).value === "-=")) {
        var vname = tokens[pos++].value;
        var op = tokens[pos++].value;
        var rhs = parsePipeline();
        return { type: "assign", target: vname, op: op, rhs: rhs };
      }
      var pipe = parsePipeline();
      if (peek() && peek().type === "SYM" && (peek().value === ">" || peek().value === ">>")) {
        var rop = tokens[pos++].value;
        var dst = parsePrimary();
        return { type: "redir", expr: pipe, op: rop, target: dst };
      }
      return { type: "exprStmt", expr: pipe };
    }

    function parseParenExpr() {
      if (peek() && peek().type === "SYM" && peek().value === "(") pos++;
      var e = parsePipeline();
      if (peek() && peek().type === "SYM" && peek().value === ")") pos++;
      return e;
    }

    function parseIf() {
      pos++; // if
      var branches = [{ cond: parseParenExpr(), body: parseScriptBlock() }];
      while (peek() && peek().type === "WORD" && peek().value.toLowerCase() === "elseif") {
        pos++;
        branches.push({ cond: parseParenExpr(), body: parseScriptBlock() });
      }
      var elseBody = null;
      if (peek() && peek().type === "WORD" && peek().value.toLowerCase() === "else") {
        pos++;
        elseBody = parseScriptBlock();
      }
      return { type: "if", branches: branches, elseBody: elseBody };
    }

    function parseForeach() {
      if (peek(1) && peek(1).type === "SYM" && peek(1).value === "(") {
        pos++; // foreach
        pos++; // (
        var vname = tokens[pos++].value;
        if (peek() && peek().type === "WORD" && peek().value.toLowerCase() === "in") pos++;
        var list = parsePipeline();
        if (peek() && peek().type === "SYM" && peek().value === ")") pos++;
        var body = parseScriptBlock();
        return { type: "foreach", varName: vname, list: list, body: body };
      }
      return { type: "exprStmt", expr: parsePipeline() };
    }

    function parseFor() {
      pos++; // for
      if (peek() && peek().type === "SYM" && peek().value === "(") pos++;
      var init = parseStatement();
      if (peek() && peek().type === "SEP") pos++;
      var cond = parsePipeline();
      if (peek() && peek().type === "SEP") pos++;
      var step = parseStatement();
      if (peek() && peek().type === "SYM" && peek().value === ")") pos++;
      var body = parseScriptBlock();
      return { type: "for", init: init, cond: cond, step: step, body: body };
    }

    function parseWhile() {
      pos++;
      var cond = parseParenExpr();
      var body = parseScriptBlock();
      return { type: "while", cond: cond, body: body };
    }

    function parseSwitch() {
      pos++; // switch
      var regex = false, wildcard = false;
      while (peek() && peek().type === "PARAM") {
        var f = tokens[pos++].value.toLowerCase();
        if (f === "-regex") regex = true;
        if (f === "-wildcard") wildcard = true;
      }
      var val = parseParenExpr();
      if (peek() && peek().type === "SYM" && peek().value === "{") pos++;
      var cases = [];
      while (pos < tokens.length) {
        skipSep();
        if (peek() && peek().type === "SYM" && peek().value === "}") { pos++; break; }
        var pat = parsePrimary();
        var body = parseScriptBlock();
        cases.push({ pattern: pat, body: body });
      }
      return { type: "switch", val: val, cases: cases, regex: regex, wildcard: wildcard };
    }

    function parseTry() {
      pos++;
      var tryB = parseScriptBlock();
      var catchB = null, finallyB = null;
      skipSep();
      if (peek() && peek().type === "WORD" && peek().value.toLowerCase() === "catch") {
        pos++;
        catchB = parseScriptBlock();
      }
      skipSep();
      if (peek() && peek().type === "WORD" && peek().value.toLowerCase() === "finally") {
        pos++;
        finallyB = parseScriptBlock();
      }
      return { type: "try", tryB: tryB, catchB: catchB, finallyB: finallyB };
    }

    function parseFunc() {
      pos++; // function
      var name = tokens[pos++].value;
      var args = [];
      if (peek() && peek().type === "SYM" && peek().value === "(") {
        pos++;
        while (peek() && !(peek().type === "SYM" && peek().value === ")")) {
          if (peek().type === "VAR") args.push(tokens[pos].value);
          pos++;
        }
        if (peek() && peek().type === "SYM" && peek().value === ")") pos++;
      }
      skipSep();
      var body = parseScriptBlock();
      return { type: "func", name: name, args: args, body: body };
    }

    function parseParamDecl() {
      if (peek() && peek().type === "SYM" && peek().value === "(") pos++;
      var params = [];
      while (pos < tokens.length) {
        skipSep();
        if (peek() && peek().type === "SYM" && peek().value === ")") { pos++; break; }
        if (peek() && peek().type === "SYM" && peek().value === ",") { pos++; continue; }
        var isMandatory = false, valueFromPipe = false;
        while (peek() && peek().type === "SYM" && peek().value === "[") {
          var bStart = pos;
          var attrText = "";
          var depth = 0;
          while (pos < tokens.length) {
            var tk = tokens[pos++];
            attrText += tk.value;
            if (tk.type === "SYM" && tk.value === "[") depth++;
            else if (tk.type === "SYM" && tk.value === "]") { depth--; if (depth === 0) break; }
          }
          if (/Mandatory\s*=?\s*\$true|Mandatory\b/i.test(attrText)) isMandatory = true;
          if (/ValueFromPipeline/i.test(attrText)) valueFromPipe = true;
        }
        if (peek() && peek().type === "VAR") {
          var pname = tokens[pos++].value.replace(/^\$/, "");
          var def = undefined;
          if (peek() && peek().type === "SYM" && peek().value === "=") {
            pos++;
            def = parseExpr();
          }
          params.push({ name: pname, mandatory: isMandatory, fromPipe: valueFromPipe, def: def });
        } else pos++;
      }
      return { type: "param", params: params };
    }

    function parsePipeline() {
      var stages = [parsePipelineElement()];
      while (peek() && peek().type === "SYM" && peek().value === "|") {
        pos++;
        skipSep();
        stages.push(parsePipelineElement());
      }
      return stages.length === 1 ? stages[0] : { type: "pipeline", stages: stages };
    }

    function looksLikeCommand() {
      var t = peek();
      if (!t || t.type !== "WORD") return false;
      var nx = peek(1);
      if (nx && nx.type === "SYM" && (nx.value === "::" || nx.value === "(")) return false;
      // If followed by operator or separator, bare WORD could still be 0-arg cmdlet like pwd/ls/Get-Process
      var low = t.value.toLowerCase();
      if (ALIASES[low] || /^[a-z]+-[a-z]+$/i.test(t.value) || funcs[low]) return true;
      if (nx && (nx.type === "PARAM" || nx.type === "WORD" || nx.type === "DSTR" || nx.type === "SSTR" || nx.type === "VAR" || nx.type === "NUM" || (nx.type === "SYM" && nx.value === "{"))) {
        return true;
      }
      return false;
    }

    function parsePipelineElement() {
      if (looksLikeCommand()) return parseCommand();
      return parseExpr();
    }

    function parseCommand() {
      var cmd = tokens[pos++].value;
      var args = [];
      while (peek()) {
        var t = peek();
        if (t.type === "SEP") break;
        if (t.type === "SYM" && (t.value === "|" || t.value === "}" || t.value === ")" || t.value === ">" || t.value === ">>")) break;
        if (t.type === "PARAM") {
          var pname = tokens[pos++].value;
          args.push({ kind: "param", name: pname });
        } else if (t.type === "SYM" && t.value === ",") {
          // Comma-separated list passed as single array arg to command
          pos++;
          var prev = args.pop();
          var next = parsePrimary();
          if (prev && prev.kind === "argList") {
            prev.items.push(next);
            args.push(prev);
          } else {
            args.push({ kind: "argList", items: [prev ? prev.expr : { type: "lit", val: null }, next] });
          }
        } else {
          // If it's a bare word in command position (like a file path logs/app.log or property name Length), treat as literal string unless it starts with $, (, @, {, or [
          if (t.type === "WORD" && (!peek(1) || peek(1).type !== "SYM" || peek(1).value !== "(")) {
            pos++;
            args.push({ kind: "expr", expr: { type: "lit", val: t.value } });
          } else {
            args.push({ kind: "expr", expr: parseUnary() });
          }
        }
      }
      return { type: "cmd", name: cmd, args: args };
    }

    function parseExpr() { return parseComma(); }

    function parseComma() {
      var first = parseLogical();
      if (!(peek() && peek().type === "SYM" && peek().value === ",")) return first;
      var items = [first];
      while (peek() && peek().type === "SYM" && peek().value === ",") {
        pos++;
        skipSep();
        items.push(parseLogical());
      }
      return { type: "array", items: items };
    }

    function parseLogical() {
      var left = parseComparison();
      while (peek() && peek().type === "OP" && (peek().value === "-and" || peek().value === "-or" || peek().value === "-xor")) {
        var op = tokens[pos++].value;
        var right = parseComparison();
        left = { type: "binop", op: op, left: left, right: right };
      }
      return left;
    }

    function parseComparison() {
      var left = parseAdd();
      while (peek() && peek().type === "OP") {
        var op = tokens[pos++].value;
        var right = parseAdd();
        left = { type: "binop", op: op, left: left, right: right };
      }
      return left;
    }

    function parseAdd() {
      var left = parseMul();
      while (peek() && peek().type === "SYM" && (peek().value === "+" || peek().value === "-")) {
        var op = tokens[pos++].value;
        var right = parseMul();
        left = { type: "binop", op: op, left: left, right: right };
      }
      return left;
    }

    function parseMul() {
      var left = parseRange();
      while (peek() && peek().type === "SYM" && (peek().value === "*" || peek().value === "/" || peek().value === "%")) {
        var op = tokens[pos++].value;
        var right = parseRange();
        left = { type: "binop", op: op, left: left, right: right };
      }
      return left;
    }

    function parseRange() {
      var left = parseUnary();
      if (peek() && peek().type === "SYM" && peek().value === "..") {
        pos++;
        var right = parseUnary();
        return { type: "range", left: left, right: right };
      }
      return left;
    }

    function parseUnary() {
      var t = peek();
      if (t && ((t.type === "OP" && t.value === "-not") || (t.type === "SYM" && t.value === "!"))) {
        pos++;
        return { type: "not", expr: parseUnary() };
      }
      if (t && t.type === "SYM" && t.value === "-") {
        pos++;
        return { type: "neg", expr: parseUnary() };
      }
      if (t && t.type === "SYM" && t.value === "[") {
        pos++;
        var typeName = tokens[pos++].value;
        if (peek() && peek().type === "SYM" && peek().value === "]") pos++;
        if (peek() && peek().type === "SYM" && peek().value === "::") {
          pos++;
          var mname = tokens[pos++].value;
          var margs = parseCallArgs();
          return parsePostfix({ type: "staticCall", typeName: typeName, method: mname, args: margs });
        }
        return { type: "cast", typeName: typeName, expr: parseUnary() };
      }
      return parsePostfix(parsePrimary());
    }

    function parseCallArgs() {
      if (!(peek() && peek().type === "SYM" && peek().value === "(")) return [];
      pos++;
      var args = [];
      while (peek() && !(peek().type === "SYM" && peek().value === ")")) {
        args.push(parseLogical());
        if (peek() && peek().type === "SYM" && peek().value === ",") pos++;
      }
      if (peek() && peek().type === "SYM" && peek().value === ")") pos++;
      return args;
    }

    function parsePostfix(base) {
      while (peek()) {
        var t = peek();
        if (t.type === "SYM" && t.value === ".") {
          pos++;
          var prop = tokens[pos++].value;
          if (peek() && peek().type === "SYM" && peek().value === "(") {
            base = { type: "method", obj: base, name: prop, args: parseCallArgs() };
          } else {
            base = { type: "prop", obj: base, name: prop };
          }
          continue;
        }
        if (t.type === "SYM" && t.value === "[") {
          pos++;
          var idx = parseLogical();
          if (peek() && peek().type === "SYM" && peek().value === "]") pos++;
          base = { type: "index", obj: base, idx: idx };
          continue;
        }
        if (t.type === "SYM" && (t.value === "++" || t.value === "--")) {
          pos++;
          base = { type: "incdec", obj: base, op: t.value };
          continue;
        }
        break;
      }
      return base;
    }

    function parsePrimary() {
      var t = peek();
      if (!t) return { type: "lit", val: null };
      if (t.type === "NUM" || t.type === "SSTR") { pos++; return { type: "lit", val: t.value }; }
      if (t.type === "DSTR") { pos++; return { type: "dstr", raw: t.value }; }
      if (t.type === "VAR") { pos++; return { type: "var", name: t.value }; }
      if (t.type === "SYM" && t.value === "@{") {
        pos++;
        var entries = [];
        while (pos < tokens.length) {
          skipSep();
          if (peek() && peek().type === "SYM" && peek().value === "}") { pos++; break; }
          var k = tokens[pos++].value;
          if (peek() && peek().type === "SYM" && peek().value === "=") pos++;
          var v = parsePipeline();
          entries.push({ key: k, expr: v });
        }
        return { type: "hash", entries: entries };
      }
      if (t.type === "SYM" && t.value === "@(") {
        pos++;
        var stmts = parseStmtList([")"]);
        if (peek() && peek().type === "SYM" && peek().value === ")") pos++;
        return { type: "subarray", stmts: stmts };
      }
      if (t.type === "SYM" && t.value === "$(") {
        pos++;
        var subStmts = parseStmtList([")"]);
        if (peek() && peek().type === "SYM" && peek().value === ")") pos++;
        return { type: "subexpr", stmts: subStmts };
      }
      if (t.type === "SYM" && t.value === "(") {
        pos++;
        var inner = parsePipeline();
        if (peek() && peek().type === "SYM" && peek().value === ")") pos++;
        return inner;
      }
      if (t.type === "SYM" && t.value === "{") {
        return { type: "scriptblock", stmts: parseScriptBlock() };
      }
      if (t.type === "WORD") { pos++; return { type: "lit", val: t.value }; }
      pos++;
      return { type: "lit", val: t.value };
    }

    function interpolateString(raw) {
      var out = "";
      for (var i = 0; i < raw.length; i++) {
        var c = raw.charAt(i);
        if (c === "$" && raw.charAt(i + 1) === "(") {
          var d = 1, k = i + 2;
          while (k < raw.length && d > 0) {
            if (raw.charAt(k) === "(") d++;
            else if (raw.charAt(k) === ")") d--;
            k++;
          }
          var inner = raw.slice(i + 2, k - 1);
          var res = runNested(inner);
          out += res.map(fmtScalar).join(" ");
          i = k - 1;
          continue;
        }
        if (c === "$") {
          var m = /^([A-Za-z0-9_:]+)/.exec(raw.slice(i + 1));
          if (m) {
            out += fmtScalar(getVar(m[1]));
            i += m[1].length;
            continue;
          }
        }
        out += c;
      }
      return out;
    }

    function runNested(src) {
      var savedPos = pos, savedTokens = tokens;
      var savedItem = state.psItem;
      tokens = tokenize(src);
      pos = 0;
      var stmts = parseStmtList([]);
      var out = evalStmts(stmts);
      tokens = savedTokens;
      pos = savedPos;
      state.psItem = savedItem;
      return out;
    }

    function evalBlock(stmts) {
      var outs = evalStmts(stmts);
      return outs;
    }

    function evalStmts(stmts) {
      var out = [];
      for (var i = 0; i < stmts.length; i++) {
        if (exitCode !== null || returnSignal !== null || loopBreak || loopContinue) break;
        var res = evalStmt(stmts[i]);
        if (res && res.__emit) out = out.concat(res.__emit);
      }
      return out;
    }

    function evalStmt(st) {
      if (!st || st.type === "noop") return { __emit: [] };
      if (++steps > 10000) throw new Error("Maximum execution steps exceeded");
      if (st.type === "func") { funcs[st.name.toLowerCase()] = st; return { __emit: [] }; }
      if (st.type === "assign") {
        var val = evalExpr(st.rhs);
        var key = st.target.replace(/^\$/, "");
        if (st.op === "=") setVar(key, val);
        else if (st.op === "+=") {
          var cur = getVar(key);
          if (Array.isArray(cur)) setVar(key, cur.concat(Array.isArray(val) ? val : [val]));
          else if (typeof cur === "string" || typeof val === "string") setVar(key, String(cur || "") + String(val || ""));
          else setVar(key, Number(cur || 0) + Number(val || 0));
        } else if (st.op === "-=") setVar(key, Number(getVar(key) || 0) - Number(val || 0));
        return { __emit: [] };
      }
      if (st.type === "redir") {
        var items = evalExprAsList(st.expr);
        var dst = psPathToVfs(state.cwd, fmtScalar(evalExpr(st.target)));
        var tmp = [];
        flattenOutput(items, tmp);
        var txt = tmp.join("\n") + (tmp.length ? "\n" : "");
        if (st.op === ">") vfs.write(state.cwd, dst, txt);
        else vfs.append(state.cwd, dst, txt);
        return { __emit: [] };
      }
      if (st.type === "if") {
        for (var b = 0; b < st.branches.length; b++) {
          if (isTruthy(evalExpr(st.branches[b].cond))) return { __emit: evalStmts(st.branches[b].body) };
        }
        return { __emit: st.elseBody ? evalStmts(st.elseBody) : [] };
      }
      if (st.type === "foreach") {
        var itemsF = evalExprAsList(st.list);
        var outF = [];
        for (var fi = 0; fi < itemsF.length; fi++) {
          setVar(st.varName, itemsF[fi]);
          outF = outF.concat(evalStmts(st.body));
          if (loopBreak) { loopBreak = false; break; }
          if (loopContinue) { loopContinue = false; continue; }
          if (exitCode !== null || returnSignal !== null) break;
        }
        return { __emit: outF };
      }
      if (st.type === "for") {
        evalStmt(st.init);
        var outFor = [], guard = 0;
        while (guard++ < 1000 && isTruthy(evalExpr(st.cond))) {
          outFor = outFor.concat(evalStmts(st.body));
          if (loopBreak) { loopBreak = false; break; }
          if (loopContinue) loopContinue = false;
          if (exitCode !== null || returnSignal !== null) break;
          evalStmt(st.step);
        }
        return { __emit: outFor };
      }
      if (st.type === "while") {
        var outW = [], gW = 0;
        while (gW++ < 1000 && isTruthy(evalExpr(st.cond))) {
          outW = outW.concat(evalStmts(st.body));
          if (loopBreak) { loopBreak = false; break; }
          if (loopContinue) loopContinue = false;
          if (exitCode !== null || returnSignal !== null) break;
        }
        return { __emit: outW };
      }
      if (st.type === "switch") {
        var sv = evalExpr(st.val);
        var outSw = [];
        var matched = false;
        var defCase = null;
        for (var ci = 0; ci < st.cases.length; ci++) {
          var c = st.cases[ci];
          var patV = evalExpr(c.pattern);
          if (String(patV).toLowerCase() === "default") { defCase = c; continue; }
          var hit = st.regex ? new RegExp(String(patV), "i").test(String(sv))
            : st.wildcard ? psWildcardToRegex(String(patV)).test(String(sv))
            : String(sv).toLowerCase() === String(patV).toLowerCase();
          if (hit) { matched = true; outSw = outSw.concat(evalStmts(c.body)); }
        }
        if (!matched && defCase) outSw = outSw.concat(evalStmts(defCase.body));
        return { __emit: outSw };
      }
      if (st.type === "try") {
        var outTry = [];
        try { outTry = evalStmts(st.tryB); }
        catch (err) {
          setVar("_", psObject({ Exception: psObject({ Message: err && err.message ? err.message : String(err) }) }));
          if (st.catchB) outTry = evalStmts(st.catchB);
        } finally {
          if (st.finallyB) outTry = outTry.concat(evalStmts(st.finallyB));
        }
        return { __emit: outTry };
      }
      if (st.type === "throw") { throw new Error(st.expr ? fmtScalar(evalExpr(st.expr)) : "ScriptHalted"); }
      if (st.type === "return") { returnSignal = st.expr ? evalExpr(st.expr) : null; return { __emit: [] }; }
      if (st.type === "break") { loopBreak = true; return { __emit: [] }; }
      if (st.type === "continue") { loopContinue = true; return { __emit: [] }; }
      if (st.type === "exit") { exitCode = st.expr ? Number(evalExpr(st.expr)) : 0; return { __emit: [] }; }
      if (st.type === "exprStmt") {
        var valE = evalExprAsList(st.expr);
        return { __emit: valE };
      }
      if (st.type === "block") return { __emit: evalStmts(st.stmts) };
      if (st.type === "param") return { __emit: [] };
      return { __emit: [] };
    }

    function isTruthy(v) {
      if (v === null || v === undefined || v === false || v === 0 || v === "") return false;
      if (Array.isArray(v)) return v.length > 0;
      return true;
    }

    function evalExprAsList(node) {
      if (node.type === "pipeline") {
        var stream = evalExprAsList(node.stages[0]);
        for (var i = 1; i < node.stages.length; i++) {
          stream = runPipelineStage(node.stages[i], stream);
        }
        return stream;
      }
      if (node.type === "cmd") return runCmd(node.name, node.args, null);
      var v = evalExpr(node);
      if (v === undefined || v === null) return [];
      return Array.isArray(v) ? v : [v];
    }

    function evalExpr(node) {
      if (!node) return null;
      if (node.type === "lit") return node.val;
      if (node.type === "dstr") return interpolateString(node.raw);
      if (node.type === "var") return getVar(node.name);
      if (node.type === "array") {
        var arr = [];
        node.items.forEach(function (it) { arr.push(evalExpr(it)); });
        return arr;
      }
      if (node.type === "subarray") {
        var resSub = evalStmts(node.stmts);
        return resSub;
      }
      if (node.type === "subexpr") {
        var resE = evalStmts(node.stmts);
        return resE.length <= 1 ? (resE[0] !== undefined ? resE[0] : null) : resE;
      }
      if (node.type === "scriptblock") return { __psBlock: true, stmts: node.stmts };
      if (node.type === "hash") {
        var map = {};
        node.entries.forEach(function (e) { map[e.key] = evalExpr(e.expr); });
        return { __psHash: true, map: map };
      }
      if (node.type === "cast") {
        var tn = node.typeName.toLowerCase();
        var v = evalExpr(node.expr);
        if (tn === "pscustomobject" && isHash(v)) {
          var po = psObject();
          Object.keys(v.map).forEach(function (k) { po.__order.push(k); po.props[k] = v.map[k]; });
          return po;
        }
        if (tn === "int") return parseInt(v, 10) || 0;
        if (tn === "double" || tn === "float") return parseFloat(v) || 0;
        if (tn === "string") return fmtScalar(v);
        if (tn === "bool") return isTruthy(v);
        if (tn === "array") return Array.isArray(v) ? v : [v];
        return v;
      }
      if (node.type === "staticCall") {
        var stn = node.typeName.toLowerCase();
        var sm = node.method.toLowerCase();
        var sargs = node.args.map(evalExpr);
        if (stn === "string" && sm === "join") return (Array.isArray(sargs[1]) ? sargs[1] : [sargs[1]]).map(fmtScalar).join(String(sargs[0]));
        if (stn === "math" && sm === "round") return Number(Number(sargs[0]).toFixed(sargs[1] || 0));
        if (stn === "math" && sm === "max") return Math.max(Number(sargs[0]), Number(sargs[1]));
        if (stn === "math" && sm === "min") return Math.min(Number(sargs[0]), Number(sargs[1]));
        if (stn === "io.path" && sm === "combine") return sargs.join("\\");
        return null;
      }
      if (node.type === "range") {
        var a = Number(evalExpr(node.left)), b = Number(evalExpr(node.right)), step = a <= b ? 1 : -1;
        var rng = [];
        for (var n = a; step > 0 ? n <= b : n >= b; n += step) rng.push(n);
        return rng;
      }
      if (node.type === "not") return !isTruthy(evalExpr(node.expr));
      if (node.type === "neg") return -Number(evalExpr(node.expr));
      if (node.type === "incdec") {
        if (node.obj.type === "var") {
          var curN = Number(getVar(node.obj.name) || 0);
          var nx = node.op === "++" ? curN + 1 : curN - 1;
          setVar(node.obj.name, nx);
          return curN;
        }
        return 0;
      }
      if (node.type === "prop") return getProp(evalExpr(node.obj), node.name);
      if (node.type === "index") {
        var base = evalExpr(node.obj);
        var idx = evalExpr(node.idx);
        if (isHash(base)) return getProp(base, String(idx));
        if (Array.isArray(base)) {
          if (Array.isArray(idx)) return idx.map(function (i) { return base[i < 0 ? base.length + i : i]; });
          var ni = Number(idx);
          return base[ni < 0 ? base.length + ni : ni];
        }
        return undefined;
      }
      if (node.type === "method") {
        var obj = evalExpr(node.obj);
        var mname = node.name.toLowerCase();
        var margs = node.args.map(evalExpr);
        if (typeof obj === "string") {
          if (mname === "toupper") return obj.toUpperCase();
          if (mname === "tolower") return obj.toLowerCase();
          if (mname === "trim") return obj.trim();
          if (mname === "split") return obj.split(String(margs[0]));
          if (mname === "replace") return obj.split(String(margs[0])).join(String(margs[1]));
          if (mname === "contains") return obj.indexOf(String(margs[0])) !== -1;
          if (mname === "startswith") return obj.indexOf(String(margs[0])) === 0;
          if (mname === "endswith") { var s = String(margs[0]); return obj.slice(-s.length) === s; }
          if (mname === "substring") return margs.length > 1 ? obj.substr(margs[0], margs[1]) : obj.slice(margs[0]);
        }
        if (isHash(obj) && mname === "containskey") return Object.keys(obj.map).some(function (k) { return k.toLowerCase() === String(margs[0]).toLowerCase(); });
        return undefined;
      }
      if (node.type === "binop") {
        var lv = evalExpr(node.left);
        if (node.op === "-and") return isTruthy(lv) && isTruthy(evalExpr(node.right));
        if (node.op === "-or") return isTruthy(lv) || isTruthy(evalExpr(node.right));
        var rv = evalExpr(node.right);
        var op = node.op;
        if (op === "+") {
          if (Array.isArray(lv)) return lv.concat(Array.isArray(rv) ? rv : [rv]);
          if (typeof lv === "string" || typeof rv === "string") return fmtScalar(lv) + fmtScalar(rv);
          return Number(lv) + Number(rv);
        }
        if (op === "-") return Number(lv) - Number(rv);
        if (op === "*") return typeof lv === "string" ? lv.repeat(Number(rv)) : Number(lv) * Number(rv);
        if (op === "/") return Number(lv) / Number(rv);
        if (op === "%") return Number(lv) % Number(rv);
        if (op === "-eq") return eqVal(lv, rv);
        if (op === "-ne") return !eqVal(lv, rv);
        if (op === "-gt") return Number(lv) > Number(rv);
        if (op === "-ge") return Number(lv) >= Number(rv);
        if (op === "-lt") return Number(lv) < Number(rv);
        if (op === "-le") return Number(lv) <= Number(rv);
        if (op === "-like") return psWildcardToRegex(String(rv)).test(String(lv));
        if (op === "-notlike") return !psWildcardToRegex(String(rv)).test(String(lv));
        if (op === "-match") return new RegExp(String(rv), "i").test(String(lv));
        if (op === "-notmatch") return !new RegExp(String(rv), "i").test(String(lv));
        if (op === "-contains") return Array.isArray(lv) && lv.some(function (x) { return eqVal(x, rv); });
        if (op === "-notcontains") return !(Array.isArray(lv) && lv.some(function (x) { return eqVal(x, rv); }));
        if (op === "-in") return Array.isArray(rv) && rv.some(function (x) { return eqVal(lv, x); });
        if (op === "-notin") return !(Array.isArray(rv) && rv.some(function (x) { return eqVal(lv, x); }));
        if (op === "-join") return (Array.isArray(lv) ? lv : [lv]).map(fmtScalar).join(String(rv));
        if (op === "-split") return String(lv).split(new RegExp(String(rv), "i"));
        if (op === "-replace") {
          var pat = Array.isArray(rv) ? rv[0] : rv;
          var rep = Array.isArray(rv) ? (rv[1] || "") : "";
          return String(lv).replace(new RegExp(String(pat), "gi"), String(rep));
        }
        if (op === "-f") {
          var fargs = Array.isArray(rv) ? rv : [rv];
          return String(lv).replace(/\{(\d+)(?::([^}]+))?\}/g, function (_, idxF, fmt) {
            var valF = fargs[Number(idxF)];
            if (fmt && /^N(\d*)$/i.test(fmt)) return Number(valF).toFixed(Number(fmt.slice(1) || 2));
            return fmtScalar(valF);
          });
        }
      }
      if (node.type === "pipeline" || node.type === "cmd") {
        var items = evalExprAsList(node);
        return items.length === 0 ? null : items.length === 1 ? items[0] : items;
      }
      return null;
    }

    function eqVal(a, b) {
      if (typeof a === "string" && typeof b === "string") return a.toLowerCase() === b.toLowerCase();
      return a === b;
    }

    function runPipelineStage(stageNode, inputStream) {
      if (stageNode.type === "cmd") return runCmd(stageNode.name, stageNode.args, inputStream);
      return inputStream;
    }

    function bindArgs(rawArgs, paramSpecs) {
      var named = {}, flags = {}, posList = [];
      for (var i = 0; i < rawArgs.length; i++) {
        var a = rawArgs[i];
        if (a.kind === "param") {
          var key = a.name.slice(1).toLowerCase();
          var matched = paramSpecs ? paramSpecs.find(function (s) { return s.name.toLowerCase().indexOf(key) === 0; }) : null;
          var canon = matched ? matched.name : a.name.slice(1);
          if (matched && matched.switch) {
            flags[canon] = true;
          } else if (i + 1 < rawArgs.length && rawArgs[i + 1].kind !== "param") {
            var nx = rawArgs[++i];
            named[canon] = nx.kind === "argList" ? nx.items.map(evalExpr) : evalExpr(nx.expr);
          } else {
            flags[canon] = true;
          }
        } else if (a.kind === "argList") {
          posList.push(a.items.map(evalExpr));
        } else {
          posList.push(evalExpr(a.expr));
        }
      }
      return { named: named, flags: flags, pos: posList };
    }

    function pickParam(bound, name, posIdx, fallback) {
      var lk = name.toLowerCase();
      var k = Object.keys(bound.named).find(function (x) { return x.toLowerCase() === lk; });
      if (k !== undefined) return bound.named[k];
      if (posIdx !== undefined && bound.pos[posIdx] !== undefined) return bound.pos[posIdx];
      return fallback;
    }
    function hasFlag(bound, name) {
      var lk = name.toLowerCase();
      return Object.keys(bound.flags).some(function (x) { return x.toLowerCase() === lk; }) ||
             Object.keys(bound.named).some(function (x) { return x.toLowerCase() === lk && isTruthy(bound.named[x]); });
    }

    function runCmd(rawName, rawArgs, pipeIn) {
      var canonical = ALIASES[rawName.toLowerCase()] || rawName;
      var low = canonical.toLowerCase();

      // User function invocation
      if (funcs[low]) {
        var fn = funcs[low];
        var savedVars = Object.assign({}, vars);
        var bFn = bindArgs(rawArgs);
        // Inspect param() block inside function if present
        var paramStmt = fn.body.find(function (s) { return s.type === "param"; });
        var pSpecs = paramStmt ? paramStmt.params : fn.args.map(function (a) { return { name: a.replace(/^\$/, ""), mandatory: false }; });
        pSpecs.forEach(function (ps, idxP) {
          var v = pickParam(bFn, ps.name, idxP, undefined);
          if (v === undefined && ps.def) v = evalExpr(ps.def);
          if (v === undefined && ps.mandatory) throw new Error("Missing mandatory parameter: -" + ps.name);
          vars[ps.name] = v;
        });
        var beginB = fn.body.find(function (s) { return s.type === "block" && s.kind === "begin"; });
        var procB = fn.body.find(function (s) { return s.type === "block" && s.kind === "process"; });
        var endB = fn.body.find(function (s) { return s.type === "block" && s.kind === "end"; });
        var resFn = [];
        returnSignal = null;
        if (procB && pipeIn) {
          if (beginB) resFn = resFn.concat(evalStmts(beginB.stmts));
          pipeIn.forEach(function (item) {
            state.psItem = item;
            pSpecs.forEach(function (ps) { if (ps.fromPipe && vars[ps.name] === undefined) vars[ps.name] = item; });
            resFn = resFn.concat(evalStmts(procB.stmts));
          });
          if (endB) resFn = resFn.concat(evalStmts(endB.stmts));
        } else {
          resFn = evalStmts(fn.body);
          if (returnSignal !== null) { resFn = Array.isArray(returnSignal) ? returnSignal : [returnSignal]; returnSignal = null; }
        }
        vars = savedVars;
        return resFn;
      }

      if (low === "write-output") {
        var b = bindArgs(rawArgs);
        if (pipeIn && !b.pos.length) return pipeIn;
        var out = [];
        b.pos.forEach(function (v) { if (Array.isArray(v)) out = out.concat(v); else out.push(v); });
        return out;
      }
      if (low === "write-host") {
        var bh = bindArgs(rawArgs);
        var vals = bh.pos.length ? bh.pos : (pipeIn || []);
        if (!silent) logs.push(vals.map(fmtScalar).join(" "));
        return [];
      }
      if (low === "write-warning" || low === "write-error") {
        var bw = bindArgs(rawArgs);
        var prefix = low === "write-warning" ? "WARNING: " : "ERROR: ";
        if (!silent) logs.push(prefix + bw.pos.map(fmtScalar).join(" "));
        return [];
      }
      if (low === "get-location") {
        return [psObject({ Path: vfsToPsPath(state.cwd) })];
      }
      if (low === "set-location") {
        var bsl = bindArgs(rawArgs, [{ name: "Path" }]);
        var p = psPathToVfs(state.cwd, String(pickParam(bsl, "Path", 0, "/home/dev")));
        if (!vfs.isDir(state.cwd, p)) throw new Error("Cannot find path '" + p + "' because it does not exist.");
        state.cwd = vfs.resolve(state.cwd, p);
        return [];
      }
      if (low === "test-path") {
        var btp = bindArgs(rawArgs, [{ name: "Path" }]);
        var tp = psPathToVfs(state.cwd, String(pickParam(btp, "Path", 0, ".")));
        return [vfs.exists(state.cwd, tp)];
      }
      if (low === "join-path") {
        var bjp = bindArgs(rawArgs, [{ name: "Path" }, { name: "ChildPath" }]);
        var p1 = String(pickParam(bjp, "Path", 0, "")).replace(/[\\/]+$/, "");
        var p2 = String(pickParam(bjp, "ChildPath", 1, "")).replace(/^[\\/]+/, "");
        return [p1 + "\\" + p2];
      }
      if (low === "split-path") {
        var bsp = bindArgs(rawArgs, [{ name: "Path" }, { name: "Leaf", switch: true }, { name: "Parent", switch: true }]);
        var sp = String(pickParam(bsp, "Path", 0, ""));
        var norm = sp.replace(/\\/g, "/");
        return [hasFlag(bsp, "Leaf") ? vfs.baseOf(norm) : vfs.parentOf(norm).replace(/\//g, "\\")];
      }
      if (low === "get-childitem") {
        var bg = bindArgs(rawArgs, [{ name: "Path" }, { name: "Filter" }, { name: "Recurse", switch: true }, { name: "File", switch: true }, { name: "Directory", switch: true }]);
        var target = psPathToVfs(state.cwd, String(pickParam(bg, "Path", 0, ".")));
        var filter = pickParam(bg, "Filter", 1, null);
        var recurse = hasFlag(bg, "Recurse");
        var onlyFile = hasFlag(bg, "File");
        var onlyDir = hasFlag(bg, "Directory");
        var rxF = filter ? psWildcardToRegex(String(filter)) : null;
        var absBase = vfs.resolve(state.cwd, target);
        if (!vfs.exists(state.cwd, absBase)) return [];
        var items = [];
        var snap = vfs.snapshotNodes();
        var prefix = absBase === "/" ? "/" : absBase + "/";
        Object.keys(snap).sort().forEach(function (abs) {
          if (abs === absBase || abs.indexOf(prefix) !== 0) return;
          var rel = abs.slice(prefix.length);
          if (!recurse && rel.indexOf("/") !== -1) return;
          var nd = snap[abs];
          if (onlyFile && nd.type !== "file") return;
          if (onlyDir && nd.type !== "dir") return;
          var bn = vfs.baseOf(abs);
          if (rxF && !rxF.test(bn)) return;
          items.push(psObject({
            Name: bn,
            FullName: vfsToPsPath(abs),
            Length: nd.type === "file" ? nd.content.length : 0,
            PSIsContainer: nd.type === "dir",
            Extension: bn.indexOf(".") !== -1 ? bn.slice(bn.lastIndexOf(".")) : "",
            Mode: nd.type === "dir" ? "d-----" : "-a----",
          }));
        });
        return items;
      }
      if (low === "new-item") {
        var bni = bindArgs(rawArgs, [{ name: "Path" }, { name: "ItemType" }, { name: "Value" }, { name: "Force", switch: true }]);
        var np = psPathToVfs(state.cwd, String(pickParam(bni, "Path", 0, "")));
        var itype = String(pickParam(bni, "ItemType", undefined, "File")).toLowerCase();
        var valN = String(pickParam(bni, "Value", undefined, ""));
        if (itype === "directory") vfs.mkdir(state.cwd, np, true);
        else vfs.write(state.cwd, np, valN);
        return [psObject({ Name: vfs.baseOf(np), FullName: vfsToPsPath(vfs.norm(state.cwd, np)) })];
      }
      if (low === "get-content") {
        var bgc = bindArgs(rawArgs, [{ name: "Path" }, { name: "TotalCount" }, { name: "Tail" }, { name: "Raw", switch: true }]);
        var gp = psPathToVfs(state.cwd, String(pickParam(bgc, "Path", 0, "")));
        var rawTxt = vfs.read(state.cwd, gp);
        if (rawTxt === null) throw new Error("Cannot find path '" + gp + "' because it does not exist.");
        if (hasFlag(bgc, "Raw")) return [rawTxt];
        var lines = rawTxt.replace(/\n$/, "").split("\n");
        var total = pickParam(bgc, "TotalCount", undefined, null);
        var tail = pickParam(bgc, "Tail", undefined, null);
        if (total !== null) lines = lines.slice(0, Number(total));
        if (tail !== null) lines = lines.slice(-Number(tail));
        return lines;
      }
      if (low === "set-content" || low === "add-content" || low === "out-file") {
        var bsc = bindArgs(rawArgs, [{ name: "Path" }, { name: "Value" }, { name: "FilePath" }, { name: "InputObject" }, { name: "Append", switch: true }]);
        var dstP = psPathToVfs(state.cwd, String(pickParam(bsc, low === "out-file" ? "FilePath" : "Path", 0, "")));
        var contentVals = pipeIn && pipeIn.length ? pipeIn : (pickParam(bsc, "Value", 1, pickParam(bsc, "InputObject", 1, "")) );
        var listV = Array.isArray(contentVals) ? contentVals : [contentVals];
        var txtOut = listV.map(fmtScalar).join("\n") + "\n";
        if (low === "add-content" || hasFlag(bsc, "Append")) vfs.append(state.cwd, dstP, txtOut);
        else vfs.write(state.cwd, dstP, txtOut);
        return [];
      }
      if (low === "remove-item") {
        var bri = bindArgs(rawArgs, [{ name: "Path" }, { name: "Recurse", switch: true }]);
        vfs.remove(state.cwd, psPathToVfs(state.cwd, String(pickParam(bri, "Path", 0, ""))), hasFlag(bri, "Recurse") || true);
        return [];
      }
      if (low === "copy-item" || low === "move-item") {
        var bcm = bindArgs(rawArgs, [{ name: "Path" }, { name: "Destination" }, { name: "Recurse", switch: true }]);
        var sP = psPathToVfs(state.cwd, String(pickParam(bcm, "Path", 0, "")));
        var dP = psPathToVfs(state.cwd, String(pickParam(bcm, "Destination", 1, "")));
        vfs.copy(state.cwd, sP, dP, true);
        if (low === "move-item") vfs.remove(state.cwd, sP, true);
        return [];
      }
      if (low === "where-object") {
        var input = pipeIn || [];
        var bw = bindArgs(rawArgs, [{ name: "FilterScript" }, { name: "Property" }]);
        if (bw.pos[0] && bw.pos[0].__psBlock) {
          var blk = bw.pos[0];
          return input.filter(function (item) {
            state.psItem = item;
            var res = evalStmts(blk.stmts);
            return res.length ? isTruthy(res[res.length - 1]) : false;
          });
        }
        // Simplified syntax: Where-Object Status -eq "Running"
        var propName = String(bw.pos[0] || "");
        var opSym = rawArgs[1] && rawArgs[1].type === "OP" ? rawArgs[1].value : (rawArgs[1] && rawArgs[1].expr && rawArgs[1].expr.val) || "-eq";
        var targetV = bw.pos[2] !== undefined ? bw.pos[2] : bw.pos[1];
        return input.filter(function (item) {
          var pv = getProp(item, propName);
          if (opSym === "-gt") return Number(pv) > Number(targetV);
          if (opSym === "-lt") return Number(pv) < Number(targetV);
          if (opSym === "-like") return psWildcardToRegex(String(targetV)).test(String(pv));
          if (opSym === "-match") return new RegExp(String(targetV), "i").test(String(pv));
          if (opSym === "-ne") return !eqVal(pv, targetV);
          return eqVal(pv, targetV);
        });
      }
      if (low === "select-object") {
        var bs = bindArgs(rawArgs, [{ name: "Property" }, { name: "First" }, { name: "Last" }, { name: "Skip" }, { name: "ExpandProperty" }, { name: "Unique", switch: true }]);
        var list = (pipeIn || []).slice();
        if (hasFlag(bs, "Unique")) {
          var seenU = {};
          list = list.filter(function (x) { var k = JSON.stringify(toPlain(x)); if (seenU[k]) return false; seenU[k] = true; return true; });
        }
        var skip = pickParam(bs, "Skip", undefined, null);
        if (skip !== null) list = list.slice(Number(skip));
        var first = pickParam(bs, "First", undefined, null);
        if (first !== null) list = list.slice(0, Number(first));
        var last = pickParam(bs, "Last", undefined, null);
        if (last !== null) list = list.slice(-Number(last));
        var expand = pickParam(bs, "ExpandProperty", undefined, null);
        if (expand) {
          var outEx = [];
          list.forEach(function (it) {
            var v = getProp(it, String(expand));
            if (Array.isArray(v)) outEx = outEx.concat(v); else outEx.push(v);
          });
          return outEx;
        }
        var propArg = pickParam(bs, "Property", 0, null);
        if (propArg) {
          var pSpecs = Array.isArray(propArg) ? propArg : [propArg];
          list = list.map(function (it) {
            var o = psObject();
            pSpecs.forEach(function (spec) {
              if (isHash(spec)) {
                var n = getProp(spec, "Name") || getProp(spec, "Label") || "Value";
                var eBlk = getProp(spec, "Expression");
                state.psItem = it;
                var val = eBlk && eBlk.__psBlock ? evalStmts(eBlk.stmts)[0] : eBlk;
                o.__order.push(String(n));
                o.props[String(n)] = val;
              } else {
                var pname = String(spec);
                o.__order.push(pname);
                o.props[pname] = getProp(it, pname);
              }
            });
            return o;
          });
        }
        return list;
      }
      if (low === "sort-object") {
        var bso = bindArgs(rawArgs, [{ name: "Property" }, { name: "Descending", switch: true }, { name: "Unique", switch: true }]);
        var sProp = pickParam(bso, "Property", 0, null);
        var desc = hasFlag(bso, "Descending");
        var arrS = (pipeIn || []).slice().sort(function (a, b) {
          var va = sProp ? getProp(a, String(sProp)) : a;
          var vb = sProp ? getProp(b, String(sProp)) : b;
          var c = (typeof va === "number" && typeof vb === "number") ? (va - vb) : (String(va) < String(vb) ? -1 : String(va) > String(vb) ? 1 : 0);
          return desc ? -c : c;
        });
        if (hasFlag(bso, "Unique")) {
          var seenS = {};
          arrS = arrS.filter(function (x) { var k = JSON.stringify(toPlain(x)); if (seenS[k]) return false; seenS[k] = true; return true; });
        }
        return arrS;
      }
      if (low === "foreach-object") {
        var bfe = bindArgs(rawArgs, [{ name: "Process" }, { name: "MemberName" }]);
        var proc = pickParam(bfe, "Process", 0, null);
        var outFe = [];
        (pipeIn || []).forEach(function (it) {
          state.psItem = it;
          if (proc && proc.__psBlock) outFe = outFe.concat(evalStmts(proc.stmts));
          else if (typeof proc === "string") outFe.push(getProp(it, proc));
        });
        return outFe;
      }
      if (low === "group-object") {
        var bgp = bindArgs(rawArgs, [{ name: "Property" }, { name: "NoElement", switch: true }]);
        var gp = pickParam(bgp, "Property", 0, null);
        var groups = {}, order = [];
        (pipeIn || []).forEach(function (it) {
          var key = String(gp ? getProp(it, String(gp)) : it);
          if (!groups[key]) { groups[key] = []; order.push(key); }
          groups[key].push(it);
        });
        return order.map(function (k) {
          return psObject({ Count: groups[k].length, Name: k, Group: groups[k] });
        });
      }
      if (low === "measure-object") {
        var bmo = bindArgs(rawArgs, [{ name: "Property" }, { name: "Sum", switch: true }, { name: "Average", switch: true }, { name: "Maximum", switch: true }, { name: "Minimum", switch: true }, { name: "Line", switch: true }, { name: "Word", switch: true }]);
        var mProp = pickParam(bmo, "Property", 0, null);
        var listM = pipeIn || [];
        if (hasFlag(bmo, "Line")) {
          return [psObject({ Lines: listM.length, Words: listM.join(" ").trim() ? listM.join(" ").trim().split(/\s+/).length : 0 })];
        }
        var nums = listM.map(function (it) { return Number(mProp ? getProp(it, String(mProp)) : it); }).filter(function (n) { return !isNaN(n); });
        var sum = nums.reduce(function (a, c) { return a + c; }, 0);
        var objM = psObject({ Count: listM.length, Property: mProp || "" });
        if (hasFlag(bmo, "Sum") || nums.length) { objM.__order.push("Sum"); objM.props.Sum = sum; }
        if (hasFlag(bmo, "Average")) { objM.__order.push("Average"); objM.props.Average = nums.length ? sum / nums.length : 0; }
        if (hasFlag(bmo, "Maximum")) { objM.__order.push("Maximum"); objM.props.Maximum = nums.length ? Math.max.apply(null, nums) : null; }
        if (hasFlag(bmo, "Minimum")) { objM.__order.push("Minimum"); objM.props.Minimum = nums.length ? Math.min.apply(null, nums) : null; }
        return [objM];
      }
      if (low === "select-string") {
        var bss = bindArgs(rawArgs, [{ name: "Pattern" }, { name: "Path" }, { name: "SimpleMatch", switch: true }, { name: "CaseSensitive", switch: true }]);
        var patS = String(pickParam(bss, "Pattern", 0, ""));
        var pathS = pickParam(bss, "Path", 1, null);
        var flags = hasFlag(bss, "CaseSensitive") ? "" : "i";
        var rxS = hasFlag(bss, "SimpleMatch") ? new RegExp(patS.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&"), flags) : new RegExp(patS, flags);
        var resS = [];
        if (pathS) {
          var ftxt = vfs.read(state.cwd, psPathToVfs(state.cwd, String(pathS))) || "";
          ftxt.replace(/\n$/, "").split("\n").forEach(function (ln, idxL) {
            if (rxS.test(ln)) resS.push(psObject({ Filename: vfs.baseOf(String(pathS)), LineNumber: idxL + 1, Line: ln, Pattern: patS }));
          });
        } else if (pipeIn) {
          pipeIn.forEach(function (ln, idxL) {
            var s = fmtScalar(ln);
            if (rxS.test(s)) resS.push(psObject({ LineNumber: idxL + 1, Line: s, Pattern: patS }));
          });
        }
        return resS;
      }
      if (low === "convertfrom-json") {
        var bcj = bindArgs(rawArgs, [{ name: "InputObject" }]);
        var rawJ = pipeIn ? pipeIn.map(fmtScalar).join("\n") : String(pickParam(bcj, "InputObject", 0, "{}"));
        var parsedJ = fromPlain(JSON.parse(rawJ));
        return Array.isArray(parsedJ) ? parsedJ : [parsedJ];
      }
      if (low === "convertto-json") {
        var bctj = bindArgs(rawArgs, [{ name: "InputObject" }, { name: "Compress", switch: true }]);
        var srcObj = pipeIn ? (pipeIn.length === 1 ? pipeIn[0] : pipeIn) : pickParam(bctj, "InputObject", 0, {});
        var plain = toPlain(srcObj);
        return [hasFlag(bctj, "Compress") ? JSON.stringify(plain) : JSON.stringify(plain, null, 2)];
      }
      if (low === "import-csv" || low === "convertfrom-csv") {
        var bcsv = bindArgs(rawArgs, [{ name: "Path" }, { name: "Delimiter" }]);
        var delim = String(pickParam(bcsv, "Delimiter", undefined, ","));
        var csvText = low === "import-csv"
          ? (vfs.read(state.cwd, psPathToVfs(state.cwd, String(pickParam(bcsv, "Path", 0, "")))) || "")
          : (pipeIn || []).map(fmtScalar).join("\n");
        var linesCsv = csvText.trim().split("\n").filter(Boolean);
        if (linesCsv.length < 2) return [];
        var headers = linesCsv[0].split(delim).map(function (h) { return h.trim().replace(/^"|"$/g, ""); });
        return linesCsv.slice(1).map(function (row) {
          var cells = row.split(delim).map(function (c) { return c.trim().replace(/^"|"$/g, ""); });
          var po = psObject();
          headers.forEach(function (h, i) { po.__order.push(h); po.props[h] = /^\d+(\.\d+)?$/.test(cells[i]) ? Number(cells[i]) : (cells[i] || ""); });
          return po;
        });
      }
      if (low === "export-csv" || low === "convertto-csv") {
        var bec = bindArgs(rawArgs, [{ name: "Path" }, { name: "NoTypeInformation", switch: true }]);
        var rowsE = pipeIn || [];
        if (!rowsE.length) return [];
        var colsE = isPsObj(rowsE[0]) ? rowsE[0].__order : Object.keys(toPlain(rowsE[0]));
        var csvOut = [colsE.join(",")].concat(rowsE.map(function (r) {
          return colsE.map(function (c) { return String(getProp(r, c) !== undefined ? getProp(r, c) : ""); }).join(",");
        })).join("\n") + "\n";
        if (low === "export-csv") {
          vfs.write(state.cwd, psPathToVfs(state.cwd, String(pickParam(bec, "Path", 0, "out.csv"))), csvOut);
          return [];
        }
        return [csvOut];
      }
      if (low === "get-process") {
        var bgpr = bindArgs(rawArgs, [{ name: "Name" }]);
        var np = pickParam(bgpr, "Name", 0, null);
        var procs = [
          psObject({ Id: 1012, ProcessName: "pwsh", CPU: 1.4, WorkingSet64: 64000000 }),
          psObject({ Id: 2048, ProcessName: "node", CPU: 12.8, WorkingSet64: 128000000 }),
          psObject({ Id: 3100, ProcessName: "dotnet", CPU: 8.5, WorkingSet64: 96000000 }),
          psObject({ Id: 4096, ProcessName: "postgres", CPU: 24.1, WorkingSet64: 256000000 }),
          psObject({ Id: 5120, ProcessName: "nginx", CPU: 3.2, WorkingSet64: 32000000 }),
        ];
        return np ? procs.filter(function (p) { return psWildcardToRegex(String(np)).test(p.props.ProcessName); }) : procs;
      }
      if (low === "get-service") {
        var bgsv = bindArgs(rawArgs, [{ name: "Name" }]);
        var ns = pickParam(bgsv, "Name", 0, null);
        var svcs = state.services;
        return ns ? svcs.filter(function (s) { return psWildcardToRegex(String(ns)).test(s.props.Name); }) : svcs;
      }
      if (low === "start-service" || low === "stop-service" || low === "restart-service") {
        var bsv = bindArgs(rawArgs, [{ name: "Name" }]);
        var sn = String(pickParam(bsv, "Name", 0, ""));
        var targets = pipeIn && pipeIn.length ? pipeIn : state.services.filter(function (s) { return psWildcardToRegex(sn).test(s.props.Name); });
        targets.forEach(function (s) { s.props.Status = low === "stop-service" ? "Stopped" : "Running"; });
        return [];
      }
      if (low === "get-date") {
        var bgd = bindArgs(rawArgs, [{ name: "Format" }]);
        var fmtD = pickParam(bgd, "Format", undefined, null);
        if (fmtD === "yyyy-MM-dd") return ["2026-12-06"];
        if (fmtD === "yyyy") return ["2026"];
        return ["Sunday, December 6, 2026 12:00:00 PM"];
      }
      if (low === "format-table" || low === "format-list") {
        var bft = bindArgs(rawArgs, [{ name: "Property" }]);
        var fProps = pickParam(bft, "Property", 0, null);
        var pArr = fProps ? (Array.isArray(fProps) ? fProps.map(String) : [String(fProps)]) : null;
        var itemsF = pipeIn || [];
        if (low === "format-table") return [{ __formattedLines: renderTable(itemsF, pArr) }];
        var lOut = [];
        itemsF.forEach(function (it) {
          var ks = pArr || (isPsObj(it) ? it.__order : []);
          ks.forEach(function (k) { lOut.push(k + " : " + fmtScalar(getProp(it, k))); });
          lOut.push("");
        });
        return [{ __formattedLines: lOut }];
      }
      if (low === "out-string") {
        var tmpO = [];
        flattenOutput(pipeIn || [], tmpO);
        return [tmpO.join("\n")];
      }
      if (low === "get-variable") {
        return Object.keys(vars).map(function (k) { return psObject({ Name: k, Value: vars[k] }); });
      }
      if (low === "set-variable") {
        var bsv2 = bindArgs(rawArgs, [{ name: "Name" }, { name: "Value" }]);
        setVar(String(pickParam(bsv2, "Name", 0, "")), pickParam(bsv2, "Value", 1, null));
        return [];
      }
      if (low === "get-command") {
        return Object.keys(ALIASES).concat(["Where-Object","Select-Object","Sort-Object","ForEach-Object","Get-ChildItem","Get-Content","ConvertFrom-Json","Import-Csv"]).map(function (n) {
          return psObject({ Name: n, CommandType: "Cmdlet" });
        });
      }

      throw new Error("The term '" + rawName + "' is not recognized as a cmdlet, function, or script.");
    }

    var tokensRoot = tokens;
    var rootStmts = parseStmtList([]);
    var outItems = evalStmts(rootStmts);
    flattenOutput(outItems, logs);
    return { logs: logs, exitCode: exitCode !== null ? exitCode : 0, error: null };
  }

  var setups = [];
  var workspaceFiles = [];
  var entryFile = null;
  inputFiles.forEach(function (f) {
    if (f.name === ".cq-setup.ps1") setups.push(f);
    else {
      if (!entryFile && /\.ps1$/.test(f.name) && f.name.indexOf(".cq-") !== 0) entryFile = f;
      workspaceFiles.push(f);
    }
  });
  if (!entryFile) entryFile = { name: "script.ps1", content: source || "" };

  var vfs = __cq_create_vfs("/workspace", workspaceFiles);
  var state = {
    cwd: "/workspace",
    env: { USERNAME: "dev", OS: "Windows_NT", PWSH_VERSION: "7.4" },
    vars: {},
    funcs: {},
    psItem: null,
    services: [
      psObject({ Name: "nginx", Status: "Running", DisplayName: "NGINX Web Server" }),
      psObject({ Name: "postgresql", Status: "Running", DisplayName: "PostgreSQL Database" }),
      psObject({ Name: "docker", Status: "Running", DisplayName: "Docker Engine" }),
      psObject({ Name: "redis", Status: "Stopped", DisplayName: "Redis Cache" }),
    ],
  };

  try {
    setups.forEach(function (s) { runSession(vfs, state, s.content, true); });
    var runRes = runSession(vfs, state, entryFile.content, false);
    var outJoined = runRes.logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return runRes.logs.slice(); },
      $out: function () { return outJoined; },
      $exit: function () { return runRes.exitCode; },
      $cwd: function () { return vfsToPsPath(state.cwd); },
      $var: function (n) {
        var k = Object.keys(state.vars).find(function (x) { return x.toLowerCase() === String(n).toLowerCase(); });
        return k !== undefined ? toPlain(state.vars[k]) : undefined;
      },
      $env: function (n) { return state.env[String(n).toUpperCase()]; },
      $file: function (p) { return vfs.read(state.cwd, psPathToVfs(state.cwd, p)); },
      $exists: function (p) { return vfs.exists(state.cwd, psPathToVfs(state.cwd, p)); },
      $isDir: function (p) { return vfs.isDir(state.cwd, psPathToVfs(state.cwd, p)); },
      $files: function (d) { return vfs.allFiles(state.cwd, d ? psPathToVfs(state.cwd, d) : "/workspace"); },
    };
    return Promise.resolve(__cq_evaluate_tests(source, tests, runRes.logs, runRes.exitCode, runRes.error, helpers));
  } catch (e) {
    var msg = e && e.message ? e.message : String(e);
    return Promise.resolve(__cq_evaluate_tests(source, tests, [], 1, msg, {
      $logs: function () { return []; },
      $out: function () { return ""; },
      $exit: function () { return 1; },
      $cwd: function () { return vfsToPsPath(state.cwd); },
      $var: function () { return undefined; },
      $env: function () { return undefined; },
      $file: function (p) { return vfs.read(state.cwd, psPathToVfs(state.cwd, p)); },
      $exists: function (p) { return vfs.exists(state.cwd, psPathToVfs(state.cwd, p)); },
      $isDir: function () { return false; },
      $files: function () { return []; },
    }));
  }
}
`;

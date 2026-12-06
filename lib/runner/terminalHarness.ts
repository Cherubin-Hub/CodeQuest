import { SHELL_COMMON_SOURCE } from "./shellParser.ts";

/**
 * Zero-network Bash / POSIX terminal interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runTerminal.ts) and scripts/verify-content.ts.
 *
 *   __cq_terminal_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const TERMINAL_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  String.raw`
function __cq_terminal_run(inputFiles, source, tests) {
  function __cq_exec_session(vfs, env, runFiles, silent) {
    var logs = [];
    var funcs = {};
    var posArgs = [];
    var lastExit = 0;
    var exitCode = null;
    var localStack = [];
    var returnSignal = null;
    var loopBreak = 0;
    var loopContinue = 0;
    var MAX_STEPS = 8000;
    var steps = 0;

    function outPush(text) {
      if (silent || text === undefined || text === null) return;
      var s = String(text);
      if (s === "") return;
      var lines = s.replace(/\n$/, "").split("\n");
      for (var i = 0; i < lines.length; i++) logs.push(lines[i]);
    }

    function getVar(k) {
      for (var i = localStack.length - 1; i >= 0; i--) {
        if (Object.prototype.hasOwnProperty.call(localStack[i], k)) return localStack[i][k];
      }
      if (k === "?") return String(lastExit);
      if (k === "#") return String(posArgs.length);
      if (k === "@" || k === "*") return posArgs.join(" ");
      if (/^[1-9]\d*$/.test(k)) return posArgs[Number(k) - 1] !== undefined ? posArgs[Number(k) - 1] : "";
      if (k === "0") return "script.sh";
      return Object.prototype.hasOwnProperty.call(env, k) ? env[k] : "";
    }

    function setVar(k, v, isLocal) {
      if (isLocal && localStack.length) {
        localStack[localStack.length - 1][k] = String(v);
        return;
      }
      for (var i = localStack.length - 1; i >= 0; i--) {
        if (Object.prototype.hasOwnProperty.call(localStack[i], k)) {
          localStack[i][k] = String(v);
          return;
        }
      }
      env[k] = String(v);
    }

    // ---- Preprocessing: line continuation + heredoc capture ----
    function preprocess(src) {
      var lines = String(src || "").replace(/\r\n/g, "\n").split("\n");
      var out = [];
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        while (line.length && line.charAt(line.length - 1) === "\\" && (line.length < 2 || line.charAt(line.length - 2) !== "\\") && i + 1 < lines.length) {
          line = line.slice(0, -1) + lines[++i];
        }
        // Check for heredoc(s) on this line (outside quotes)
        var stripped = line.replace(/'[^']*'/g, "''").replace(/"(?:\\.|[^"])*"/g, '""');
        var hm = /<<(-?)\s*(['"]?)([A-Za-z0-9_]+)\2/.exec(stripped);
        if (hm) {
          var stripTabs = hm[1] === "-";
          var quoted = !!hm[2];
          var delim = hm[3];
          var bodyLines = [];
          while (i + 1 < lines.length) {
            i++;
            var cur = stripTabs ? lines[i].replace(/^\t+/, "") : lines[i];
            if (cur === delim) break;
            bodyLines.push(cur);
          }
          out.push({ line: line, heredoc: { content: bodyLines.join("\n") + (bodyLines.length ? "\n" : ""), quoted: quoted } });
        } else {
          out.push({ line: line, heredoc: null });
        }
      }
      return out;
    }

    // ---- Tokenizer into compound units ----
    function tokenizeLines(src) {
      var pre = preprocess(src);
      var tokens = [];
      for (var i = 0; i < pre.length; i++) {
        var row = pre[i];
        var tks = __cq_split_tokens(row.line);
        if (!tks.length) continue;
        var attachedHeredoc = false;
        for (var j = 0; j < tks.length; j++) {
          var tk = tks[j];
          if ((tk === "<<" || tk === "<<-") && row.heredoc && !attachedHeredoc) {
            tokens.push({ type: "heredoc", raw: row.heredoc.content, quoted: row.heredoc.quoted });
            // skip delimiter token right after <<
            if (j + 1 < tks.length) j++;
            attachedHeredoc = true;
          } else {
            tokens.push({ type: "word", raw: tk });
          }
        }
        tokens.push({ type: "sep", raw: "\n" });
      }
      return tokens;
    }

    function parseProgram(tokens) {
      var pos = 0;
      function peek() { return pos < tokens.length ? tokens[pos] : null; }
      function skipSeps() {
        while (pos < tokens.length && tokens[pos].type === "sep") pos++;
      }
      function isStop(tk, stopWords) {
        if (!tk) return true;
        if (tk.type === "word" && stopWords && stopWords.indexOf(tk.raw) !== -1) return true;
        return false;
      }

      function parseList(stopWords) {
        var items = [];
        while (pos < tokens.length) {
          skipSeps();
          if (isStop(peek(), stopWords)) break;
          if (peek().type === "word" && peek().raw === ";") { pos++; continue; }
          var andOr = parseAndOr(stopWords);
          if (!andOr) break;
          var op = ";";
          if (peek() && ((peek().type === "sep") || (peek().type === "word" && peek().raw === ";"))) {
            pos++;
          }
          items.push({ node: andOr, op: op });
        }
        return items.length === 1 ? items[0].node : { type: "seq", items: items };
      }

      function parseAndOr(stopWords) {
        var left = parsePipeline(stopWords);
        if (!left) return null;
        var rest = [];
        while (peek() && peek().type === "word" && (peek().raw === "&&" || peek().raw === "||")) {
          var op = tokens[pos++].raw;
          skipSeps();
          var right = parsePipeline(stopWords);
          if (right) rest.push({ op: op, node: right });
        }
        if (!rest.length) return left;
        return { type: "andor", first: left, rest: rest };
      }

      function parsePipeline(stopWords) {
        var cmds = [];
        var first = parseCommand(stopWords);
        if (!first) return null;
        cmds.push(first);
        while (peek() && peek().type === "word" && peek().raw === "|") {
          pos++;
          skipSeps();
          var next = parseCommand(stopWords);
          if (next) cmds.push(next);
        }
        return cmds.length === 1 ? cmds[0] : { type: "pipe", cmds: cmds };
      }

      function parseCommand(stopWords) {
        skipSeps();
        var tk = peek();
        if (!tk || isStop(tk, stopWords)) return null;
        if (tk.type === "word" && tk.raw === "(") {
          pos++;
          var sub = parseList([")"]);
          if (peek() && peek().raw === ")") pos++;
          var redirsSub = parseRedirs();
          return { type: "subshell", body: sub, redirs: redirsSub };
        }
        if (tk.type === "word" && tk.raw === "{") {
          pos++;
          var grp = parseList(["}"]);
          if (peek() && peek().raw === "}") pos++;
          var redirsGrp = parseRedirs();
          return { type: "group", body: grp, redirs: redirsGrp };
        }
        if (tk.type === "word" && tk.raw === "if") return parseIf();
        if (tk.type === "word" && tk.raw === "for") return parseFor();
        if (tk.type === "word" && tk.raw === "while") return parseWhile(false);
        if (tk.type === "word" && tk.raw === "until") return parseWhile(true);
        if (tk.type === "word" && tk.raw === "case") return parseCase();
        if (tk.type === "word" && tk.raw === "function") {
          pos++;
          var fname = peek() ? tokens[pos++].raw.replace(/\(\)$/, "") : "fn";
          if (peek() && peek().raw === "(") { pos++; if (peek() && peek().raw === ")") pos++; }
          skipSeps();
          var fbody = parseCommand(stopWords);
          return { type: "func", name: fname, body: fbody };
        }
        if (tk.type === "word" && /^[A-Za-z_][A-Za-z0-9_-]*\(\)$/.test(tk.raw)) {
          var name = tk.raw.slice(0, -2);
          pos++;
          skipSeps();
          var fnBody = parseCommand(stopWords);
          return { type: "func", name: name, body: fnBody };
        }
        if (tk.type === "word" && pos + 1 < tokens.length && tokens[pos + 1].type === "word" && tokens[pos + 1].raw === "(") {
          if (pos + 2 < tokens.length && tokens[pos + 2].raw === ")") {
            var fnName = tk.raw;
            pos += 3;
            skipSeps();
            var fnBody2 = parseCommand(stopWords);
            return { type: "func", name: fnName, body: fnBody2 };
          }
        }
        return parseSimple(stopWords);
      }

      function parseIf() {
        pos++; // if
        var branches = [];
        var cond = parseList(["then"]);
        if (peek() && peek().raw === "then") pos++;
        var body = parseList(["elif", "else", "fi"]);
        branches.push({ cond: cond, body: body });
        while (peek() && peek().raw === "elif") {
          pos++;
          var eCond = parseList(["then"]);
          if (peek() && peek().raw === "then") pos++;
          var eBody = parseList(["elif", "else", "fi"]);
          branches.push({ cond: eCond, body: eBody });
        }
        var elseBody = null;
        if (peek() && peek().raw === "else") {
          pos++;
          elseBody = parseList(["fi"]);
        }
        if (peek() && peek().raw === "fi") pos++;
        var redirs = parseRedirs();
        return { type: "if", branches: branches, elseBody: elseBody, redirs: redirs };
      }

      function parseFor() {
        pos++; // for
        if (peek() && peek().raw === "(" && tokens[pos + 1] && tokens[pos + 1].raw === "(") {
          // C-style for (( init; cond; step ))
          pos += 2;
          var depth = 2, rawParts = [];
          while (pos < tokens.length && depth > 0) {
            var w = tokens[pos++].raw;
            if (w === "(") depth++;
            else if (w === ")") { depth--; if (depth === 0) break; }
            if (depth > 0) rawParts.push(w);
          }
          var exprStr = rawParts.join(" ").replace(/\s*\)\s*$/, "");
          skipSeps();
          if (peek() && peek().raw === ";") pos++;
          skipSeps();
          if (peek() && peek().raw === "do") pos++;
          var cbody = parseList(["done"]);
          if (peek() && peek().raw === "done") pos++;
          return { type: "cfor", expr: exprStr, body: cbody };
        }
        var varName = peek() ? tokens[pos++].raw : "item";
        var items = [];
        if (peek() && peek().raw === "in") {
          pos++;
          while (peek() && peek().type === "word" && peek().raw !== ";" && peek().raw !== "do") {
            items.push(tokens[pos++].raw);
          }
        } else {
          items.push('"$@"');
        }
        if (peek() && peek().raw === ";") pos++;
        skipSeps();
        if (peek() && peek().raw === "do") pos++;
        var fbody = parseList(["done"]);
        if (peek() && peek().raw === "done") pos++;
        var redirs = parseRedirs();
        return { type: "for", varName: varName, items: items, body: fbody, redirs: redirs };
      }

      function parseWhile(isUntil) {
        pos++;
        var cond = parseList(["do"]);
        if (peek() && peek().raw === "do") pos++;
        var body = parseList(["done"]);
        if (peek() && peek().raw === "done") pos++;
        var redirs = parseRedirs();
        return { type: "while", until: isUntil, cond: cond, body: body, redirs: redirs };
      }

      function parseCase() {
        pos++; // case
        var word = peek() ? tokens[pos++].raw : "";
        skipSeps();
        if (peek() && peek().raw === "in") pos++;
        skipSeps();
        var arms = [];
        while (peek() && peek().raw !== "esac") {
          var patTokens = [];
          while (peek() && peek().raw !== ")" && peek().raw !== "esac") {
            var p = tokens[pos++].raw;
            if (p !== "|") patTokens.push(p);
          }
          if (peek() && peek().raw === ")") pos++;
          var armBody = parseList([";;", "esac"]);
          if (peek() && peek().raw === ";;") pos++;
          skipSeps();
          arms.push({ patterns: patTokens, body: armBody });
        }
        if (peek() && peek().raw === "esac") pos++;
        return { type: "case", word: word, arms: arms };
      }

      function parseRedirs() {
        var redirs = [];
        while (peek()) {
          var tk = peek();
          if (tk.type === "heredoc") {
            redirs.push({ op: "<<<", target: tk.raw, heredocQuoted: tk.quoted });
            pos++;
            continue;
          }
          if (tk.type === "word" && (tk.raw === ">" || tk.raw === ">>" || tk.raw === "<" || tk.raw === "2>" || tk.raw === "2>>" || tk.raw === "&>" || tk.raw === "2>&1")) {
            var op = tokens[pos++].raw;
            if (op === "2>&1") { redirs.push({ op: "2>&1" }); continue; }
            var target = peek() && peek().type === "word" ? tokens[pos++].raw : "";
            redirs.push({ op: op, target: target });
            continue;
          }
          break;
        }
        return redirs;
      }

      function parseSimple(stopWords) {
        var words = [];
        var redirs = [];
        while (pos < tokens.length) {
          var tk = peek();
          if (!tk || tk.type === "sep") break;
          if (tk.type === "heredoc") {
            redirs.push({ op: "heredoc", target: tk.raw, quoted: tk.quoted });
            pos++;
            continue;
          }
          if (tk.type === "word") {
            if (tk.raw === ";" || tk.raw === "&&" || tk.raw === "||" || tk.raw === "|" || tk.raw === ")" || tk.raw === "}" || tk.raw === ";;") break;
            if (stopWords && stopWords.indexOf(tk.raw) !== -1 && words.length === 0) break;
            if (tk.raw === ">" || tk.raw === ">>" || tk.raw === "<" || tk.raw === "2>" || tk.raw === "2>>" || tk.raw === "&>" || tk.raw === "2>&1") {
              var op = tokens[pos++].raw;
              if (op === "2>&1") { redirs.push({ op: "2>&1" }); continue; }
              var target = peek() && peek().type === "word" ? tokens[pos++].raw : "";
              redirs.push({ op: op, target: target });
              continue;
            }
            words.push(tokens[pos++].raw);
          }
        }
        if (!words.length && !redirs.length) return null;
        return { type: "cmd", words: words, redirs: redirs };
      }

      return parseList([]);
    }

    // ---- Expansion: quotes, variables, $(), $(()), braces, globs ----
    function evalArith(expr) {
      var resolved = String(expr || "").replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)|\b([A-Za-z_][A-Za-z0-9_]*)\b/g, function (_, a, b, c) {
        var name = a || b || c;
        var v = getVar(name);
        return /^-?\d+(\.\d+)?$/.test(v) ? v : "0";
      });
      if (!/^[\d\s+\-*/%()<>!=&|?:.]+$/.test(resolved)) return 0;
      try {
        var res = Function("return (" + resolved + ") | 0;")();
        return Number.isFinite(res) ? res : 0;
      } catch (e) {
        return 0;
      }
    }

    function expandDoubleString(inner) {
      var out = "";
      for (var i = 0; i < inner.length; i++) {
        var ch = inner.charAt(i);
        if (ch === "\\" && i + 1 < inner.length) {
          var nx = inner.charAt(i + 1);
          if (nx === "$" || nx === '"' || nx === "\\" || nx === String.fromCharCode(96)) { out += nx; i++; continue; }
          out += ch; continue;
        }
        if (ch === "$") {
          var rep = expandDollar(inner, i);
          out += rep.val;
          i = rep.end;
          continue;
        }
        out += ch;
      }
      return out;
    }

    function expandDollar(s, start) {
      var nx = s.charAt(start + 1);
      if (nx === "(" && s.charAt(start + 2) === "(") {
        var d = 0, j = start + 1;
        while (j < s.length) {
          if (s.charAt(j) === "(") d++;
          else if (s.charAt(j) === ")") { d--; if (d === 0) break; }
          j++;
        }
        var expr = s.slice(start + 3, j - 1);
        return { val: String(evalArith(expr)), end: j };
      }
      if (nx === "(") {
        var depth = 0, k = start + 1;
        while (k < s.length) {
          if (s.charAt(k) === "(") depth++;
          else if (s.charAt(k) === ")") { depth--; if (depth === 0) break; }
          k++;
        }
        var subSrc = s.slice(start + 2, k);
        var subOut = captureNode(parseProgram(tokenizeLines(subSrc)), "");
        return { val: subOut.stdout.replace(/\n+$/, ""), end: k };
      }
      if (nx === "{") {
        var endB = s.indexOf("}", start + 2);
        if (endB === -1) return { val: "$" + "{", end: start + 1 };
        var body = s.slice(start + 2, endB);
        if (body.charAt(0) === "#") {
          return { val: String(getVar(body.slice(1)).length), end: endB };
        }
        var defM = /^([A-Za-z0-9_?@#]+):([=-])([\s\S]*)$/.exec(body);
        if (defM) {
          var cur = getVar(defM[1]);
          if (defM[2] === "-" && !cur) return { val: expandDoubleString(defM[3]), end: endB };
          if (defM[2] === "=" && !cur) {
            var val = expandDoubleString(defM[3]);
            setVar(defM[1], val);
            return { val: val, end: endB };
          }
          return { val: cur, end: endB };
        }
        return { val: getVar(body), end: endB };
      }
      if (nx === "?" || nx === "#" || nx === "@" || nx === "*" || /^[0-9]$/.test(nx)) {
        return { val: getVar(nx), end: start + 1 };
      }
      var vm = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(start + 1));
      if (vm) return { val: getVar(vm[0]), end: start + vm[0].length };
      return { val: "$", end: start };
    }

    function expandBraces(word) {
      var rm = /^([^{]*)\{(\d+)\.\.(\d+)\}(.*)$/.exec(word);
      if (rm) {
        var a = Number(rm[2]), b = Number(rm[3]), step = a <= b ? 1 : -1;
        var out = [];
        for (var n = a; step > 0 ? n <= b : n >= b; n += step) out.push(rm[1] + String(n) + rm[4]);
        return out;
      }
      var lm = /^([^{]*)\{([^,}]+(?:,[^,}]+)+)\}(.*)$/.exec(word);
      if (lm) {
        return lm[2].split(",").map(function (item) { return lm[1] + item + lm[3]; });
      }
      return [word];
    }

    function expandWord(raw) {
      var val = "";
      var hadQuotes = false;
      for (var i = 0; i < raw.length; i++) {
        var ch = raw.charAt(i);
        if (ch === "'") {
          hadQuotes = true;
          var endS = raw.indexOf("'", i + 1);
          if (endS === -1) { val += raw.slice(i + 1); break; }
          val += raw.slice(i + 1, endS);
          i = endS;
        } else if (ch === '"') {
          hadQuotes = true;
          var endD = i + 1;
          var inner = "";
          while (endD < raw.length) {
            var c = raw.charAt(endD);
            if (c === "\\" && endD + 1 < raw.length) { inner += c + raw.charAt(endD + 1); endD += 2; continue; }
            if (c === '"') break;
            inner += c;
            endD++;
          }
          val += expandDoubleString(inner);
          i = endD;
        } else if (ch === "\\" && i + 1 < raw.length) {
          hadQuotes = true;
          val += raw.charAt(++i);
        } else if (ch === "$") {
          var rep = expandDollar(raw, i);
          val += rep.val;
          i = rep.end;
        } else {
          val += ch;
        }
      }
      if (hadQuotes) return [val];
      if (val.charAt(0) === "~" && (val.length === 1 || val.charAt(1) === "/")) {
        val = "/home/dev" + val.slice(1);
      }
      var braced = expandBraces(val);
      var out = [];
      braced.forEach(function (item) {
        if (/[*?\[]/.test(item)) {
          var slash = item.lastIndexOf("/");
          var dir = slash === -1 ? "." : (item.slice(0, slash) || "/");
          var pat = slash === -1 ? item : item.slice(slash + 1);
          var entries = vfs.listDir(env.PWD, dir);
          if (entries) {
            var rx = __cq_glob_to_regex(pat);
            var matched = entries.filter(function (e) {
              if (e.name.charAt(0) === "." && pat.charAt(0) !== ".") return false;
              return rx.test(e.name);
            }).map(function (e) {
              return slash === -1 ? e.name : (dir === "/" ? "/" + e.name : dir + "/" + e.name);
            });
            if (matched.length) { out = out.concat(matched); return; }
          }
        }
        out.push(item);
      });
      return out;
    }

    function expandWords(words) {
      var res = [];
      for (var i = 0; i < words.length; i++) {
        if (words[i] === '"$@"') {
          for (var j = 0; j < posArgs.length; j++) res.push(posArgs[j]);
          continue;
        }
        res = res.concat(expandWord(words[i]));
      }
      return res;
    }

    // ---- Test / Condition evaluator [ ... ] and [[ ... ]] ----
    function evalTest(args, isExtended) {
      var list = args.slice();
      if (list.length && (list[list.length - 1] === "]" || list[list.length - 1] === "]]")) list.pop();
      var idx = 0;
      function parseOr() {
        var l = parseAnd();
        while (idx < list.length && (list[idx] === "-o" || list[idx] === "||")) { idx++; var r = parseAnd(); l = l || r; }
        return l;
      }
      function parseAnd() {
        var l = parseNot();
        while (idx < list.length && (list[idx] === "-a" || list[idx] === "&&")) { idx++; var r = parseNot(); l = l && r; }
        return l;
      }
      function parseNot() {
        if (list[idx] === "!") { idx++; return !parseNot(); }
        return parsePrim();
      }
      function parsePrim() {
        if (idx >= list.length) return false;
        var a = list[idx];
        if (a === "-f") { idx++; return vfs.isFile(env.PWD, list[idx++]); }
        if (a === "-d") { idx++; return vfs.isDir(env.PWD, list[idx++]); }
        if (a === "-e") { idx++; return vfs.exists(env.PWD, list[idx++]); }
        if (a === "-s") { idx++; var c = vfs.read(env.PWD, list[idx++]); return !!(c && c.length > 0); }
        if (a === "-x") { idx++; var st = vfs.stat(env.PWD, list[idx++]); return !!(st && parseInt(st.perms || "0", 8) & 0o111); }
        if (a === "-r" || a === "-w") { idx++; return vfs.exists(env.PWD, list[idx++]); }
        if (a === "-z") { idx++; return (list[idx++] || "") === ""; }
        if (a === "-n") { idx++; return (list[idx++] || "") !== ""; }
        if (idx + 2 < list.length) {
          var op = list[idx + 1];
          var lhs = list[idx], rhs = list[idx + 2];
          if (op === "=" || op === "==") { idx += 3; return isExtended && /[*?]/.test(rhs) ? __cq_glob_to_regex(rhs).test(lhs) : lhs === rhs; }
          if (op === "!=") { idx += 3; return lhs !== rhs; }
          if (op === "=~") { idx += 3; return new RegExp(rhs).test(lhs); }
          if (op === "-eq") { idx += 3; return Number(lhs) === Number(rhs); }
          if (op === "-ne") { idx += 3; return Number(lhs) !== Number(rhs); }
          if (op === "-lt") { idx += 3; return Number(lhs) < Number(rhs); }
          if (op === "-le") { idx += 3; return Number(lhs) <= Number(rhs); }
          if (op === "-gt") { idx += 3; return Number(lhs) > Number(rhs); }
          if (op === "-ge") { idx += 3; return Number(lhs) >= Number(rhs); }
        }
        idx++;
        return a !== "";
      }
      return list.length ? parseOr() : false;
    }

    // ---- Builtin & POSIX commands ----
    function runCommand(name, args, stdinStr, redirs) {
      var out = "", err = "", code = 0;

      // Apply input redirection / heredoc
      if (redirs) {
        for (var ri = 0; ri < redirs.length; ri++) {
          var rd = redirs[ri];
          if (rd.op === "<") {
            var fContent = vfs.read(env.PWD, expandWord(rd.target)[0]);
            if (fContent === null) return { stdout: "", stderr: name + ": " + rd.target + ": No such file or directory\n", code: 1 };
            stdinStr = fContent;
          } else if (rd.op === "heredoc" || rd.op === "<<<") {
            stdinStr = rd.quoted ? rd.target : expandDoubleString(rd.target);
          }
        }
      }

      function readArgFiles(fileArgs) {
        if (!fileArgs.length) return [{ name: "-", content: stdinStr }];
        var res = [];
        for (var i = 0; i < fileArgs.length; i++) {
          var fp = fileArgs[i];
          if (fp === "-") { res.push({ name: "-", content: stdinStr }); continue; }
          var txt = vfs.read(env.PWD, fp);
          if (txt === null) {
            err += name + ": " + fp + ": No such file or directory\n";
            code = 1;
          } else {
            res.push({ name: fp, content: txt });
          }
        }
        return res;
      }

      function toLines(txt) {
        if (!txt) return [];
        var s = txt.charAt(txt.length - 1) === "\n" ? txt.slice(0, -1) : txt;
        return s.split("\n");
      }

      if (funcs[name]) {
        localStack.push({});
        var savedPos = posArgs;
        posArgs = args.slice();
        returnSignal = null;
        var fRes = evalNode(funcs[name], stdinStr);
        posArgs = savedPos;
        localStack.pop();
        var rc = returnSignal !== null ? returnSignal : fRes.code;
        returnSignal = null;
        return applyOutRedirs({ stdout: fRes.stdout, stderr: fRes.stderr, code: rc }, redirs);
      }

      if (name === ":" || name === "true") { code = 0; }
      else if (name === "false") { code = 1; }
      else if (name === "exit") { exitCode = args[0] !== undefined ? parseInt(args[0], 10) || 0 : lastExit; code = exitCode; }
      else if (name === "return") { returnSignal = args[0] !== undefined ? parseInt(args[0], 10) || 0 : lastExit; code = returnSignal; }
      else if (name === "break") { loopBreak = args[0] ? parseInt(args[0], 10) : 1; }
      else if (name === "continue") { loopContinue = args[0] ? parseInt(args[0], 10) : 1; }
      else if (name === "shift") { var n = args[0] ? parseInt(args[0], 10) : 1; posArgs = posArgs.slice(n); }
      else if (name === "local" || name === "export" || name === "readonly") {
        var isLoc = name === "local";
        args.forEach(function (a) {
          var eq = a.indexOf("=");
          if (eq > 0) setVar(a.slice(0, eq), a.slice(eq + 1), isLoc);
          else if (isLoc && localStack.length) localStack[localStack.length - 1][a] = getVar(a);
        });
      } else if (name === "unset") {
        args.forEach(function (a) { delete env[a]; });
      } else if (name === "env" || name === "printenv") {
        if (args.length) {
          if (args[0] in env) out = env[args[0]] + "\n"; else code = 1;
        } else {
          out = Object.keys(env).sort().map(function (k) { return k + "=" + env[k]; }).join("\n") + "\n";
        }
      } else if (name === "pwd") { out = env.PWD + "\n"; }
      else if (name === "whoami") { out = env.USER + "\n"; }
      else if (name === "id") { out = "uid=1000(" + env.USER + ") gid=1000(" + env.USER + ") groups=1000(" + env.USER + ")\n"; }
      else if (name === "hostname") { out = "codequest-vm\n"; }
      else if (name === "uname") { out = args.indexOf("-a") !== -1 ? "Linux codequest-vm 6.8.0 #1 SMP x86_64 GNU/Linux\n" : "Linux\n"; }
      else if (name === "date") {
        var fmt = args.find(function (a) { return a.charAt(0) === "+"; });
        if (fmt === "+%Y-%m-%d") out = "2026-12-06\n";
        else if (fmt === "+%Y") out = "2026\n";
        else out = "Sun Dec  6 12:00:00 UTC 2026\n";
      } else if (name === "which") {
        var builtins = ["bash","sh","ls","cat","grep","sed","awk","find","sort","uniq","head","tail","wc","cut","tr","mkdir","rm","cp","mv","chmod","tar","curl","git"];
        args.forEach(function (a) {
          if (funcs[a] || builtins.indexOf(a) !== -1) out += "/usr/bin/" + a + "\n";
          else { err += a + " not found\n"; code = 1; }
        });
      } else if (name === "cd") {
        var target = args[0] === "-" ? env.OLDPWD : (args[0] || env.HOME || "/home/dev");
        if (vfs.isDir(env.PWD, target)) {
          var nextDir = vfs.resolve(env.PWD, target);
          env.OLDPWD = env.PWD;
          env.PWD = nextDir;
        } else {
          err = "cd: " + target + ": No such directory\n";
          code = 1;
        }
      } else if (name === "echo") {
        var noNl = false, interp = false, idxE = 0;
        while (idxE < args.length && /^-[neE]+$/.test(args[idxE])) {
          if (args[idxE].indexOf("n") !== -1) noNl = true;
          if (args[idxE].indexOf("e") !== -1) interp = true;
          idxE++;
        }
        var txtE = args.slice(idxE).join(" ");
        if (interp) txtE = txtE.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\\\/g, "\\");
        out = txtE + (noNl ? "" : "\n");
      } else if (name === "printf") {
        var pFmt = args[0] || "";
        var pIdx = 1;
        out = pFmt.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/%(-?\d+)?(?:\.(\d+))?([sdf])/g, function (_, w, prec, sp) {
          var v = args[pIdx++] !== undefined ? args[pIdx - 1] : "";
          var s = sp === "d" ? String(parseInt(v, 10) || 0) : sp === "f" ? Number(v || 0).toFixed(prec ? Number(prec) : 6) : String(v);
          if (w) {
            var width = Math.abs(Number(w));
            while (s.length < width) s = Number(w) < 0 ? s + " " : " " + s;
          }
          return s;
        });
      } else if (name === "read") {
        var rawMode = false, delimCh = null, promptStr = "";
        var varNames = [];
        for (var rdi = 0; rdi < args.length; rdi++) {
          if (args[rdi] === "-r") rawMode = true;
          else if (args[rdi] === "-p") { promptStr = args[++rdi] || ""; }
          else if (args[rdi] === "-d") { delimCh = args[++rdi] || ""; }
          else if (args[rdi] === "-a") { var arrName = args[++rdi]; varNames.push(arrName); }
          else varNames.push(args[rdi]);
        }
        if (stdinStr === undefined || stdinStr === null || stdinStr === "") {
          code = 1;
        } else {
          var nlPos = stdinStr.indexOf("\n");
          var oneLine = nlPos === -1 ? stdinStr : stdinStr.slice(0, nlPos);
          var ifs = getVar("IFS") || " \t";
          var parts = varNames.length > 1 ? oneLine.split(new RegExp("[" + ifs.replace(/[\]\\-]/g, "\\$&") + "]+")) : [oneLine];
          if (!varNames.length) varNames = ["REPLY"];
          for (var vn = 0; vn < varNames.length; vn++) {
            var valR = vn === varNames.length - 1 && parts.length > varNames.length ? parts.slice(vn).join(" ") : (parts[vn] || "");
            setVar(varNames[vn], rawMode ? valR : valR.replace(/\\/g, ""));
          }
          code = 0;
        }
      } else if (name === "test" || name === "[" || name === "[[") {
        code = evalTest(args, name === "[[") ? 0 : 1;
      } else if (name === "ls") {
        var showAll = false, longFmt = false, oneLine = false, lsTargets = [];
        args.forEach(function (a) {
          if (a.charAt(0) === "-" && a.length > 1) {
            if (a.indexOf("a") !== -1) showAll = true;
            if (a.indexOf("l") !== -1) longFmt = true;
            if (a.indexOf("1") !== -1) oneLine = true;
          } else lsTargets.push(a);
        });
        if (!lsTargets.length) lsTargets.push(".");
        lsTargets.forEach(function (tg, ti) {
          if (vfs.isFile(env.PWD, tg)) {
            var fn = vfs.stat(env.PWD, tg);
            out += longFmt ? ("-" + modeStr(fn.perms) + " 1 dev dev " + fn.content.length + " " + tg + "\n") : (tg + "\n");
            return;
          }
          var entries = vfs.listDir(env.PWD, tg);
          if (!entries) { err += "ls: cannot access '" + tg + "': No such file or directory\n"; code = 2; return; }
          if (lsTargets.length > 1) out += tg + ":\n";
          var vis = entries.filter(function (e) { return showAll || e.name.charAt(0) !== "."; });
          if (longFmt) {
            vis.forEach(function (e) {
              var n = e.node;
              var lead = n.type === "dir" ? "d" : n.type === "link" ? "l" : "-";
              var sz = n.type === "file" ? n.content.length : 0;
              var suf = n.type === "link" ? " -> " + n.target : "";
              out += lead + modeStr(n.perms) + " 1 dev dev " + String(sz).padStart(5) + " " + e.name + suf + "\n";
            });
          } else {
            out += vis.map(function (e) { return e.name; }).join("\n") + (vis.length ? "\n" : "");
          }
        });
      } else if (name === "mkdir") {
        var mkP = false, dirs = [];
        args.forEach(function (a) { if (a === "-p") mkP = true; else if (a.charAt(0) !== "-") dirs.push(a); });
        dirs.forEach(function (d) {
          if (!vfs.mkdir(env.PWD, d, mkP)) { err += "mkdir: cannot create directory '" + d + "': No such file or directory\n"; code = 1; }
        });
      } else if (name === "touch") {
        args.filter(function (a) { return a.charAt(0) !== "-"; }).forEach(function (p) {
          if (!vfs.exists(env.PWD, p)) vfs.write(env.PWD, p, "");
        });
      } else if (name === "cp") {
        var cpR = false, cpArgs = [];
        args.forEach(function (a) { if (/^-[rR]+$/.test(a)) cpR = true; else if (a.charAt(0) !== "-") cpArgs.push(a); });
        if (cpArgs.length < 2) { err = "cp: missing file operand\n"; code = 1; }
        else {
          var dst = cpArgs[cpArgs.length - 1];
          for (var ci = 0; ci < cpArgs.length - 1; ci++) {
            if (!vfs.copy(env.PWD, cpArgs[ci], dst, cpR)) { err += "cp: cannot copy '" + cpArgs[ci] + "'\n"; code = 1; }
          }
        }
      } else if (name === "mv") {
        var mvArgs = args.filter(function (a) { return a.charAt(0) !== "-"; });
        if (mvArgs.length < 2) { err = "mv: missing file operand\n"; code = 1; }
        else {
          var mvDst = mvArgs[mvArgs.length - 1];
          for (var mi = 0; mi < mvArgs.length - 1; mi++) {
            if (vfs.copy(env.PWD, mvArgs[mi], mvDst, true)) vfs.remove(env.PWD, mvArgs[mi], true);
            else { err += "mv: cannot stat '" + mvArgs[mi] + "': No such file or directory\n"; code = 1; }
          }
        }
      } else if (name === "rm") {
        var rmR = false, rmF = false, rmTargets = [];
        args.forEach(function (a) {
          if (a.charAt(0) === "-") { if (a.indexOf("r") !== -1 || a.indexOf("R") !== -1) rmR = true; if (a.indexOf("f") !== -1) rmF = true; }
          else rmTargets.push(a);
        });
        rmTargets.forEach(function (t) {
          if (!vfs.remove(env.PWD, t, rmR) && !rmF) { err += "rm: cannot remove '" + t + "'\n"; code = 1; }
        });
      } else if (name === "ln") {
        var lnArgs = args.filter(function (a) { return a !== "-s" && a !== "-sf"; });
        if (lnArgs.length >= 2) vfs.symlink(env.PWD, lnArgs[0], lnArgs[1]);
        else code = 1;
      } else if (name === "readlink") {
        var rlArgs = args.filter(function (a) { return a !== "-f"; });
        rlArgs.forEach(function (a) {
          var st = vfs.stat(env.PWD, a);
          if (args.indexOf("-f") !== -1) out += vfs.resolve(env.PWD, a) + "\n";
          else if (st && st.type === "link") out += st.target + "\n";
          else code = 1;
        });
      } else if (name === "chmod") {
        var mode = args[0];
        args.slice(1).forEach(function (p) { if (!vfs.chmod(env.PWD, p, mode)) { err += "chmod: cannot access '" + p + "'\n"; code = 1; } });
      } else if (name === "basename") {
        var b = vfs.baseOf(args[0] || "");
        if (args[1] && b.slice(-args[1].length) === args[1]) b = b.slice(0, -args[1].length);
        out = b + "\n";
      } else if (name === "dirname") {
        var dp = String(args[0] || ".").replace(/\/+$/, "");
        var di = dp.lastIndexOf("/");
        out = (di === -1 ? "." : di === 0 ? "/" : dp.slice(0, di)) + "\n";
      } else if (name === "realpath") {
        args.forEach(function (a) { out += vfs.resolve(env.PWD, a) + "\n"; });
      } else if (name === "cat" || name === "nl") {
        var showNums = name === "nl" || args.indexOf("-n") !== -1;
        var fList = args.filter(function (a) { return a !== "-n"; });
        var loaded = readArgFiles(fList);
        var lineIdx = 1;
        loaded.forEach(function (f) {
          if (!showNums) out += f.content;
          else toLines(f.content).forEach(function (l) { out += String(lineIdx++).padStart(6) + "\t" + l + "\n"; });
        });
      } else if (name === "head" || name === "tail") {
        var count = 10, htFiles = [];
        for (var hi = 0; hi < args.length; hi++) {
          if (args[hi] === "-n" && args[hi + 1] !== undefined) count = parseInt(args[++hi], 10);
          else if (/^-\d+$/.test(args[hi])) count = parseInt(args[hi].slice(1), 10);
          else htFiles.push(args[hi]);
        }
        readArgFiles(htFiles).forEach(function (f) {
          var lns = toLines(f.content);
          var slice = name === "head" ? lns.slice(0, count) : lns.slice(-count);
          out += slice.join("\n") + (slice.length ? "\n" : "");
        });
      } else if (name === "tac") {
        readArgFiles(args).forEach(function (f) {
          var lns = toLines(f.content).reverse();
          out += lns.join("\n") + (lns.length ? "\n" : "");
        });
      } else if (name === "rev") {
        readArgFiles(args).forEach(function (f) {
          var lns = toLines(f.content).map(function (l) { return l.split("").reverse().join(""); });
          out += lns.join("\n") + (lns.length ? "\n" : "");
        });
      } else if (name === "wc") {
        var wcL = false, wcW = false, wcC = false, wcFiles = [];
        args.forEach(function (a) {
          if (a.charAt(0) === "-") {
            if (a.indexOf("l") !== -1) wcL = true;
            if (a.indexOf("w") !== -1) wcW = true;
            if (a.indexOf("c") !== -1) wcC = true;
          } else wcFiles.push(a);
        });
        if (!wcL && !wcW && !wcC) { wcL = wcW = wcC = true; }
        readArgFiles(wcFiles).forEach(function (f) {
          var lc = (f.content.match(/\n/g) || []).length;
          var wcCount = (f.content.trim() ? f.content.trim().split(/\s+/).length : 0);
          var bc = f.content.length;
          var cols = [];
          if (wcL) cols.push(String(lc));
          if (wcW) cols.push(String(wcCount));
          if (wcC) cols.push(String(bc));
          out += cols.join(" ") + (f.name !== "-" ? " " + f.name : "") + "\n";
        });
      } else if (name === "sort") {
        var sRev = false, sNum = false, sUniq = false, sKey = 0, sSep = null, sFiles = [];
        for (var si = 0; si < args.length; si++) {
          var sa = args[si];
          if (sa === "-r") sRev = true;
          else if (sa === "-n") sNum = true;
          else if (sa === "-u") sUniq = true;
          else if (sa === "-nr" || sa === "-rn") { sNum = true; sRev = true; }
          else if (sa === "-k") sKey = parseInt(args[++si], 10) || 1;
          else if (sa === "-t") sSep = args[++si];
          else if (/^-/.test(sa)) {
            if (sa.indexOf("r") !== -1) sRev = true;
            if (sa.indexOf("n") !== -1) sNum = true;
            if (sa.indexOf("u") !== -1) sUniq = true;
          } else sFiles.push(sa);
        }
        var allLines = [];
        readArgFiles(sFiles).forEach(function (f) { allLines = allLines.concat(toLines(f.content)); });
        allLines.sort(function (a, b) {
          var ka = sKey ? (sSep ? a.split(sSep)[sKey - 1] : a.trim().split(/\s+/)[sKey - 1]) || "" : a;
          var kb = sKey ? (sSep ? b.split(sSep)[sKey - 1] : b.trim().split(/\s+/)[sKey - 1]) || "" : b;
          var cmp = sNum ? ((parseFloat(ka) || 0) - (parseFloat(kb) || 0)) : (ka < kb ? -1 : ka > kb ? 1 : 0);
          return sRev ? -cmp : cmp;
        });
        if (sUniq) {
          var seenS = {};
          allLines = allLines.filter(function (l) { if (seenS[l]) return false; seenS[l] = true; return true; });
        }
        out = allLines.join("\n") + (allLines.length ? "\n" : "");
      } else if (name === "uniq") {
        var uCount = false, uDup = false, uFiles = [];
        args.forEach(function (a) { if (a === "-c") uCount = true; else if (a === "-d") uDup = true; else if (a.charAt(0) !== "-") uFiles.push(a); });
        readArgFiles(uFiles).forEach(function (f) {
          var lns = toLines(f.content);
          var groups = [];
          lns.forEach(function (l) {
            if (groups.length && groups[groups.length - 1].line === l) groups[groups.length - 1].count++;
            else groups.push({ line: l, count: 1 });
          });
          if (uDup) groups = groups.filter(function (g) { return g.count > 1; });
          out += groups.map(function (g) { return (uCount ? String(g.count).padStart(7) + " " : "") + g.line; }).join("\n") + (groups.length ? "\n" : "");
        });
      } else if (name === "cut") {
        var delim = "\t", fields = [], cutFiles = [];
        for (var cui = 0; cui < args.length; cui++) {
          if (args[cui] === "-d") delim = args[++cui];
          else if (/^-d/.test(args[cui])) delim = args[cui].slice(2);
          else if (args[cui] === "-f") fields = parseRangeList(args[++cui]);
          else if (/^-f/.test(args[cui])) fields = parseRangeList(args[cui].slice(2));
          else cutFiles.push(args[cui]);
        }
        readArgFiles(cutFiles).forEach(function (f) {
          toLines(f.content).forEach(function (l) {
            var cols = l.split(delim);
            var picked = fields.map(function (idxF) { return cols[idxF - 1] !== undefined ? cols[idxF - 1] : ""; });
            out += picked.join(delim) + "\n";
          });
        });
      } else if (name === "tr") {
        var trDel = args[0] === "-d";
        var trArgs = trDel ? args.slice(1) : args;
        var set1 = expandTrSet(trArgs[0] || "");
        var set2 = expandTrSet(trArgs[1] || "");
        var resTr = "";
        for (var ti = 0; ti < stdinStr.length; ti++) {
          var chTr = stdinStr.charAt(ti);
          var pos1 = set1.indexOf(chTr);
          if (trDel) { if (pos1 === -1) resTr += chTr; }
          else if (pos1 !== -1) resTr += set2.charAt(Math.min(pos1, set2.length - 1));
          else resTr += chTr;
        }
        out = resTr;
      } else if (name === "tee") {
        var teeApp = args.indexOf("-a") !== -1;
        var teeFiles = args.filter(function (a) { return a !== "-a"; });
        out = stdinStr;
        teeFiles.forEach(function (tf) {
          if (teeApp) vfs.append(env.PWD, tf, stdinStr);
          else vfs.write(env.PWD, tf, stdinStr);
        });
      } else if (name === "seq") {
        var sNums = args.map(Number);
        var startN = sNums.length === 1 ? 1 : sNums[0];
        var stepN = sNums.length === 3 ? sNums[1] : 1;
        var endN = sNums.length === 1 ? sNums[0] : sNums[sNums.length - 1];
        var seqOut = [];
        for (var q = startN; stepN > 0 ? q <= endN : q >= endN; q += stepN) seqOut.push(q);
        out = seqOut.join("\n") + (seqOut.length ? "\n" : "");
      } else if (name === "grep" || name === "egrep") {
        var gIgnore = false, gInvert = false, gCount = false, gNum = false, gOnly = false, gFilesOnly = false, gRec = false, gQuiet = false;
        var gPat = null, gTargets = [];
        for (var gi = 0; gi < args.length; gi++) {
          var ga = args[gi];
          if (ga === "-e") { gPat = args[++gi]; continue; }
          if (ga.charAt(0) === "-" && ga.length > 1) {
            if (ga.indexOf("i") !== -1) gIgnore = true;
            if (ga.indexOf("v") !== -1) gInvert = true;
            if (ga.indexOf("c") !== -1) gCount = true;
            if (ga.indexOf("n") !== -1) gNum = true;
            if (ga.indexOf("o") !== -1) gOnly = true;
            if (ga.indexOf("l") !== -1) gFilesOnly = true;
            if (ga.indexOf("r") !== -1 || ga.indexOf("R") !== -1) gRec = true;
            if (ga.indexOf("q") !== -1) gQuiet = true;
          } else if (gPat === null) gPat = ga;
          else gTargets.push(ga);
        }
        var rxG = new RegExp(gPat || "", gIgnore ? "i" : "");
        var sources = [];
        if (gRec) {
          var roots = gTargets.length ? gTargets : ["."];
          roots.forEach(function (rt) {
            vfs.allFiles(env.PWD, rt).forEach(function (rel) {
              var full = (rt === "." ? "" : rt.replace(/\/$/, "") + "/") + rel;
              sources.push({ name: full, content: vfs.read(env.PWD, full) || "" });
            });
          });
        } else {
          sources = readArgFiles(gTargets);
        }
        var showFilePrefix = sources.length > 1;
        var anyMatch = false;
        sources.forEach(function (src) {
          var lns = toLines(src.content);
          var mc = 0;
          lns.forEach(function (l, idxL) {
            var matched = rxG.test(l);
            if (gInvert) matched = !matched;
            if (matched) {
              anyMatch = true;
              mc++;
              if (gQuiet || gCount || gFilesOnly) return;
              if (gOnly) {
                var m = rxG.exec(l);
                if (m) out += (showFilePrefix ? src.name + ":" : "") + (gNum ? (idxL + 1) + ":" : "") + m[0] + "\n";
              } else {
                out += (showFilePrefix ? src.name + ":" : "") + (gNum ? (idxL + 1) + ":" : "") + l + "\n";
              }
            }
          });
          if (gCount && !gQuiet) out += (showFilePrefix ? src.name + ":" : "") + mc + "\n";
          if (gFilesOnly && mc > 0 && !gQuiet) out += src.name + "\n";
        });
        if (gQuiet) out = "";
        if (!anyMatch && code === 0) code = 1;
      } else if (name === "sed") {
        var sedSilent = false, sedInPlace = false, sedScript = null, sedFiles = [];
        for (var sei = 0; sei < args.length; sei++) {
          var sa = args[sei];
          if (sa === "-n") sedSilent = true;
          else if (sa === "-i") sedInPlace = true;
          else if (sa === "-e") sedScript = args[++sei];
          else if (sa === "-E" || sa === "-r") {}
          else if (sedScript === null) sedScript = sa;
          else sedFiles.push(sa);
        }
        var sedRes = runSed(sedScript || "", sedSilent);
        readArgFiles(sedFiles).forEach(function (f) {
          var processed = sedRes(toLines(f.content));
          if (sedInPlace && f.name !== "-") vfs.write(env.PWD, f.name, processed);
          else out += processed;
        });
      } else if (name === "awk") {
        var fs = /\s+/, awkProg = null, awkFiles = [];
        for (var ai = 0; ai < args.length; ai++) {
          if (args[ai] === "-F") fs = new RegExp(escapeForSep(args[++ai]));
          else if (/^-F/.test(args[ai])) fs = new RegExp(escapeForSep(args[ai].slice(2)));
          else if (awkProg === null) awkProg = args[ai];
          else awkFiles.push(args[ai]);
        }
        var awkSources = awkFiles.length ? readArgFiles(awkFiles) : [{ name: "-", content: stdinStr }];
        out += runAwk(awkProg || "", fs, awkSources);
      } else if (name === "find") {
        var startPath = ".", namePat = null, typeFilter = null, maxDepth = 999;
        var fi = 0;
        if (args[0] && args[0].charAt(0) !== "-") startPath = args[fi++];
        for (; fi < args.length; fi++) {
          if (args[fi] === "-name" || args[fi] === "-iname") namePat = __cq_glob_to_regex(args[++fi]);
          else if (args[fi] === "-type") typeFilter = args[++fi];
          else if (args[fi] === "-maxdepth") maxDepth = parseInt(args[++fi], 10);
        }
        var baseAbs = vfs.resolve(env.PWD, startPath);
        var snap = vfs.snapshotNodes();
        var found = [];
        Object.keys(snap).sort().forEach(function (abs) {
          var rel;
          if (abs === baseAbs) rel = "";
          else if (abs.indexOf((baseAbs === "/" ? "/" : baseAbs + "/")) === 0) rel = abs.slice(baseAbs === "/" ? 1 : baseAbs.length + 1);
          else return;
          var depth = rel ? rel.split("/").length : 0;
          if (depth > maxDepth) return;
          var nd = snap[abs];
          if (typeFilter === "f" && nd.type !== "file") return;
          if (typeFilter === "d" && nd.type !== "dir") return;
          var bname = vfs.baseOf(abs);
          if (namePat && !namePat.test(bname)) return;
          var display = startPath === "/" ? abs : (rel ? startPath.replace(/\/$/, "") + "/" + rel : startPath);
          found.push(display);
        });
        out = found.join("\n") + (found.length ? "\n" : "");
      } else if (name === "xargs") {
        var xargsTokens = stdinStr.trim() ? stdinStr.trim().split(/\s+/) : [];
        var repl = null, cmdArgs = args.slice();
        if (cmdArgs[0] === "-I") { repl = cmdArgs[1]; cmdArgs = cmdArgs.slice(2); }
        var subCmd = cmdArgs[0] || "echo";
        var baseArgs = cmdArgs.slice(1);
        if (repl !== null) {
          stdinStr.replace(/\n$/, "").split("\n").forEach(function (ln) {
            if (!ln) return;
            var r = runCommand(subCmd, baseArgs.map(function (a) { return a.split(repl).join(ln); }), "", null);
            out += r.stdout; err += r.stderr; code = r.code;
          });
        } else {
          var r2 = runCommand(subCmd, baseArgs.concat(xargsTokens), "", null);
          out += r2.stdout; err += r2.stderr; code = r2.code;
        }
      } else if (name === "tar") {
        var tarC = false, tarX = false, tarT = false, tarFile = null, tarTargets = [];
        for (var tri = 0; tri < args.length; tri++) {
          var ta = args[tri];
          if (ta === "-f") tarFile = args[++tri];
          else if (ta.charAt(0) === "-") {
            if (ta.indexOf("c") !== -1) tarC = true;
            if (ta.indexOf("x") !== -1) tarX = true;
            if (ta.indexOf("t") !== -1) tarT = true;
            if (ta.indexOf("f") !== -1 && args[tri + 1] && ta.slice(-1) === "f") tarFile = args[++tri];
          } else tarTargets.push(ta);
        }
        if (tarC && tarFile) {
          var archive = {};
          tarTargets.forEach(function (tg) {
            if (vfs.isFile(env.PWD, tg)) archive[tg] = vfs.read(env.PWD, tg);
            else if (vfs.isDir(env.PWD, tg)) {
              vfs.allFiles(env.PWD, tg).forEach(function (rel) {
                var full = tg.replace(/\/$/, "") + "/" + rel;
                archive[full] = vfs.read(env.PWD, full);
              });
            }
          });
          vfs.write(env.PWD, tarFile, JSON.stringify(archive));
        } else if (tarT && tarFile) {
          var dataT = JSON.parse(vfs.read(env.PWD, tarFile) || "{}");
          out = Object.keys(dataT).join("\n") + "\n";
        } else if (tarX && tarFile) {
          var dataX = JSON.parse(vfs.read(env.PWD, tarFile) || "{}");
          Object.keys(dataX).forEach(function (k) { vfs.write(env.PWD, k, dataX[k]); });
        }
      } else if (name === "diff") {
        var dFiles = args.filter(function (a) { return a.charAt(0) !== "-"; });
        var a1 = toLines(vfs.read(env.PWD, dFiles[0]) || "");
        var a2 = toLines(vfs.read(env.PWD, dFiles[1]) || "");
        var diffs = [];
        var maxL = Math.max(a1.length, a2.length);
        for (var di2 = 0; di2 < maxL; di2++) {
          if (a1[di2] !== a2[di2]) {
            if (a1[di2] !== undefined) diffs.push("< " + a1[di2]);
            if (a2[di2] !== undefined) diffs.push("> " + a2[di2]);
          }
        }
        if (diffs.length) { out = diffs.join("\n") + "\n"; code = 1; }
      } else if (name === "curl") {
        var showHeaders = false, headOnly = false, method = "GET", urlArg = "";
        for (var ci2 = 0; ci2 < args.length; ci2++) {
          var ca = args[ci2];
          if (ca === "-s" || ca === "-f") {}
          else if (ca === "-i") showHeaders = true;
          else if (ca === "-I") headOnly = true;
          else if (ca === "-X") method = args[++ci2] || "GET";
          else if (ca === "-H" || ca === "-d" || ca === "-o") ci2++;
          else if (ca.charAt(0) !== "-") urlArg = ca;
        }
        var body = JSON.stringify({ ok: true, method: method, url: urlArg, service: "codequest-api" });
        if (urlArg.indexOf("/health") !== -1) body = '{"status":"healthy","uptime":99.9}\n';
        else if (urlArg.indexOf("/users") !== -1) body = '[{"id":1,"name":"Ada"},{"id":2,"name":"Linus"}]\n';
        var hdr = "HTTP/1.1 200 OK\nContent-Type: application/json\n\n";
        out = headOnly ? hdr : showHeaders ? hdr + body : body + (body.slice(-1) === "\n" ? "" : "\n");
      } else if (name === "bash" || name === "sh" || /^\.\//.test(name)) {
        var scriptPath = (name === "bash" || name === "sh") ? args[0] : name;
        var scriptArgs = (name === "bash" || name === "sh") ? args.slice(1) : args;
        if (/^\.\//.test(name)) {
          var stExec = vfs.stat(env.PWD, scriptPath);
          if (!stExec) { err = name + ": No such file or directory\n"; code = 127; return applyOutRedirs({ stdout: out, stderr: err, code: code }, redirs); }
          if (!(parseInt(stExec.perms || "644", 8) & 0o111)) { err = name + ": Permission denied\n"; code = 126; return applyOutRedirs({ stdout: out, stderr: err, code: code }, redirs); }
        }
        var scriptSrc = vfs.read(env.PWD, scriptPath);
        if (scriptSrc === null) { err = name + ": " + scriptPath + ": No such file or directory\n"; code = 127; }
        else {
          var prevArgs = posArgs;
          posArgs = scriptArgs;
          var subRes = evalNode(parseProgram(tokenizeLines(scriptSrc)), stdinStr);
          posArgs = prevArgs;
          out = subRes.stdout; err = subRes.stderr; code = subRes.code;
        }
      } else {
        err = name + ": command not found\n";
        code = 127;
      }

      return applyOutRedirs({ stdout: out, stderr: err, code: code }, redirs);
    }

    function applyOutRedirs(res, redirs) {
      if (!redirs || !redirs.length) return res;
      var out = res.stdout, err = res.stderr;
      for (var i = 0; i < redirs.length; i++) {
        var r = redirs[i];
        if (r.op === "2>&1") {
          out += err;
          err = "";
        } else if (r.op === ">" || r.op === ">>") {
          var dst = expandWord(r.target)[0];
          if (dst !== "/dev/null") {
            if (r.op === ">") vfs.write(env.PWD, dst, out);
            else vfs.append(env.PWD, dst, out);
          }
          out = "";
        } else if (r.op === "2>" || r.op === "2>>") {
          var edst = expandWord(r.target)[0];
          if (edst !== "/dev/null") {
            if (r.op === "2>") vfs.write(env.PWD, edst, err);
            else vfs.append(env.PWD, edst, err);
          }
          err = "";
        } else if (r.op === "&>") {
          var adst = expandWord(r.target)[0];
          if (adst !== "/dev/null") vfs.write(env.PWD, adst, out + err);
          out = ""; err = "";
        }
      }
      return { stdout: out, stderr: err, code: res.code };
    }

    function modeStr(perms) {
      var n = parseInt(perms || "644", 8);
      function tri(b) { return ((b & 4) ? "r" : "-") + ((b & 2) ? "w" : "-") + ((b & 1) ? "x" : "-"); }
      return tri((n >> 6) & 7) + tri((n >> 3) & 7) + tri(n & 7);
    }

    function parseRangeList(spec) {
      var out = [];
      spec.split(",").forEach(function (part) {
        var m = /^(\d+)-(\d+)$/.exec(part);
        if (m) { for (var k = Number(m[1]); k <= Number(m[2]); k++) out.push(k); }
        else if (/^\d+$/.test(part)) out.push(Number(part));
      });
      return out;
    }

    function expandTrSet(spec) {
      var out = "";
      for (var i = 0; i < spec.length; i++) {
        if (spec.charAt(i + 1) === "-" && i + 2 < spec.length) {
          var a = spec.charCodeAt(i), b = spec.charCodeAt(i + 2);
          for (var c = a; c <= b; c++) out += String.fromCharCode(c);
          i += 2;
        } else out += spec.charAt(i);
      }
      return out;
    }

    function escapeForSep(s) {
      return s === " " || s === "\\t" ? s : s.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&");
    }

    function runSed(script, silent) {
      // Parse s/pat/rep/flags or Np or /pat/d or /pat/p
      var sm = /^s(.)((?:\\.|(?!\1).)*)\1((?:\\.|(?!\1).)*)\1([gi]*)$/.exec(script);
      if (sm) {
        var rx = new RegExp(sm[2], sm[4].indexOf("g") !== -1 ? "g" + (sm[4].indexOf("i") !== -1 ? "i" : "") : (sm[4].indexOf("i") !== -1 ? "i" : ""));
        var rep = sm[3].replace(/\\1/g, "$1").replace(/&/g, "$&");
        return function (lines) {
          var res = [];
          lines.forEach(function (l) {
            var changed = rx.test(l);
            rx.lastIndex = 0;
            var nl = l.replace(rx, rep);
            if (!silent || changed) res.push(nl);
          });
          return res.join("\n") + (res.length ? "\n" : "");
        };
      }
      var dm = /^\/(.+)\/([dp])$/.exec(script);
      if (dm) {
        var drx = new RegExp(dm[1]);
        var cmd = dm[2];
        return function (lines) {
          var res = lines.filter(function (l) { return cmd === "d" ? !drx.test(l) : drx.test(l); });
          return res.join("\n") + (res.length ? "\n" : "");
        };
      }
      var pm = /^(\d+)(?:,(\d+))?p$/.exec(script);
      if (pm) {
        var from = Number(pm[1]), to = pm[2] ? Number(pm[2]) : from;
        return function (lines) {
          var res = [];
          lines.forEach(function (l, i) { if (!silent || (i + 1 >= from && i + 1 <= to)) res.push(l); });
          return res.join("\n") + (res.length ? "\n" : "");
        };
      }
      return function (lines) { return lines.join("\n") + (lines.length ? "\n" : ""); };
    }

    function runAwk(prog, fs, sources) {
      // Parse BEGIN { ... } pattern { ... } END { ... }
      var beginBlock = "", mainPattern = null, mainBlock = "", endBlock = "";
      var rest = prog.trim();
      function extractBraces(s, start) {
        var d = 0, inQ = false;
        for (var i = start; i < s.length; i++) {
          var c = s.charAt(i);
          if (c === '"' && s.charAt(i - 1) !== "\\") inQ = !inQ;
          if (!inQ) {
            if (c === "{") d++;
            else if (c === "}") { d--; if (d === 0) return { body: s.slice(start + 1, i), next: i + 1 }; }
          }
        }
        return { body: s.slice(start + 1), next: s.length };
      }
      var posA = 0;
      while (posA < rest.length) {
        while (posA < rest.length && /\s/.test(rest.charAt(posA))) posA++;
        if (posA >= rest.length) break;
        if (rest.slice(posA, posA + 5) === "BEGIN") {
          var bi = rest.indexOf("{", posA);
          var br = extractBraces(rest, bi);
          beginBlock = br.body; posA = br.next;
        } else if (rest.slice(posA, posA + 3) === "END") {
          var ei = rest.indexOf("{", posA);
          var er = extractBraces(rest, ei);
          endBlock = er.body; posA = er.next;
        } else {
          var nextBrace = rest.indexOf("{", posA);
          if (nextBrace === -1) { mainPattern = rest.slice(posA).trim(); break; }
          var pat = rest.slice(posA, nextBrace).trim();
          if (pat) mainPattern = pat;
          var mr = extractBraces(rest, nextBrace);
          mainBlock = mr.body; posA = mr.next;
        }
      }
      var state = { NR: 0, NF: 0, vars: {}, arrs: {}, out: "" };
      function evalAwkExpr(expr, fields) {
        var e = expr.trim();
        if (!e) return "";
        if (/^"(?:\\.|[^"])*"$/.test(e)) return e.slice(1, -1).replace(/\\n/g, "\n").replace(/\\t/g, "\t");
        if (/^-?\d+(\.\d+)?$/.test(e)) return Number(e);
        if (/^\$(\d+|NF)$/.test(e)) {
          var idxF = e === "$NF" ? fields.length - 1 : Number(e.slice(1));
          return fields[idxF] !== undefined ? fields[idxF] : "";
        }
        if (e === "NR") return state.NR;
        if (e === "NF") return state.NF;
        if (/^[A-Za-z_]\w*$/.test(e)) return state.vars[e] !== undefined ? state.vars[e] : 0;
        var arrM = /^([A-Za-z_]\w*)\[([^\]]+)\]$/.exec(e);
        if (arrM) {
          var k = String(evalAwkExpr(arrM[2], fields));
          return (state.arrs[arrM[1]] && state.arrs[arrM[1]][k] !== undefined) ? state.arrs[arrM[1]][k] : 0;
        }
        // Binary arithmetic/comparison or concatenation
        var cmpM = /^(.+?)\s*(==|!=|>=|<=|>|<)\s*(.+)$/.exec(e);
        if (cmpM) {
          var lv = evalAwkExpr(cmpM[1], fields), rv = evalAwkExpr(cmpM[3], fields);
          if (cmpM[2] === "==") return lv == rv;
          if (cmpM[2] === "!=") return lv != rv;
          if (cmpM[2] === ">") return Number(lv) > Number(rv);
          if (cmpM[2] === "<") return Number(lv) < Number(rv);
          if (cmpM[2] === ">=") return Number(lv) >= Number(rv);
          if (cmpM[2] === "<=") return Number(lv) <= Number(rv);
        }
        var addM = /^(.+?)\s*([+\-*/])\s*(.+)$/.exec(e);
        if (addM) {
          var la = Number(evalAwkExpr(addM[1], fields)), ra = Number(evalAwkExpr(addM[3], fields));
          return addM[2] === "+" ? la + ra : addM[2] === "-" ? la - ra : addM[2] === "*" ? la * ra : la / ra;
        }
        return e;
      }
      function execAwkStmt(block, fields) {
        if (!block) return;
        block.split(/;|\n/).map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (st) {
          var forM = /^for\s*\(\s*([A-Za-z_]\w*)\s+in\s+([A-Za-z_]\w*)\s*\)\s*([\s\S]+)$/.exec(st);
          if (forM) {
            var aObj = state.arrs[forM[2]] || {};
            Object.keys(aObj).sort().forEach(function (k) {
              state.vars[forM[1]] = k;
              execAwkStmt(forM[3].replace(/^\{|\}$/g, ""), fields);
            });
            return;
          }
          if (st === "print") { state.out += fields[0] + "\n"; return; }
          if (st.slice(0, 6) === "print ") {
            var items = st.slice(6).split(",").map(function (x) { return String(evalAwkExpr(x, fields)); });
            state.out += items.join(state.vars.OFS || " ") + "\n";
            return;
          }
          if (st.slice(0, 6) === "printf") {
            var argsStr = st.slice(6).trim().replace(/^\(|\)$/g, "");
            var aParts = argsStr.split(",");
            var fmt = String(evalAwkExpr(aParts[0], fields));
            var ai2 = 1;
            state.out += fmt.replace(/%(-?\d+)?(?:\.(\d+))?([sdf])/g, function (_, w, pr, sp) {
              var v = aParts[ai2] !== undefined ? evalAwkExpr(aParts[ai2++], fields) : "";
              return sp === "d" ? String(parseInt(v, 10) || 0) : sp === "f" ? Number(v || 0).toFixed(pr ? Number(pr) : 2) : String(v);
            });
            return;
          }
          var incM = /^([A-Za-z_]\w*)(?:\[([^\]]+)\])?\s*(\+\+|\+=|-=|=)\s*(.*)$/.exec(st);
          if (incM) {
            var nm = incM[1], keyE = incM[2], opA = incM[3], rhsA = incM[4];
            if (keyE) {
              state.arrs[nm] = state.arrs[nm] || {};
              var kv = String(evalAwkExpr(keyE, fields));
              var curV = Number(state.arrs[nm][kv] || 0);
              state.arrs[nm][kv] = opA === "++" ? curV + 1 : opA === "+=" ? curV + Number(evalAwkExpr(rhsA, fields)) : opA === "-=" ? curV - Number(evalAwkExpr(rhsA, fields)) : evalAwkExpr(rhsA, fields);
            } else {
              var curS = state.vars[nm];
              state.vars[nm] = opA === "++" ? Number(curS || 0) + 1 : opA === "+=" ? Number(curS || 0) + Number(evalAwkExpr(rhsA, fields)) : opA === "-=" ? Number(curS || 0) - Number(evalAwkExpr(rhsA, fields)) : evalAwkExpr(rhsA, fields);
              if (nm === "OFS") state.vars.OFS = String(state.vars[nm]);
            }
          }
        });
      }
      if (beginBlock) execAwkStmt(beginBlock, [""]);
      sources.forEach(function (src) {
        var lns = src.content.replace(/\n$/, "").split("\n");
        if (src.content === "") return;
        lns.forEach(function (line) {
          state.NR++;
          var cols = fs.source === "\\s+" ? (line.trim() ? line.trim().split(/\s+/) : []) : line.split(fs);
          state.NF = cols.length;
          var fields = [line].concat(cols);
          var match = true;
          if (mainPattern) {
            if (/^\/.*\/$/.test(mainPattern)) match = new RegExp(mainPattern.slice(1, -1)).test(line);
            else match = !!evalAwkExpr(mainPattern, fields);
          }
          if (match) execAwkStmt(mainBlock || "print", fields);
        });
      });
      if (endBlock) execAwkStmt(endBlock, [""]);
      return state.out;
    }

    function captureNode(node, stdinStr) {
      return evalNode(node, stdinStr);
    }

    function evalNode(node, stdinStr) {
      if (!node || exitCode !== null) return { stdout: "", stderr: "", code: lastExit };
      if (++steps > MAX_STEPS) throw new Error("Maximum execution steps exceeded (check for infinite loops)");

      if (node.type === "seq") {
        var out = "", err = "", code = lastExit;
        for (var i = 0; i < node.items.length; i++) {
          if (exitCode !== null || returnSignal !== null || loopBreak > 0 || loopContinue > 0) break;
          var r = evalNode(node.items[i].node, stdinStr);
          out += r.stdout; err += r.stderr; code = r.code; lastExit = code;
        }
        return { stdout: out, stderr: err, code: code };
      }

      if (node.type === "andor") {
        var r0 = evalNode(node.first, stdinStr);
        var outA = r0.stdout, errA = r0.stderr, codeA = r0.code;
        lastExit = codeA;
        for (var j = 0; j < node.rest.length; j++) {
          if (exitCode !== null || returnSignal !== null) break;
          var step = node.rest[j];
          if ((step.op === "&&" && codeA === 0) || (step.op === "||" && codeA !== 0)) {
            var rn = evalNode(step.node, stdinStr);
            outA += rn.stdout; errA += rn.stderr; codeA = rn.code; lastExit = codeA;
          }
        }
        return { stdout: outA, stderr: errA, code: codeA };
      }

      if (node.type === "pipe") {
        var curIn = stdinStr || "";
        var pipeErr = "";
        var pipeCode = 0;
        for (var p = 0; p < node.cmds.length; p++) {
          var pr = evalNode(node.cmds[p], curIn);
          curIn = pr.stdout;
          pipeErr += pr.stderr;
          pipeCode = pr.code;
        }
        lastExit = pipeCode;
        return { stdout: curIn, stderr: pipeErr, code: pipeCode };
      }

      if (node.type === "subshell") {
        var savedEnv = JSON.parse(JSON.stringify(env));
        var sr = evalNode(node.body, stdinStr);
        env = savedEnv;
        lastExit = sr.code;
        return applyOutRedirs(sr, node.redirs);
      }

      if (node.type === "group") {
        var gr = evalNode(node.body, stdinStr);
        lastExit = gr.code;
        return applyOutRedirs(gr, node.redirs);
      }

      if (node.type === "func") {
        funcs[node.name] = node.body;
        lastExit = 0;
        return { stdout: "", stderr: "", code: 0 };
      }

      if (node.type === "if") {
        var ifOut = "", ifErr = "", ifCode = 0, matched = false;
        for (var b = 0; b < node.branches.length; b++) {
          var cr = evalNode(node.branches[b].cond, stdinStr);
          ifOut += cr.stdout; ifErr += cr.stderr;
          if (cr.code === 0) {
            var br = evalNode(node.branches[b].body, stdinStr);
            ifOut += br.stdout; ifErr += br.stderr; ifCode = br.code;
            matched = true;
            break;
          }
        }
        if (!matched && node.elseBody) {
          var er = evalNode(node.elseBody, stdinStr);
          ifOut += er.stdout; ifErr += er.stderr; ifCode = er.code;
        }
        lastExit = ifCode;
        return applyOutRedirs({ stdout: ifOut, stderr: ifErr, code: ifCode }, node.redirs);
      }

      if (node.type === "for") {
        var fOut = "", fErr = "", fCode = 0;
        var items = expandWords(node.items);
        for (var fi2 = 0; fi2 < items.length; fi2++) {
          if (exitCode !== null || returnSignal !== null) break;
          setVar(node.varName, items[fi2]);
          var fb = evalNode(node.body, stdinStr);
          fOut += fb.stdout; fErr += fb.stderr; fCode = fb.code;
          if (loopBreak > 0) { loopBreak--; break; }
          if (loopContinue > 0) { loopContinue--; continue; }
        }
        lastExit = fCode;
        return applyOutRedirs({ stdout: fOut, stderr: fErr, code: fCode }, node.redirs);
      }

      if (node.type === "cfor") {
        var partsC = node.expr.split(";");
        var initM = /^([A-Za-z_]\w*)=(.+)$/.exec((partsC[0] || "").trim());
        if (initM) setVar(initM[1], evalArith(initM[2]));
        var cfOut = "", cfErr = "", cfCode = 0, guard = 0;
        while (guard++ < 1000 && exitCode === null && returnSignal === null) {
          if (partsC[1] && !evalArith(partsC[1])) break;
          var cb = evalNode(node.body, stdinStr);
          cfOut += cb.stdout; cfErr += cb.stderr; cfCode = cb.code;
          if (loopBreak > 0) { loopBreak--; break; }
          var stepS = (partsC[2] || "").trim();
          var inc = /^([A-Za-z_]\w*)\+\+$/.exec(stepS);
          if (inc) setVar(inc[1], Number(getVar(inc[1]) || 0) + 1);
        }
        lastExit = cfCode;
        return { stdout: cfOut, stderr: cfErr, code: cfCode };
      }

      if (node.type === "while") {
        var wOut = "", wErr = "", wCode = 0, iter = 0;
        var loopIn = stdinStr || "";
        // If redirected from file/heredoc, feed lines sequentially to read
        if (node.redirs) {
          node.redirs.forEach(function (r) {
            if (r.op === "<") loopIn = vfs.read(env.PWD, expandWord(r.target)[0]) || "";
            else if (r.op === "<<<" || r.op === "heredoc") loopIn = r.target;
          });
        }
        var inLines = loopIn ? loopIn.replace(/\n$/, "").split("\n") : null;
        var lineCursor = 0;
        while (iter++ < 1000 && exitCode === null && returnSignal === null) {
          var condIn = inLines ? (lineCursor < inLines.length ? inLines[lineCursor++] + "\n" : "") : "";
          var wcRes = evalNode(node.cond, condIn);
          wOut += wcRes.stdout; wErr += wcRes.stderr;
          var ok = node.until ? wcRes.code !== 0 : wcRes.code === 0;
          if (!ok) break;
          var wb = evalNode(node.body, "");
          wOut += wb.stdout; wErr += wb.stderr; wCode = wb.code;
          if (loopBreak > 0) { loopBreak--; break; }
          if (loopContinue > 0) { loopContinue--; continue; }
        }
        lastExit = wCode;
        return applyOutRedirs({ stdout: wOut, stderr: wErr, code: wCode }, node.redirs);
      }

      if (node.type === "case") {
        var valC = expandWord(node.word)[0] || "";
        for (var ai3 = 0; ai3 < node.arms.length; ai3++) {
          var arm = node.arms[ai3];
          var hit = arm.patterns.some(function (pat) { return __cq_glob_to_regex(pat).test(valC); });
          if (hit) return evalNode(arm.body, stdinStr);
        }
        return { stdout: "", stderr: "", code: 0 };
      }

      if (node.type === "cmd") {
        // Split leading VAR=VAL assignments
        var idxW = 0;
        var assigns = [];
        while (idxW < node.words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(node.words[idxW])) {
          var w = node.words[idxW++];
          var eq = w.indexOf("=");
          assigns.push([w.slice(0, eq), expandWord(w.slice(eq + 1))[0] || ""]);
        }
        if (idxW >= node.words.length) {
          assigns.forEach(function (kv) { setVar(kv[0], kv[1]); });
          lastExit = 0;
          return { stdout: "", stderr: "", code: 0 };
        }
        var expanded = expandWords(node.words.slice(idxW));
        if (!expanded.length) return { stdout: "", stderr: "", code: 0 };
        var cmdName = expanded[0];
        var cmdArgs = expanded.slice(1);
        var prevTemp = {};
        assigns.forEach(function (kv) { prevTemp[kv[0]] = env[kv[0]]; env[kv[0]] = kv[1]; });
        var cmdRes = runCommand(cmdName, cmdArgs, stdinStr, node.redirs);
        assigns.forEach(function (kv) { if (prevTemp[kv[0]] === undefined) delete env[kv[0]]; else env[kv[0]] = prevTemp[kv[0]]; });
        lastExit = cmdRes.code;
        return cmdRes;
      }

      return { stdout: "", stderr: "", code: 0 };
    }

    var allErr = [];
    for (var fi = 0; fi < runFiles.length; fi++) {
      var ast = parseProgram(tokenizeLines(runFiles[fi].content));
      var res = evalNode(ast, "");
      outPush(res.stdout);
      if (res.stderr) {
        outPush(res.stderr);
        if (res.code !== 0) allErr.push(res.stderr.trim());
      }
      if (exitCode !== null) break;
    }
    return {
      logs: logs,
      exitCode: exitCode !== null ? exitCode : lastExit,
      error: (exitCode === null && allErr.length && lastExit !== 0) ? allErr[allErr.length - 1] : null,
    };
  }

  // Separate .cq-setup.sh, fixture files, and entry script
  var setups = [];
  var workspaceFiles = [];
  var entryFile = null;
  inputFiles.forEach(function (f) {
    if (f.name === ".cq-setup.sh") setups.push(f);
    else {
      if (!entryFile && /\.sh$/.test(f.name) && f.name.indexOf(".cq-") !== 0) entryFile = f;
      workspaceFiles.push(f);
    }
  });
  if (!entryFile) entryFile = { name: "script.sh", content: source || "" };

  var vfs = __cq_create_vfs("/workspace", workspaceFiles);
  var env = {
    HOME: "/home/dev",
    USER: "dev",
    PWD: "/workspace",
    OLDPWD: "/workspace",
    PATH: "/usr/local/bin:/usr/bin:/bin",
    SHELL: "/bin/bash",
  };

  try {
    if (setups.length) {
      __cq_exec_session(vfs, env, setups, true);
    }
    var runRes = __cq_exec_session(vfs, env, [entryFile], false);
    var outJoined = runRes.logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return runRes.logs.slice(); },
      $out: function () { return outJoined; },
      $exit: function () { return runRes.exitCode; },
      $cwd: function () { return env.PWD; },
      $env: function (k) { return env[k]; },
      $file: function (p) { return vfs.read(env.PWD, p); },
      $exists: function (p) { return vfs.exists(env.PWD, p); },
      $isDir: function (p) { return vfs.isDir(env.PWD, p); },
      $perms: function (p) { var st = vfs.stat(env.PWD, p); return st ? st.perms : null; },
      $files: function (d) { return vfs.allFiles(env.PWD, d || "/workspace"); },
    };
    return Promise.resolve(__cq_evaluate_tests(source, tests, runRes.logs, runRes.exitCode, runRes.error, helpers));
  } catch (e) {
    var msg = e && e.message ? e.message : String(e);
    return Promise.resolve(__cq_evaluate_tests(source, tests, [], 1, msg, {
      $logs: function () { return []; },
      $out: function () { return ""; },
      $exit: function () { return 1; },
      $cwd: function () { return env.PWD; },
      $env: function (k) { return env[k]; },
      $file: function (p) { return vfs.read(env.PWD, p); },
      $exists: function (p) { return vfs.exists(env.PWD, p); },
      $isDir: function (p) { return vfs.isDir(env.PWD, p); },
      $perms: function () { return null; },
      $files: function () { return []; },
    }));
  }
}
`;

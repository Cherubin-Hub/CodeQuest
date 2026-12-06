/**
 * Shared virtual POSIX filesystem, CLI command line tokenizer, and lesson test evaluator
 * used by Terminal, Git, Docker, Kubernetes, and PowerShell runners.
 * Kept as a plain-JS String.raw bundle so it embeds into Web Workers without bundling.
 * Do not use backticks or dollar-brace inside SHELL_COMMON_SOURCE.
 */
export const SHELL_COMMON_SOURCE = String.raw`
function __cq_create_vfs(rootPath, inputFiles) {
  var root = rootPath || "/workspace";
  var nodes = {}; // absPath -> { type: "dir"|"file"|"link", content?: string, perms: string, target?: string }

  function normAbs(cwd, p) {
    var s = String(p || "").replace(/\\/g, "/").trim();
    if (!s || s === ".") return cwd || root;
    if (s === "~" || s.slice(0, 2) === "~/") {
      s = "/home/dev" + s.slice(1);
    } else if (/^[A-Za-z]:\//.test(s)) {
      s = "/" + s.slice(3);
      if (s.slice(0, 10) !== "/workspace" && s.slice(0, 9) !== "/home/dev" && s.slice(0, 4) !== "/tmp") {
        s = root + s;
      }
    } else if (s.charAt(0) !== "/") {
      s = (cwd || root) + "/" + s;
    }
    var parts = s.split("/");
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg || seg === ".") continue;
      if (seg === "..") out.pop();
      else out.push(seg);
    }
    return "/" + out.join("/");
  }

  function ensureDir(dirPath) {
    var abs = normAbs("/", dirPath);
    var parts = abs.split("/").filter(Boolean);
    var cur = "";
    nodes["/"] = nodes["/"] || { type: "dir", perms: "755" };
    for (var i = 0; i < parts.length; i++) {
      cur += "/" + parts[i];
      if (!nodes[cur]) nodes[cur] = { type: "dir", perms: "755" };
    }
  }

  ensureDir(root);
  ensureDir("/home/dev");
  ensureDir("/tmp");
  ensureDir("/etc");
  nodes["/etc/hosts"] = { type: "file", content: "127.0.0.1 localhost\n::1 localhost\n", perms: "644" };
  nodes["/etc/os-release"] = { type: "file", content: 'NAME="CodeQuest Linux"\nVERSION="24.04 LTS"\nID=codequest\n', perms: "644" };

  function parentOf(abs) {
    var i = abs.lastIndexOf("/");
    return i <= 0 ? "/" : abs.slice(0, i);
  }
  function baseOf(abs) {
    var i = abs.lastIndexOf("/");
    return i === -1 ? abs : abs.slice(i + 1);
  }

  function resolve(cwd, p) {
    var abs = normAbs(cwd, p);
    var seen = 0;
    while (nodes[abs] && nodes[abs].type === "link" && seen < 10) {
      abs = normAbs(parentOf(abs), nodes[abs].target);
      seen++;
    }
    return abs;
  }

  if (inputFiles) {
    inputFiles.forEach(function (f) {
      if (!f || !f.name) return;
      var abs = normAbs(root, f.name);
      ensureDir(parentOf(abs));
      nodes[abs] = { type: "file", content: String(f.content == null ? "" : f.content), perms: /\.sh$/.test(abs) ? "755" : "644" };
    });
  }

  return {
    root: root,
    norm: normAbs,
    resolve: resolve,
    parentOf: parentOf,
    baseOf: baseOf,
    ensureDir: ensureDir,
    exists: function (cwd, p) { return !!nodes[normAbs(cwd, p)]; },
    isDir: function (cwd, p) { var n = nodes[resolve(cwd, p)]; return !!(n && n.type === "dir"); },
    isFile: function (cwd, p) { var n = nodes[resolve(cwd, p)]; return !!(n && n.type === "file"); },
    stat: function (cwd, p) { return nodes[normAbs(cwd, p)] || null; },
    read: function (cwd, p) {
      var n = nodes[resolve(cwd, p)];
      return n && n.type === "file" ? n.content : null;
    },
    write: function (cwd, p, content, perms) {
      var abs = normAbs(cwd, p);
      ensureDir(parentOf(abs));
      var prev = nodes[abs];
      nodes[abs] = { type: "file", content: String(content == null ? "" : content), perms: perms || (prev && prev.perms) || "644" };
    },
    append: function (cwd, p, content) {
      var prev = this.read(cwd, p);
      this.write(cwd, p, (prev || "") + String(content == null ? "" : content));
    },
    mkdir: function (cwd, p, recursive) {
      var abs = normAbs(cwd, p);
      if (nodes[abs] && nodes[abs].type === "dir") return true;
      var par = parentOf(abs);
      if (!nodes[par]) {
        if (!recursive) return false;
        ensureDir(par);
      }
      nodes[abs] = { type: "dir", perms: "755" };
      return true;
    },
    symlink: function (cwd, target, linkPath) {
      var abs = normAbs(cwd, linkPath);
      ensureDir(parentOf(abs));
      nodes[abs] = { type: "link", target: target, perms: "777" };
    },
    chmod: function (cwd, p, mode) {
      var abs = resolve(cwd, p);
      var n = nodes[abs];
      if (!n) return false;
      if (/^[0-7]{3,4}$/.test(mode)) {
        n.perms = mode.slice(-3);
        return true;
      }
      var cur = parseInt(n.perms || "644", 8);
      if (/\+x/.test(mode)) cur = cur | 0o111;
      if (/-x/.test(mode)) cur = cur & ~0o111;
      if (/\+w/.test(mode)) cur = cur | 0o220;
      if (/-w/.test(mode)) cur = cur & ~0o222;
      if (/\+r/.test(mode)) cur = cur | 0o444;
      n.perms = cur.toString(8).padStart(3, "0");
      return true;
    },
    listDir: function (cwd, p) {
      var abs = resolve(cwd, p || ".");
      if (!nodes[abs] || nodes[abs].type !== "dir") return null;
      var prefix = abs === "/" ? "/" : abs + "/";
      var seen = {};
      var entries = [];
      Object.keys(nodes).forEach(function (k) {
        if (k === abs || k.indexOf(prefix) !== 0) return;
        var rest = k.slice(prefix.length);
        var name = rest.split("/")[0];
        if (!name || seen[name]) return;
        seen[name] = true;
        var child = nodes[prefix === "/" ? "/" + name : abs + "/" + name];
        entries.push({ name: name, path: prefix === "/" ? "/" + name : abs + "/" + name, node: child });
      });
      entries.sort(function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });
      return entries;
    },
    remove: function (cwd, p, recursive) {
      var abs = normAbs(cwd, p);
      if (!nodes[abs] || abs === "/") return false;
      if (nodes[abs].type === "dir") {
        var prefix = abs + "/";
        var children = Object.keys(nodes).filter(function (k) { return k.indexOf(prefix) === 0; });
        if (children.length && !recursive) return false;
        children.forEach(function (k) { delete nodes[k]; });
      }
      delete nodes[abs];
      return true;
    },
    copy: function (cwd, src, dst, recursive) {
      var sAbs = resolve(cwd, src);
      var sn = nodes[sAbs];
      if (!sn) return false;
      var dAbs = normAbs(cwd, dst);
      if (nodes[dAbs] && nodes[dAbs].type === "dir") dAbs = normAbs("/", dAbs + "/" + baseOf(sAbs));
      if (sn.type === "file") {
        this.write("/", dAbs, sn.content, sn.perms);
        return true;
      }
      if (!recursive) return false;
      ensureDir(dAbs);
      var prefix = sAbs + "/";
      var self = this;
      Object.keys(nodes).forEach(function (k) {
        if (k.indexOf(prefix) !== 0) return;
        var rel = k.slice(prefix.length);
        var kn = nodes[k];
        if (kn.type === "dir") ensureDir(dAbs + "/" + rel);
        else if (kn.type === "file") self.write("/", dAbs + "/" + rel, kn.content, kn.perms);
      });
      return true;
    },
    allFiles: function (cwd, dir) {
      var base = normAbs(cwd || root, dir || root);
      var prefix = base === "/" ? "/" : base + "/";
      var out = [];
      Object.keys(nodes).sort().forEach(function (k) {
        if (nodes[k].type === "file" && (k === base || k.indexOf(prefix) === 0)) {
          out.push(k.indexOf(prefix) === 0 ? k.slice(prefix.length) : k);
        }
      });
      return out;
    },
    snapshotNodes: function () { return nodes; }
  };
}

function __cq_glob_to_regex(pat) {
  var out = "^";
  for (var i = 0; i < pat.length; i++) {
    var ch = pat.charAt(i);
    if (ch === "*") out += "[^/]*";
    else if (ch === "?") out += "[^/]";
    else if (ch === "[") {
      var j = pat.indexOf("]", i + 1);
      if (j !== -1) { out += pat.slice(i, j + 1); i = j; }
      else out += "\\[";
    } else if ("\\^$.|+(){}".indexOf(ch) !== -1) out += "\\" + ch;
    else out += ch;
  }
  return new RegExp(out + "$");
}

function __cq_split_tokens(line) {
  var tokens = [];
  var cur = "";
  var hasToken = false;
  var inS = false, inD = false;
  for (var i = 0; i < line.length; i++) {
    var ch = line.charAt(i);
    if (inS) {
      cur += ch;
      if (ch === "'") inS = false;
      hasToken = true;
      continue;
    }
    if (inD) {
      cur += ch;
      if (ch === "\\" && i + 1 < line.length) { cur += line.charAt(++i); }
      else if (ch === '"') inD = false;
      hasToken = true;
      continue;
    }
    if (ch === "#") {
      if (!hasToken) break;
      cur += ch;
      continue;
    }
    if (/\s/.test(ch)) {
      if (hasToken) { tokens.push(cur); cur = ""; hasToken = false; }
      continue;
    }
    if (ch === "'") { inS = true; cur += ch; hasToken = true; continue; }
    if (ch === '"') { inD = true; cur += ch; hasToken = true; continue; }
    if (ch === "\\" && i + 1 < line.length) { cur += ch + line.charAt(++i); hasToken = true; continue; }
    // Handle operators &&, ||, ;;, >>, 2>>, 2>, &>, |, ;, >, <, (, )
    var two = line.slice(i, i + 2);
    var three = line.slice(i, i + 3);
    if (three === "2>&") {
      if (hasToken) { tokens.push(cur); cur = ""; hasToken = false; }
      if (line.slice(i, i + 4) === "2>&1") { tokens.push("2>&1"); i += 3; continue; }
    }
    if (two === "2>") {
      if (hasToken) { tokens.push(cur); cur = ""; hasToken = false; }
      if (three === "2>>") { tokens.push("2>>"); i += 2; continue; }
      tokens.push("2>"); i += 1; continue;
    }
    if (two === "&&" || two === "||" || two === ">>" || two === "<<" || two === "&>" || two === ";;") {
      if (hasToken) { tokens.push(cur); cur = ""; hasToken = false; }
      if (three === "<<-") { tokens.push("<<-"); i += 2; continue; }
      tokens.push(two); i += 1; continue;
    }
    if ("|;><()".indexOf(ch) !== -1) {
      if (hasToken) { tokens.push(cur); cur = ""; hasToken = false; }
      tokens.push(ch);
      continue;
    }
    if (ch === "$" && line.charAt(i + 1) === "(") {
      // Keep $(...) together as part of token
      var depth = 0, sub = "";
      var k = i;
      while (k < line.length) {
        var c = line.charAt(k);
        sub += c;
        if (c === "(") depth++;
        else if (c === ")") { depth--; if (depth === 0) break; }
        k++;
      }
      cur += sub;
      hasToken = true;
      i = k;
      continue;
    }
    cur += ch;
    hasToken = true;
  }
  if (hasToken) tokens.push(cur);
  return tokens;
}

function __cq_evaluate_tests(code, tests, logs, exitCode, error, helpers) {
  var out = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
  function toRegex(s) {
    var m = /^\/(.*)\/([a-z]*)$/.exec(s);
    return m ? new RegExp(m[1], m[2]) : new RegExp(s);
  }
  var helperNames = Object.keys(helpers || {});
  var helperVals = helperNames.map(function (k) { return helpers[k]; });
  var results = tests.map(function (t) {
    if (t.type === "code") return { name: t.name, passed: toRegex(t.value).test(code) };
    if (t.type === "nocode") return { name: t.name, passed: !toRegex(t.value).test(code) };
    if (t.type === "exitcode") {
      var expectedCode = Number(t.value);
      return {
        name: t.name,
        passed: exitCode === expectedCode,
        message: exitCode === expectedCode ? undefined : "Expected exit code " + expectedCode + ", got " + exitCode,
      };
    }
    if (error && t.type !== "expr") return { name: t.name, passed: false, message: error };
    if (t.type === "expr") {
      try {
        var fn = Function.apply(null, helperNames.concat(["return !!(" + t.value + ");"]));
        var ok = fn.apply(null, helperVals);
        return { name: t.name, passed: !!ok };
      } catch (e) {
        return { name: t.name, passed: false, message: e && e.message ? e.message : String(e) };
      }
    }
    var expected = String(t.value).replace(/\\n/g, "\n").trim();
    if (t.type === "output") {
      return {
        name: t.name,
        passed: out === expected,
        message: out === expected ? undefined : "Expected output:\n" + expected + (out ? "\n\nActual:\n" + out : "\n\nActual: (empty)"),
      };
    }
    if (t.type === "includes") {
      return {
        name: t.name,
        passed: out.indexOf(expected) !== -1,
        message: out.indexOf(expected) !== -1 ? undefined : "Expected output to include: " + expected,
      };
    }
    return { name: t.name, passed: false, message: "Unknown test type: " + t.type };
  });
  return { logs: logs, error: error || undefined, results: results };
}
`;

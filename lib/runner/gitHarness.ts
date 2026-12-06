import { SHELL_COMMON_SOURCE } from "./shellParser.ts";

/**
 * Zero-network Virtual Git Engine + CLI Sandbox.
 * Shared by the browser Web Worker (lib/runner/runGit.ts) and scripts/verify-content.ts.
 *
 *   __cq_git_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const GIT_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  String.raw`
function __cq_git_run(inputFiles, source, tests) {
  function hashOf(seed) {
    var h1 = 0x811c9dc5;
    for (var i = 0; i < seed.length; i++) {
      h1 ^= seed.charCodeAt(i);
      h1 = Math.imul(h1, 0x01000193);
    }
    var hex = ((h1 >>> 0).toString(16)).padStart(8, "0");
    return hex.slice(0, 7);
  }

  function cloneMap(obj) {
    var out = {};
    Object.keys(obj || {}).forEach(function (k) { out[k] = obj[k]; });
    return out;
  }

  function mapsEqual(a, b) {
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) if (a[ka[i]] !== b[ka[i]]) return false;
    return true;
  }

  function parseRevSpec(repo, spec) {
    if (!spec) return getHeadCommit(repo);
    var m = /^(.+?)([~^])(\d*)$/.exec(spec);
    var base = spec, back = 0;
    if (m) {
      base = m[1];
      back = m[2] === "~" ? (m[3] ? Number(m[3]) : 1) : 1;
    }
    var h = null;
    if (base === "HEAD") h = getHeadCommit(repo);
    else if (repo.branches[base] !== undefined) h = repo.branches[base];
    else if (repo.tags[base]) h = repo.tags[base].target;
    else if (base.indexOf("/") !== -1) {
      var parts = base.split("/");
      var rem = repo.remotes[parts[0]];
      if (rem && rem.branches[parts.slice(1).join("/")]) h = rem.branches[parts.slice(1).join("/")];
    } else {
      var match = Object.keys(repo.commits).find(function (k) { return k.indexOf(base) === 0; });
      if (match) h = match;
    }
    while (h && back > 0) {
      var c = repo.commits[h];
      h = c && c.parents.length ? c.parents[0] : null;
      back--;
    }
    return h;
  }

  function getHeadCommit(repo) {
    if (!repo.initialized) return null;
    if (repo.HEAD.type === "branch") return repo.branches[repo.HEAD.ref] || null;
    return repo.HEAD.hash || null;
  }

  function getWorkdirMap(vfs, repoRoot) {
    var out = {};
    vfs.allFiles(repoRoot, repoRoot).forEach(function (rel) {
      if (rel === ".git" || rel.indexOf(".git/") === 0 || rel === "commands.sh" || rel.indexOf(".cq-") === 0) return;
      out[rel] = vfs.read(repoRoot, rel) || "";
    });
    return out;
  }

  function writeWorkdirMap(vfs, repoRoot, targetTree) {
    // Remove current tracked/untracked project files except commands.sh
    var cur = getWorkdirMap(vfs, repoRoot);
    Object.keys(cur).forEach(function (rel) {
      if (!(rel in targetTree)) vfs.remove(repoRoot, rel, true);
    });
    Object.keys(targetTree).forEach(function (rel) {
      vfs.write(repoRoot, rel, targetTree[rel]);
    });
  }

  function computeAncestors(repo, startHash) {
    var dist = {};
    var q = startHash ? [{ h: startHash, d: 0 }] : [];
    while (q.length) {
      var cur = q.shift();
      if (!cur.h || (cur.h in dist && dist[cur.h] <= cur.d)) continue;
      dist[cur.h] = cur.d;
      var c = repo.commits[cur.h];
      if (c) c.parents.forEach(function (p) { q.push({ h: p, d: cur.d + 1 }); });
    }
    return dist;
  }

  function findLCA(repo, h1, h2) {
    var a1 = computeAncestors(repo, h1);
    var a2 = computeAncestors(repo, h2);
    var best = null, bestScore = 1e9;
    Object.keys(a1).forEach(function (h) {
      if (h in a2 && a1[h] + a2[h] < bestScore) { bestScore = a1[h] + a2[h]; best = h; }
    });
    return best;
  }

  function createRepoState() {
    return {
      initialized: false,
      config: { "user.name": "Dev User", "user.email": "dev@codequest.local", "init.defaultBranch": "main" },
      HEAD: { type: "branch", ref: "main", hash: null },
      branches: {},
      tags: {},
      commits: {},
      index: {},
      stashes: [],
      remotes: {},
      reflog: [],
      mergeState: null,
      seq: 0,
    };
  }

  function runCommands(vfs, state, scriptSrc, silent) {
    var logs = [];
    var exitCode = 0;

    function push(s) {
      if (silent || s === undefined || s === null) return;
      String(s).replace(/\n$/, "").split("\n").forEach(function (l) {
        if (l !== "" || String(s) === "\n") logs.push(l);
      });
    }

    function computeStatus() {
      var headHash = getHeadCommit(state.repo);
      var headTree = headHash ? state.repo.commits[headHash].tree : {};
      var idx = state.repo.index;
      var wd = getWorkdirMap(vfs, state.cwd);
      var staged = [], modified = [], untracked = [], deleted = [], conflicts = [];
      var conflictMap = (state.repo.mergeState && state.repo.mergeState.conflicts) || {};
      var seen = {};
      Object.keys(headTree).concat(Object.keys(idx), Object.keys(wd)).forEach(function (p) { seen[p] = true; });
      Object.keys(seen).sort().forEach(function (p) {
        if (conflictMap[p]) { conflicts.push(p); return; }
        var inH = p in headTree, inI = p in idx, inW = p in wd;
        if (inI && (!inH || idx[p] !== headTree[p])) staged.push({ path: p, kind: inH ? "modified" : "new file" });
        else if (!inI && inH) staged.push({ path: p, kind: "deleted" });
        if (inW && inI && wd[p] !== idx[p]) modified.push(p);
        else if (!inW && inI) deleted.push(p);
        else if (inW && !inI) untracked.push(p);
      });
      return { staged: staged, modified: modified, untracked: untracked, deleted: deleted, conflicts: conflicts };
    }

    function createCommitObj(message, parents, treeSnapshot) {
      state.repo.seq++;
      var hash = hashOf(state.repo.seq + "|" + message + "|" + parents.join(","));
      var obj = {
        hash: hash,
        message: message,
        parents: parents,
        tree: cloneMap(treeSnapshot),
        author: state.repo.config["user.name"] + " <" + state.repo.config["user.email"] + ">",
        seq: state.repo.seq,
      };
      state.repo.commits[hash] = obj;
      return obj;
    }

    function advanceHead(hash, msg) {
      if (state.repo.HEAD.type === "branch") state.repo.branches[state.repo.HEAD.ref] = hash;
      else state.repo.HEAD.hash = hash;
      state.repo.reflog.unshift({ hash: hash, action: "commit", message: msg });
    }

    function handleGit(args) {
      var sub = args[0] || "";
      var rest = args.slice(1);
      var r = state.repo;

      if (sub === "init") {
        var bName = r.config["init.defaultBranch"] || "main";
        for (var i = 0; i < rest.length; i++) if (rest[i] === "-b" && rest[i + 1]) bName = rest[++i];
        r.initialized = true;
        r.HEAD = { type: "branch", ref: bName, hash: null };
        r.branches[bName] = null;
        return { out: "Initialized empty Git repository in " + state.cwd + "/.git/\n", code: 0 };
      }

      if (sub === "clone") {
        var url = rest[0] || "";
        var remSeed = state.remoteRegistry[url];
        if (!remSeed) return { out: "fatal: repository '" + url + "' not found\n", code: 128 };
        var dir = rest[1] || url.replace(/\.git$/, "").split("/").pop() || "repo";
        vfs.mkdir(state.cwd, dir, true);
        state.cwd = vfs.resolve(state.cwd, dir);
        r.initialized = true;
        r.remotes.origin = JSON.parse(JSON.stringify(remSeed));
        Object.keys(remSeed.commits).forEach(function (h) { r.commits[h] = JSON.parse(JSON.stringify(remSeed.commits[h])); });
        var defBranch = remSeed.defaultBranch || Object.keys(remSeed.branches)[0] || "main";
        r.branches[defBranch] = remSeed.branches[defBranch];
        r.HEAD = { type: "branch", ref: defBranch, hash: null };
        var tree = r.commits[r.branches[defBranch]] ? r.commits[r.branches[defBranch]].tree : {};
        r.index = cloneMap(tree);
        writeWorkdirMap(vfs, state.cwd, tree);
        return { out: "Cloning into '" + dir + "'...\n", code: 0 };
      }

      if (sub === "config") {
        var cfgArgs = rest.filter(function (a) { return a !== "--global" && a !== "--local" && a !== "--list"; });
        if (rest.indexOf("--list") !== -1) {
          return { out: Object.keys(r.config).map(function (k) { return k + "=" + r.config[k]; }).join("\n") + "\n", code: 0 };
        }
        if (cfgArgs.length === 1) return { out: (r.config[cfgArgs[0]] || "") + "\n", code: cfgArgs[0] in r.config ? 0 : 1 };
        if (cfgArgs.length >= 2) { r.config[cfgArgs[0]] = cfgArgs[1]; return { out: "", code: 0 }; }
      }

      if (!r.initialized) return { out: "fatal: not a git repository (or any of the parent directories): .git\n", code: 128 };

      if (sub === "status") {
        var st = computeStatus();
        var short = rest.indexOf("-s") !== -1 || rest.indexOf("--short") !== -1;
        if (short) {
          var sLines = [];
          st.conflicts.forEach(function (p) { sLines.push("UU " + p); });
          st.staged.forEach(function (s) { sLines.push((s.kind === "new file" ? "A  " : s.kind === "deleted" ? "D  " : "M  ") + s.path); });
          st.modified.forEach(function (p) { sLines.push(" M " + p); });
          st.untracked.forEach(function (p) { sLines.push("?? " + p); });
          return { out: sLines.join("\n") + (sLines.length ? "\n" : ""), code: 0 };
        }
        var lines = [];
        lines.push(r.HEAD.type === "branch" ? "On branch " + r.HEAD.ref : "HEAD detached at " + r.HEAD.hash);
        if (!getHeadCommit(r)) lines.push("No commits yet");
        if (st.conflicts.length) {
          lines.push("Unmerged paths:");
          st.conflicts.forEach(function (p) { lines.push("  both modified:   " + p); });
        }
        if (st.staged.length) {
          lines.push("Changes to be committed:");
          st.staged.forEach(function (s) { lines.push("  " + s.kind + ":   " + s.path); });
        }
        if (st.modified.length || st.deleted.length) {
          lines.push("Changes not staged for commit:");
          st.modified.forEach(function (p) { lines.push("  modified:   " + p); });
          st.deleted.forEach(function (p) { lines.push("  deleted:    " + p); });
        }
        if (st.untracked.length) {
          lines.push("Untracked files:");
          st.untracked.forEach(function (p) { lines.push("  " + p); });
        }
        if (!st.staged.length && !st.modified.length && !st.deleted.length && !st.untracked.length && !st.conflicts.length) {
          lines.push("nothing to commit, working tree clean");
        }
        return { out: lines.join("\n") + "\n", code: 0 };
      }

      if (sub === "add") {
        var wd = getWorkdirMap(vfs, state.cwd);
        var allFlag = rest.indexOf(".") !== -1 || rest.indexOf("-A") !== -1 || rest.indexOf("--all") !== -1;
        if (allFlag) {
          Object.keys(wd).forEach(function (p) { r.index[p] = wd[p]; if (r.mergeState && r.mergeState.conflicts) delete r.mergeState.conflicts[p]; });
          Object.keys(r.index).forEach(function (p) { if (!(p in wd)) delete r.index[p]; });
        } else if (rest.indexOf("-u") !== -1) {
          Object.keys(r.index).forEach(function (p) { if (p in wd) r.index[p] = wd[p]; else delete r.index[p]; });
        } else {
          for (var ai = 0; ai < rest.length; ai++) {
            var p = rest[ai].replace(/^\.\//, "");
            if (p in wd) {
              r.index[p] = wd[p];
              if (r.mergeState && r.mergeState.conflicts) delete r.mergeState.conflicts[p];
            } else if (vfs.isDir(state.cwd, p)) {
              var pref = p.replace(/\/$/, "") + "/";
              Object.keys(wd).forEach(function (k) { if (k.indexOf(pref) === 0) r.index[k] = wd[k]; });
            } else if (p in r.index) {
              delete r.index[p];
            } else {
              return { out: "fatal: pathspec '" + p + "' did not match any files\n", code: 128 };
            }
          }
        }
        return { out: "", code: 0 };
      }

      if (sub === "rm") {
        var cached = rest.indexOf("--cached") !== -1;
        rest.filter(function (a) { return a.charAt(0) !== "-"; }).forEach(function (p) {
          delete r.index[p];
          if (!cached) vfs.remove(state.cwd, p, false);
        });
        return { out: "", code: 0 };
      }

      if (sub === "mv") {
        var mvArgs = rest.filter(function (a) { return a.charAt(0) !== "-"; });
        if (mvArgs.length >= 2) {
          var content = vfs.read(state.cwd, mvArgs[0]);
          if (content !== null) {
            vfs.write(state.cwd, mvArgs[1], content);
            vfs.remove(state.cwd, mvArgs[0], false);
            delete r.index[mvArgs[0]];
            r.index[mvArgs[1]] = content;
          }
        }
        return { out: "", code: 0 };
      }

      if (sub === "restore") {
        var stagedOnly = rest.indexOf("--staged") !== -1;
        var targetsR = rest.filter(function (a) { return a !== "--staged" && a !== "."; });
        if (rest.indexOf(".") !== -1 && stagedOnly) targetsR = Object.keys(r.index);
        var headH = getHeadCommit(r);
        var headTreeR = headH ? r.commits[headH].tree : {};
        targetsR.forEach(function (p) {
          if (stagedOnly) {
            if (p in headTreeR) r.index[p] = headTreeR[p];
            else delete r.index[p];
          } else {
            if (p in r.index) vfs.write(state.cwd, p, r.index[p]);
          }
        });
        return { out: "", code: 0 };
      }

      if (sub === "commit") {
        var msg = "", amend = false, autoStage = false;
        for (var ci = 0; ci < rest.length; ci++) {
          if (rest[ci] === "-m" && rest[ci + 1] !== undefined) msg = rest[++ci];
          else if (rest[ci] === "-am" && rest[ci + 1] !== undefined) { autoStage = true; msg = rest[++ci]; }
          else if (rest[ci] === "-a" || rest[ci] === "--all") autoStage = true;
          else if (rest[ci] === "--amend") amend = true;
        }
        if (r.mergeState && r.mergeState.conflicts && Object.keys(r.mergeState.conflicts).length) {
          return { out: "error: Committing is not possible because you have unmerged files.\n", code: 128 };
        }
        if (autoStage) {
          var wdA = getWorkdirMap(vfs, state.cwd);
          Object.keys(r.index).forEach(function (p) { if (p in wdA) r.index[p] = wdA[p]; else delete r.index[p]; });
        }
        var curH = getHeadCommit(r);
        var prevTree = curH ? r.commits[curH].tree : {};
        if (!amend && !r.mergeState && mapsEqual(r.index, prevTree)) {
          return { out: "nothing to commit, working tree clean\n", code: 1 };
        }
        if (amend && curH) {
          var prevC = r.commits[curH];
          if (!msg) msg = prevC.message;
          var nc = createCommitObj(msg, prevC.parents.slice(), r.index);
          advanceHead(nc.hash, "commit (amend): " + msg);
          return { out: "[" + (r.HEAD.type === "branch" ? r.HEAD.ref : "detached") + " " + nc.hash + "] " + msg + "\n", code: 0 };
        }
        if (!msg && r.mergeState) msg = "Merge branch '" + r.mergeState.mergingBranch + "'";
        var parents = [];
        if (curH) parents.push(curH);
        if (r.mergeState && r.mergeState.mergingHash) parents.push(r.mergeState.mergingHash);
        r.mergeState = null;
        var cObj = createCommitObj(msg || "Commit", parents, r.index);
        advanceHead(cObj.hash, "commit: " + cObj.message);
        return { out: "[" + (r.HEAD.type === "branch" ? r.HEAD.ref : "detached") + " " + cObj.hash + "] " + cObj.message + "\n", code: 0 };
      }

      if (sub === "log") {
        var oneline = rest.indexOf("--oneline") !== -1;
        var limit = 50;
        for (var li = 0; li < rest.length; li++) if (/^-\d+$/.test(rest[li])) limit = Number(rest[li].slice(1));
        else if (rest[li] === "-n" && rest[li + 1]) limit = Number(rest[++li]);
        var outL = [];
        var cur = getHeadCommit(r);
        var visited = {};
        var count = 0;
        while (cur && !visited[cur] && count < limit) {
          visited[cur] = true;
          var cm = r.commits[cur];
          var dec = [];
          if (cur === getHeadCommit(r)) dec.push(r.HEAD.type === "branch" ? "HEAD -> " + r.HEAD.ref : "HEAD");
          Object.keys(r.branches).forEach(function (b) { if (r.branches[b] === cur && !(r.HEAD.type === "branch" && r.HEAD.ref === b)) dec.push(b); });
          Object.keys(r.tags).forEach(function (t) { if (r.tags[t].target === cur) dec.push("tag: " + t); });
          var decStr = dec.length ? " (" + dec.join(", ") + ")" : "";
          if (oneline) outL.push(cm.hash + decStr + " " + cm.message);
          else outL.push("commit " + cm.hash + decStr + "\nAuthor: " + cm.author + "\n\n    " + cm.message + "\n");
          cur = cm.parents[0] || null;
          count++;
        }
        return { out: outL.join("\n") + (outL.length ? "\n" : ""), code: 0 };
      }

      if (sub === "reflog") {
        return { out: r.reflog.map(function (e, i) { return e.hash + " HEAD@{" + i + "}: " + e.message; }).join("\n") + "\n", code: 0 };
      }

      if (sub === "show") {
        var target = parseRevSpec(r, rest[0] || "HEAD");
        var cmS = r.commits[target];
        if (!cmS) return { out: "fatal: bad object " + rest[0] + "\n", code: 128 };
        return { out: "commit " + cmS.hash + "\nAuthor: " + cmS.author + "\n\n    " + cmS.message + "\n", code: 0 };
      }

      if (sub === "diff") {
        var stagedD = rest.indexOf("--staged") !== -1 || rest.indexOf("--cached") !== -1;
        var baseMap, cmpMap;
        if (stagedD) {
          var hh = getHeadCommit(r);
          baseMap = hh ? r.commits[hh].tree : {};
          cmpMap = r.index;
        } else {
          baseMap = r.index;
          cmpMap = getWorkdirMap(vfs, state.cwd);
        }
        var dOut = [];
        var allP = {};
        Object.keys(baseMap).concat(Object.keys(cmpMap)).forEach(function (k) { allP[k] = true; });
        Object.keys(allP).sort().forEach(function (p) {
          if (baseMap[p] !== cmpMap[p]) {
            dOut.push("diff --git a/" + p + " b/" + p);
            if (baseMap[p] !== undefined) baseMap[p].split("\n").forEach(function (l) { if (l) dOut.push("-" + l); });
            if (cmpMap[p] !== undefined) cmpMap[p].split("\n").forEach(function (l) { if (l) dOut.push("+" + l); });
          }
        });
        return { out: dOut.join("\n") + (dOut.length ? "\n" : ""), code: 0 };
      }

      if (sub === "branch") {
        var del = false, forceDel = false, rename = false, names = [];
        for (var bi = 0; bi < rest.length; bi++) {
          if (rest[bi] === "-d") del = true;
          else if (rest[bi] === "-D") { del = true; forceDel = true; }
          else if (rest[bi] === "-m" || rest[bi] === "-M") rename = true;
          else if (rest[bi].charAt(0) !== "-") names.push(rest[bi]);
        }
        if (!rest.length || rest[0] === "-a" || rest[0] === "--list") {
          return { out: Object.keys(r.branches).sort().map(function (b) { return (r.HEAD.type === "branch" && r.HEAD.ref === b ? "* " : "  ") + b; }).join("\n") + "\n", code: 0 };
        }
        if (del && names[0]) {
          if (r.HEAD.type === "branch" && r.HEAD.ref === names[0]) return { out: "error: Cannot delete branch '" + names[0] + "' checked out.\n", code: 1 };
          delete r.branches[names[0]];
          return { out: "Deleted branch " + names[0] + ".\n", code: 0 };
        }
        if (rename && names.length) {
          var oldB = names.length > 1 ? names[0] : (r.HEAD.type === "branch" ? r.HEAD.ref : null);
          var newB = names.length > 1 ? names[1] : names[0];
          if (oldB && oldB in r.branches) {
            r.branches[newB] = r.branches[oldB];
            delete r.branches[oldB];
            if (r.HEAD.type === "branch" && r.HEAD.ref === oldB) r.HEAD.ref = newB;
          }
          return { out: "", code: 0 };
        }
        if (names[0]) {
          r.branches[names[0]] = parseRevSpec(r, names[1] || "HEAD");
          return { out: "", code: 0 };
        }
      }

      if (sub === "switch" || sub === "checkout") {
        var create = false, targetRef = null, startPoint = "HEAD";
        var dashDash = rest.indexOf("--");
        if (dashDash !== -1) {
          // git checkout -- file
          rest.slice(dashDash + 1).forEach(function (p) { if (p in r.index) vfs.write(state.cwd, p, r.index[p]); });
          return { out: "", code: 0 };
        }
        var argsC = [];
        for (var swi = 0; swi < rest.length; swi++) {
          if (rest[swi] === "-c" || rest[swi] === "-b") create = true;
          else argsC.push(rest[swi]);
        }
        targetRef = argsC[0];
        if (argsC[1]) startPoint = argsC[1];
        if (!targetRef) return { out: "error: missing branch name\n", code: 1 };
        if (create) {
          if (targetRef in r.branches) return { out: "fatal: A branch named '" + targetRef + "' already exists.\n", code: 128 };
          var baseH = parseRevSpec(r, startPoint);
          r.branches[targetRef] = baseH;
        }
        if (targetRef in r.branches) {
          r.HEAD = { type: "branch", ref: targetRef, hash: null };
          var bHash = r.branches[targetRef];
          var bTree = bHash ? r.commits[bHash].tree : {};
          r.index = cloneMap(bTree);
          writeWorkdirMap(vfs, state.cwd, bTree);
          r.reflog.unshift({ hash: bHash || "", action: "checkout", message: "checkout: switching to " + targetRef });
          return { out: "Switched to branch '" + targetRef + "'\n", code: 0 };
        }
        var commitH = parseRevSpec(r, targetRef);
        if (commitH && r.commits[commitH]) {
          r.HEAD = { type: "detached", ref: null, hash: commitH };
          var cTree = r.commits[commitH].tree;
          r.index = cloneMap(cTree);
          writeWorkdirMap(vfs, state.cwd, cTree);
          return { out: "Note: switching to '" + commitH + "'. HEAD is now detached.\n", code: 0 };
        }
        return { out: "error: pathspec '" + targetRef + "' did not match any branch or commit\n", code: 1 };
      }

      if (sub === "merge") {
        if (rest.indexOf("--abort") !== -1) {
          var hhM = getHeadCommit(r);
          var tM = hhM ? r.commits[hhM].tree : {};
          r.mergeState = null; r.index = cloneMap(tM); writeWorkdirMap(vfs, state.cwd, tM);
          return { out: "", code: 0 };
        }
        if (rest.indexOf("--continue") !== -1) {
          return handleGit(["commit", "--no-edit"]);
        }
        var noFf = rest.indexOf("--no-ff") !== -1;
        var squash = rest.indexOf("--squash") !== -1;
        var srcBranch = rest.find(function (a) { return a.charAt(0) !== "-"; });
        var themH = parseRevSpec(r, srcBranch);
        if (!themH) return { out: "merge: " + srcBranch + " - not something we can merge\n", code: 1 };
        var ourH = getHeadCommit(r);
        if (ourH === themH) return { out: "Already up to date.\n", code: 0 };
        var lca = findLCA(r, ourH, themH);
        if (lca === themH) return { out: "Already up to date.\n", code: 0 };
        if (lca === ourH && !noFf && !squash) {
          var fastTree = r.commits[themH].tree;
          advanceHead(themH, "merge " + srcBranch + ": Fast-forward");
          r.index = cloneMap(fastTree);
          writeWorkdirMap(vfs, state.cwd, fastTree);
          return { out: "Updating " + ourH + ".." + themH + "\nFast-forward\n", code: 0 };
        }
        // 3-way merge
        var baseT = lca ? r.commits[lca].tree : {};
        var ourT = ourH ? r.commits[ourH].tree : {};
        var themT = r.commits[themH].tree;
        var mergedT = {};
        var conflicts = {};
        var keys = {};
        Object.keys(baseT).concat(Object.keys(ourT), Object.keys(themT)).forEach(function (k) { keys[k] = true; });
        Object.keys(keys).sort().forEach(function (p) {
          var bv = baseT[p], ov = ourT[p], tv = themT[p];
          if (ov === tv) { if (ov !== undefined) mergedT[p] = ov; }
          else if (ov === bv) { if (tv !== undefined) mergedT[p] = tv; }
          else if (tv === bv) { if (ov !== undefined) mergedT[p] = ov; }
          else {
            conflicts[p] = true;
            mergedT[p] = "<<<<<<< HEAD\n" + (ov || "") + (ov && ov.slice(-1) !== "\n" ? "\n" : "") + "=======\n" + (tv || "") + (tv && tv.slice(-1) !== "\n" ? "\n" : "") + ">>>>>>> " + srcBranch + "\n";
          }
        });
        writeWorkdirMap(vfs, state.cwd, mergedT);
        if (Object.keys(conflicts).length) {
          r.index = cloneMap(mergedT);
          r.mergeState = { inProgress: true, mergingBranch: srcBranch, mergingHash: themH, conflicts: conflicts };
          var cList = Object.keys(conflicts).map(function (p) { return "CONFLICT (content): Merge conflict in " + p; }).join("\n");
          return { out: cList + "\nAutomatic merge failed; fix conflicts and then commit the result.\n", code: 1 };
        }
        r.index = cloneMap(mergedT);
        if (squash) {
          return { out: "Squash commit -- not updating HEAD\n", code: 0 };
        }
        var mc = createCommitObj("Merge branch '" + srcBranch + "'", [ourH, themH], mergedT);
        advanceHead(mc.hash, "merge " + srcBranch);
        return { out: "Merge made by the 'ort' strategy.\n", code: 0 };
      }

      if (sub === "cherry-pick") {
        var cpHash = parseRevSpec(r, rest[0]);
        var cpCommit = r.commits[cpHash];
        if (!cpCommit) return { out: "fatal: bad revision '" + rest[0] + "'\n", code: 128 };
        var parTree = cpCommit.parents[0] ? r.commits[cpCommit.parents[0]].tree : {};
        var curH2 = getHeadCommit(r);
        var curT2 = cloneMap(curH2 ? r.commits[curH2].tree : {});
        Object.keys(cpCommit.tree).forEach(function (p) {
          if (cpCommit.tree[p] !== parTree[p]) curT2[p] = cpCommit.tree[p];
        });
        r.index = cloneMap(curT2);
        writeWorkdirMap(vfs, state.cwd, curT2);
        var newCp = createCommitObj(cpCommit.message, curH2 ? [curH2] : [], curT2);
        advanceHead(newCp.hash, "cherry-pick: " + cpCommit.message);
        return { out: "[" + (r.HEAD.type === "branch" ? r.HEAD.ref : "detached") + " " + newCp.hash + "] " + cpCommit.message + "\n", code: 0 };
      }

      if (sub === "rebase") {
        var ontoB = rest.find(function (a) { return a.charAt(0) !== "-"; });
        var ontoH = parseRevSpec(r, ontoB);
        var curH3 = getHeadCommit(r);
        var lcaR = findLCA(r, curH3, ontoH);
        var replay = [];
        var walk = curH3;
        while (walk && walk !== lcaR) { replay.unshift(r.commits[walk]); walk = r.commits[walk].parents[0]; }
        var baseHash = ontoH;
        var curTree = cloneMap(ontoH ? r.commits[ontoH].tree : {});
        replay.forEach(function (cmR) {
          var pTree = cmR.parents[0] ? r.commits[cmR.parents[0]].tree : {};
          Object.keys(cmR.tree).forEach(function (k) { if (cmR.tree[k] !== pTree[k]) curTree[k] = cmR.tree[k]; });
          var replayed = createCommitObj(cmR.message, baseHash ? [baseHash] : [], curTree);
          baseHash = replayed.hash;
        });
        advanceHead(baseHash, "rebase: onto " + ontoB);
        r.index = cloneMap(curTree);
        writeWorkdirMap(vfs, state.cwd, curTree);
        return { out: "Successfully rebased and updated " + (r.HEAD.type === "branch" ? "refs/heads/" + r.HEAD.ref : "HEAD") + ".\n", code: 0 };
      }

      if (sub === "reset") {
        var mode = "mixed";
        if (rest.indexOf("--soft") !== -1) mode = "soft";
        else if (rest.indexOf("--hard") !== -1) mode = "hard";
        var specR = rest.find(function (a) { return a.charAt(0) !== "-"; }) || "HEAD";
        var targetH = parseRevSpec(r, specR);
        if (!targetH) return { out: "fatal: Failed to resolve '" + specR + "' as a valid ref.\n", code: 128 };
        advanceHead(targetH, "reset: moving to " + specR);
        if (mode === "mixed" || mode === "hard") r.index = cloneMap(r.commits[targetH].tree);
        if (mode === "hard") writeWorkdirMap(vfs, state.cwd, r.commits[targetH].tree);
        return { out: (mode === "hard" ? "HEAD is now at " + targetH + " " + r.commits[targetH].message + "\n" : ""), code: 0 };
      }

      if (sub === "revert") {
        var revSpec = rest.find(function (a) { return a.charAt(0) !== "-"; });
        var revH = parseRevSpec(r, revSpec);
        var revC = r.commits[revH];
        if (!revC) return { out: "fatal: bad revision '" + revSpec + "'\n", code: 128 };
        var pTreeR = revC.parents[0] ? r.commits[revC.parents[0]].tree : {};
        var headH4 = getHeadCommit(r);
        var nextT = cloneMap(headH4 ? r.commits[headH4].tree : {});
        Object.keys(revC.tree).forEach(function (k) {
          if (revC.tree[k] !== pTreeR[k]) {
            if (k in pTreeR) nextT[k] = pTreeR[k];
            else delete nextT[k];
          }
        });
        r.index = cloneMap(nextT);
        writeWorkdirMap(vfs, state.cwd, nextT);
        var rvC = createCommitObj('Revert "' + revC.message + '"', [headH4], nextT);
        advanceHead(rvC.hash, "revert: " + revC.message);
        return { out: "[" + (r.HEAD.type === "branch" ? r.HEAD.ref : "HEAD") + " " + rvC.hash + "] " + rvC.message + "\n", code: 0 };
      }

      if (sub === "stash") {
        var sSub = rest[0] || "push";
        if (sSub === "list") {
          return { out: r.stashes.map(function (s, i) { return "stash@{" + i + "}: WIP on " + s.branch + ": " + s.message; }).join("\n") + (r.stashes.length ? "\n" : ""), code: 0 };
        }
        if (sSub === "pop" || sSub === "apply") {
          var stItem = sSub === "pop" ? r.stashes.shift() : r.stashes[0];
          if (!stItem) return { out: "error: No stash entries found.\n", code: 1 };
          r.index = cloneMap(stItem.index);
          writeWorkdirMap(vfs, state.cwd, stItem.workdir);
          return { out: (sSub === "pop" ? "Dropped refs/stash@{0}\n" : ""), code: 0 };
        }
        if (sSub === "drop") { r.stashes.shift(); return { out: "", code: 0 }; }
        var smsg = "WIP";
        var mi = rest.indexOf("-m");
        if (mi !== -1 && rest[mi + 1]) smsg = rest[mi + 1];
        var hhS = getHeadCommit(r);
        var hTreeS = hhS ? r.commits[hhS].tree : {};
        r.stashes.unshift({ message: smsg, branch: r.HEAD.type === "branch" ? r.HEAD.ref : "HEAD", index: cloneMap(r.index), workdir: getWorkdirMap(vfs, state.cwd) });
        r.index = cloneMap(hTreeS);
        writeWorkdirMap(vfs, state.cwd, hTreeS);
        return { out: "Saved working directory and index state: " + smsg + "\n", code: 0 };
      }

      if (sub === "tag") {
        if (!rest.length) {
          return { out: Object.keys(r.tags).sort().join("\n") + (Object.keys(r.tags).length ? "\n" : ""), code: 0 };
        }
        var delT = rest.indexOf("-d") !== -1;
        if (delT) {
          var tnD = rest.find(function (a) { return a !== "-d"; });
          delete r.tags[tnD];
          return { out: "Deleted tag '" + tnD + "'\n", code: 0 };
        }
        var ann = rest.indexOf("-a") !== -1;
        var tMsg = "";
        var tMi = rest.indexOf("-m");
        if (tMi !== -1 && rest[tMi + 1]) tMsg = rest[tMi + 1];
        var tName = rest.find(function (a, i) { return a.charAt(0) !== "-" && (tMi === -1 || i !== tMi + 1); });
        r.tags[tName] = { target: getHeadCommit(r), annotated: ann, message: tMsg };
        return { out: "", code: 0 };
      }

      if (sub === "remote") {
        if (rest[0] === "-v" || !rest.length) {
          var rl = [];
          Object.keys(r.remotes).forEach(function (rn) {
            if (rest[0] === "-v") rl.push(rn + "\t" + r.remotes[rn].url + " (fetch)\n" + rn + "\t" + r.remotes[rn].url + " (push)");
            else rl.push(rn);
          });
          return { out: rl.join("\n") + (rl.length ? "\n" : ""), code: 0 };
        }
        if (rest[0] === "add" && rest[1] && rest[2]) {
          var existing = state.remoteRegistry[rest[2]] ? JSON.parse(JSON.stringify(state.remoteRegistry[rest[2]])) : { url: rest[2], branches: {}, commits: {}, tags: {} };
          existing.url = rest[2];
          r.remotes[rest[1]] = existing;
          return { out: "", code: 0 };
        }
        if (rest[0] === "remove" && rest[1]) { delete r.remotes[rest[1]]; return { out: "", code: 0 }; }
      }

      if (sub === "fetch") {
        var rName = rest[0] || "origin";
        var remF = r.remotes[rName];
        if (!remF) return { out: "fatal: '" + rName + "' does not appear to be a git repository\n", code: 128 };
        Object.keys(remF.commits || {}).forEach(function (h) { r.commits[h] = JSON.parse(JSON.stringify(remF.commits[h])); });
        return { out: "From " + remF.url + "\n * [fetched] -> " + rName + "\n", code: 0 };
      }

      if (sub === "pull") {
        var remNameP = rest.find(function (a) { return a.charAt(0) !== "-"; }) || "origin";
        var brNameP = rest.filter(function (a) { return a.charAt(0) !== "-"; })[1] || (r.HEAD.type === "branch" ? r.HEAD.ref : "main");
        var remP = r.remotes[remNameP];
        if (!remP || !remP.branches[brNameP]) return { out: "fatal: couldn't find remote ref " + brNameP + "\n", code: 128 };
        Object.keys(remP.commits || {}).forEach(function (h) { r.commits[h] = JSON.parse(JSON.stringify(remP.commits[h])); });
        var remHash = remP.branches[brNameP];
        r.branches["__rem_" + remNameP + "/" + brNameP] = remHash;
        var resM = handleGit(["merge", "__rem_" + remNameP + "/" + brNameP]);
        delete r.branches["__rem_" + remNameP + "/" + brNameP];
        return resM;
      }

      if (sub === "push") {
        var nonFlags = rest.filter(function (a) { return a.charAt(0) !== "-"; });
        var rNamePush = nonFlags[0] || "origin";
        var bNamePush = nonFlags[1] || (r.HEAD.type === "branch" ? r.HEAD.ref : "main");
        if (!r.remotes[rNamePush]) return { out: "fatal: '" + rNamePush + "' does not appear to be a git repository\n", code: 128 };
        if (rest.indexOf("--tags") !== -1) {
          Object.keys(r.tags).forEach(function (t) { r.remotes[rNamePush].tags[t] = r.tags[t]; });
        }
        var localH = r.branches[bNamePush] || getHeadCommit(r);
        r.remotes[rNamePush].branches[bNamePush] = localH;
        if (localH && r.commits[localH]) {
          // Copy commit chain to remote
          var stack = [localH];
          while (stack.length) {
            var ch = stack.pop();
            if (!ch || r.remotes[rNamePush].commits[ch] || !r.commits[ch]) continue;
            r.remotes[rNamePush].commits[ch] = JSON.parse(JSON.stringify(r.commits[ch]));
            r.commits[ch].parents.forEach(function (p) { stack.push(p); });
          }
        }
        return { out: "To " + r.remotes[rNamePush].url + "\n * [new branch]      " + bNamePush + " -> " + bNamePush + "\n", code: 0 };
      }

      return { out: "git: '" + sub + "' is not supported in this sandbox\n", code: 1 };
    }

    // Minimal shell executor for commands.sh (handles quotes, heredocs, >, >>, &&, ;, echo, cat, mkdir, rm, mv, cp, touch, ls, pwd, cd, grep)
    var rawLines = String(scriptSrc || "").replace(/\r\n/g, "\n").split("\n");
    var idxLine = 0;
    while (idxLine < rawLines.length) {
      var line = rawLines[idxLine++].trim();
      if (!line || line.charAt(0) === "#") continue;
      while (line.slice(-1) === "\\" && idxLine < rawLines.length) line = line.slice(0, -1) + rawLines[idxLine++].trim();

      var hm = /<<(-?)\s*(['"]?)([A-Za-z0-9_]+)\2/.exec(line);
      var heredocContent = null;
      if (hm) {
        var buf = [];
        while (idxLine < rawLines.length) {
          var nextL = rawLines[idxLine++];
          if (nextL === hm[3]) break;
          buf.push(nextL);
        }
        heredocContent = buf.join("\n") + (buf.length ? "\n" : "");
      }

      // Split on unquoted ; or &&
      var tks = __cq_split_tokens(line);
      var groups = [];
      var curCmd = [];
      for (var ti = 0; ti < tks.length; ti++) {
        if (tks[ti] === ";" || tks[ti] === "&&") {
          if (curCmd.length) groups.push({ words: curCmd, op: tks[ti] });
          curCmd = [];
        } else curCmd.push(tks[ti]);
      }
      if (curCmd.length) groups.push({ words: curCmd, op: ";" });

      for (var gi = 0; gi < groups.length; gi++) {
        var words = groups[gi].words;
        // Handle > or >> redirection
        var redirOp = null, redirFile = null;
        var cleanWords = [];
        for (var wi = 0; wi < words.length; wi++) {
          if (words[wi] === ">" || words[wi] === ">>") {
            redirOp = words[wi];
            redirFile = unquote(words[++wi] || "");
          } else if (words[wi] === "<<" || words[wi] === "<<-") {
            wi++; // skip delim
          } else {
            cleanWords.push(unquote(words[wi]));
          }
        }
        var cmd = cleanWords[0] || "";
        var args = cleanWords.slice(1);
        var outStr = "";
        if (cmd === "git") {
          var gr = handleGit(args);
          outStr = gr.out;
          exitCode = gr.code;
        } else if (cmd === "echo") {
          outStr = args.join(" ") + "\n";
          exitCode = 0;
        } else if (cmd === "printf") {
          outStr = (args[0] || "").replace(/\\n/g, "\n");
          exitCode = 0;
        } else if (cmd === "cat") {
          if (heredocContent !== null) outStr = heredocContent;
          else args.forEach(function (p) { outStr += vfs.read(state.cwd, p) || ""; });
        } else if (cmd === "touch") {
          args.forEach(function (p) { if (!vfs.exists(state.cwd, p)) vfs.write(state.cwd, p, ""); });
        } else if (cmd === "mkdir") {
          args.filter(function (a) { return a !== "-p"; }).forEach(function (p) { vfs.mkdir(state.cwd, p, true); });
        } else if (cmd === "rm") {
          args.filter(function (a) { return a.charAt(0) !== "-"; }).forEach(function (p) { vfs.remove(state.cwd, p, true); });
        } else if (cmd === "mv" && args.length >= 2) {
          vfs.copy(state.cwd, args[0], args[1], true); vfs.remove(state.cwd, args[0], true);
        } else if (cmd === "cp" && args.length >= 2) {
          vfs.copy(state.cwd, args[0], args[1], true);
        } else if (cmd === "cd") {
          state.cwd = vfs.resolve(state.cwd, args[0] || "/workspace");
        } else if (cmd === "pwd") {
          outStr = state.cwd + "\n";
        } else if (cmd === "ls") {
          var es = vfs.listDir(state.cwd, args.find(function (a) { return a.charAt(0) !== "-"; }) || ".") || [];
          outStr = es.filter(function (e) { return args.indexOf("-a") !== -1 || e.name.charAt(0) !== "."; }).map(function (e) { return e.name; }).join("\n") + "\n";
        }
        if (redirOp && redirFile) {
          if (redirOp === ">") vfs.write(state.cwd, redirFile, outStr);
          else vfs.append(state.cwd, redirFile, outStr);
        } else if (outStr) {
          push(outStr);
        }
        if (groups[gi].op === "&&" && exitCode !== 0) break;
      }
    }
    return { logs: logs, exitCode: exitCode };
  }

  function unquote(w) {
    if (w.length >= 2 && ((w.charAt(0) === '"' && w.charAt(w.length - 1) === '"') || (w.charAt(0) === "'" && w.charAt(w.length - 1) === "'"))) {
      return w.slice(1, -1);
    }
    return w;
  }

  var setups = [];
  var remoteSeedFile = null;
  var learnerNonCmd = [];
  var entryScript = null;
  inputFiles.forEach(function (f) {
    if (f.name === ".cq-setup.sh") setups.push(f);
    else if (f.name === ".cq-remotes.json") remoteSeedFile = f;
    else if (f.name === "commands.sh" || (!entryScript && /\.sh$/.test(f.name) && f.name.indexOf(".cq-") !== 0)) entryScript = f;
    else learnerNonCmd.push(f);
  });
  if (!entryScript) entryScript = { name: "commands.sh", content: source || "" };

  var vfs = __cq_create_vfs("/workspace", []);
  var remoteRegistry = {
    "https://github.com/codequest/starter-app.git": {
      url: "https://github.com/codequest/starter-app.git",
      defaultBranch: "main",
      branches: { main: "a1b2c3d" },
      commits: {
        a1b2c3d: { hash: "a1b2c3d", message: "Initial commit", parents: [], tree: { "README.md": "# Starter App\n", "app.js": "console.log('ready');\n" }, author: "CodeQuest <bot@codequest.local>", seq: 1 }
      },
      tags: {},
    }
  };
  if (remoteSeedFile) {
    try { Object.assign(remoteRegistry, JSON.parse(remoteSeedFile.content)); } catch (e) {}
  }

  var state = { cwd: "/workspace", repo: createRepoState(), remoteRegistry: remoteRegistry };

  try {
    setups.forEach(function (s) { runCommands(vfs, state, s.content, true); });
    // Overlay any learner-edited non-script files (like .gitignore or conflict-resolved files)
    learnerNonCmd.forEach(function (f) { vfs.write(state.cwd, f.name, f.content); });
    var res = runCommands(vfs, state, entryScript.content, false);
    var r = state.repo;
    var outJoined = res.logs.join("\n").replace(/[ \t]+$/gm, "").trim();

    function buildLog(branchOrHead) {
      var h = branchOrHead ? parseRevSpec(r, branchOrHead) : getHeadCommit(r);
      var list = [];
      var seen = {};
      while (h && !seen[h] && r.commits[h]) {
        seen[h] = true;
        list.push({ hash: r.commits[h].hash, message: r.commits[h].message, parents: r.commits[h].parents.slice(), files: Object.keys(r.commits[h].tree) });
        h = r.commits[h].parents[0] || null;
      }
      return list;
    }

    var gitApi = {
      initialized: function () { return r.initialized; },
      branch: function () { return r.HEAD.type === "branch" ? r.HEAD.ref : null; },
      detached: function () { return r.HEAD.type === "detached"; },
      branches: function () { return Object.keys(r.branches).sort(); },
      head: function () { return getHeadCommit(r); },
      headMessage: function () { var h = getHeadCommit(r); return h && r.commits[h] ? r.commits[h].message : null; },
      log: buildLog,
      staged: function () {
        var h = getHeadCommit(r);
        var ht = h ? r.commits[h].tree : {};
        return Object.keys(r.index).filter(function (p) { return r.index[p] !== ht[p]; }).sort();
      },
      conflicts: function () { return r.mergeState && r.mergeState.conflicts ? Object.keys(r.mergeState.conflicts) : []; },
      tags: function () { return Object.keys(r.tags).sort(); },
      stashes: function () { return r.stashes.slice(); },
      remotes: function () { return cloneMap(r.remotes); },
      remoteBranch: function (rem, br) { return r.remotes[rem] && r.remotes[rem].branches[br] || null; },
      remoteTags: function (rem) { return r.remotes[rem] ? Object.keys(r.remotes[rem].tags || {}) : []; },
      fileAt: function (rev, path) {
        var h = parseRevSpec(r, rev);
        return h && r.commits[h] ? (r.commits[h].tree[path] !== undefined ? r.commits[h].tree[path] : null) : null;
      },
      config: function (k) { return r.config[k]; },
    };

    var helpers = {
      $git: gitApi,
      $logs: function () { return res.logs.slice(); },
      $out: function () { return outJoined; },
      $exit: function () { return res.exitCode; },
      $file: function (p) { return vfs.read(state.cwd, p); },
      $exists: function (p) { return vfs.exists(state.cwd, p); },
      $files: function () { return vfs.allFiles(state.cwd, state.cwd).filter(function (p) { return p !== "commands.sh" && p.indexOf(".cq-") !== 0; }); },
    };
    return Promise.resolve(__cq_evaluate_tests(source, tests, res.logs, res.exitCode, null, helpers));
  } catch (e) {
    var msg = e && e.message ? e.message : String(e);
    return Promise.resolve(__cq_evaluate_tests(source, tests, [], 1, msg, {
      $git: { initialized: function () { return false; }, branches: function () { return []; }, log: function () { return []; }, staged: function () { return []; }, tags: function () { return []; }, stashes: function () { return []; }, conflicts: function () { return []; } },
      $logs: function () { return []; }, $out: function () { return ""; }, $exit: function () { return 1; },
      $file: function () { return null; }, $exists: function () { return false; }, $files: function () { return []; },
    }));
  }
}
`;

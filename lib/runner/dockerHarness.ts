import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { YAML_PARSER_SOURCE } from "./yamlParser.ts";

/**
 * Zero-network Docker Engine, Dockerfile & Docker Compose simulator.
 * Shared by the browser Web Worker (lib/runner/runDocker.ts) and scripts/verify-content.ts.
 *
 *   __cq_docker_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const DOCKER_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  YAML_PARSER_SOURCE +
  "\n" +
  String.raw`
function __cq_docker_run(inputFiles, source, tests) {
  function shortId(seed) {
    var h = 0x811c9dc5;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return ((h >>> 0).toString(16)).padStart(12, "0");
  }

  function parseIgnore(txt) {
    if (!txt) return [];
    return txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== "#"; });
  }

  function isIgnored(relPath, patterns) {
    var clean = relPath.replace(/^\.\//, "");
    var parts = clean.split("/");
    return patterns.some(function (pat) {
      var p = pat.replace(/\/$/, "");
      var rx = __cq_glob_to_regex(p);
      if (rx.test(clean) || rx.test(parts[0])) return true;
      return parts.some(function (seg) { return rx.test(seg); });
    });
  }

  function joinLogicalLines(text) {
    var lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
    var out = [];
    var buf = "";
    for (var i = 0; i < lines.length; i++) {
      var trimmed = lines[i].trim();
      if (!buf && (!trimmed || trimmed.charAt(0) === "#")) continue;
      if (trimmed.slice(-1) === "\\") {
        buf += trimmed.slice(0, -1) + " ";
      } else {
        buf += trimmed;
        if (buf.trim()) out.push(buf.trim());
        buf = "";
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }

  function parseArgList(valStr) {
    var s = valStr.trim();
    if (s.charAt(0) === "[") {
      try {
        var parsed = JSON.parse(s);
        if (Array.isArray(parsed)) return { form: "exec", value: parsed.map(String) };
      } catch (e) {
        throw new Error("Invalid JSON exec-form array: " + s);
      }
    }
    return { form: "shell", value: s };
  }

  function parseDockerfileAst(text) {
    var lines = joinLogicalLines(text);
    var stages = [];
    var current = null;
    lines.forEach(function (ln) {
      var m = /^([A-Za-z]+)\s+([\s\S]*)$/.exec(ln);
      if (!m) throw new Error("Invalid Dockerfile instruction: " + ln);
      var cmd = m[1].toUpperCase();
      var rest = m[2].trim();
      if (cmd === "FROM") {
        var fm = /^(\S+)(?:\s+AS\s+([A-Za-z0-9_.-]+))?$/i.exec(rest);
        if (!fm) throw new Error("Invalid FROM instruction: " + ln);
        current = { baseImage: fm[1], name: fm[2] || null, instructions: [] };
        stages.push(current);
      } else {
        if (!current) throw new Error("Dockerfile instruction before FROM: " + ln);
        current.instructions.push({ cmd: cmd, raw: rest, line: ln });
      }
    });
    if (!stages.length) throw new Error("Dockerfile must contain at least one FROM instruction");
    return { stages: stages };
  }

  function expandVars(str, vars) {
    return String(str).replace(/\$\{([A-Za-z_]\w*)\}|\$([A-Za-z_]\w*)/g, function (m, a, b) {
      var k = a || b;
      return k in vars ? vars[k] : m;
    });
  }

  function buildImage(daemon, tag, dfPath, buildArgs, targetStage, vfs, buildLogs) {
    var dfSrc = vfs.read("/workspace", dfPath);
    if (dfSrc === null) throw new Error("unable to prepare context: unable to evaluate Dockerfile at " + dfPath);
    var ast = parseDockerfileAst(dfSrc);
    var ignorePatterns = parseIgnore(vfs.read("/workspace", ".dockerignore"));
    var stageMap = {};
    var lastImage = null;
    var stepNo = 0;
    var totalSteps = ast.stages.reduce(function (acc, s) { return acc + 1 + s.instructions.length; }, 0);

    for (var si = 0; si < ast.stages.length; si++) {
      var st = ast.stages[si];
      stepNo++;
      var env = {};
      var argsMap = Object.assign({}, buildArgs || {});
      var workdir = "/";
      var user = "root";
      var expose = [];
      var labels = {};
      var volumes = [];
      var runs = [];
      var copiedFiles = [];
      var stageFs = {};
      var cmdSpec = null;
      var entrypointSpec = null;
      var healthcheckSpec = null;
      var layers = [];

      var baseResolved = expandVars(st.baseImage, argsMap);
      buildLogs.push("Step " + stepNo + "/" + totalSteps + " : FROM " + baseResolved + (st.name ? " AS " + st.name : ""));
      layers.push("FROM " + baseResolved);

      for (var ii = 0; ii < st.instructions.length; ii++) {
        var ins = st.instructions[ii];
        stepNo++;
        buildLogs.push("Step " + stepNo + "/" + totalSteps + " : " + ins.cmd + " " + ins.raw);
        layers.push(ins.cmd + " " + ins.raw);

        var varsAll = Object.assign({}, argsMap, env);
        if (ins.cmd === "ARG") {
          var am = /^([A-Za-z_]\w*)(?:=(.*))?$/.exec(ins.raw);
          if (am && !(am[1] in argsMap) && am[2] !== undefined) argsMap[am[1]] = am[2].replace(/^["']|["']$/g, "");
        } else if (ins.cmd === "ENV") {
          if (ins.raw.indexOf("=") !== -1) {
            var pairs = ins.raw.match(/[A-Za-z_]\w*=(?:"[^"]*"|'[^']*'|[^\s]+)/g) || [];
            pairs.forEach(function (kv) {
              var eq = kv.indexOf("=");
              env[kv.slice(0, eq)] = expandVars(kv.slice(eq + 1).replace(/^["']|["']$/g, ""), varsAll);
            });
          } else {
            var sp = ins.raw.search(/\s/);
            if (sp > 0) env[ins.raw.slice(0, sp)] = expandVars(ins.raw.slice(sp + 1).trim(), varsAll);
          }
        } else if (ins.cmd === "WORKDIR") {
          var wd = expandVars(ins.raw, varsAll);
          workdir = wd.charAt(0) === "/" ? wd : (workdir === "/" ? "/" : workdir + "/") + wd;
        } else if (ins.cmd === "USER") {
          user = expandVars(ins.raw.split(/\s+/)[0], varsAll);
        } else if (ins.cmd === "EXPOSE") {
          ins.raw.split(/\s+/).forEach(function (p) { if (p) expose.push(expandVars(p, varsAll)); });
        } else if (ins.cmd === "LABEL") {
          var lp = ins.raw.match(/[A-Za-z0-9_.-]+=(?:"[^"]*"|'[^']*'|[^\s]+)/g) || [];
          lp.forEach(function (kv) { var eq = kv.indexOf("="); labels[kv.slice(0, eq)] = kv.slice(eq + 1).replace(/^["']|["']$/g, ""); });
        } else if (ins.cmd === "VOLUME") {
          var vp = parseArgList(ins.raw);
          (Array.isArray(vp.value) ? vp.value : vp.value.split(/\s+/)).forEach(function (v) { volumes.push(v); });
        } else if (ins.cmd === "RUN") {
          runs.push(ins.raw);
          // Simulate creating artifacts if RUN builds something common like dist/ or out/
          if (/\bnpm\s+run\s+build\b/.test(ins.raw)) stageFs[(workdir === "/" ? "" : workdir + "/") + "dist/index.js"] = "// built bundle\n";
          if (/\bgo\s+build\b/.test(ins.raw)) {
            var om = /-o\s+(\S+)/.exec(ins.raw);
            stageFs[(workdir === "/" ? "" : workdir + "/") + (om ? om[1] : "app")] = "<binary>";
          }
        } else if (ins.cmd === "COPY" || ins.cmd === "ADD") {
          var tokens = ins.raw.split(/\s+/);
          var fromStage = null;
          var paths = [];
          tokens.forEach(function (t) {
            if (t.indexOf("--from=") === 0) fromStage = t.slice(7);
            else if (t.indexOf("--") === 0) {}
            else paths.push(expandVars(t, varsAll));
          });
          if (paths.length < 2) throw new Error(ins.cmd + " requires source and destination: " + ins.line);
          var dst = paths[paths.length - 1];
          var srcs = paths.slice(0, -1);
          if (fromStage !== null) {
            var srcSt = stageMap[fromStage];
            if (!srcSt) throw new Error("COPY --from=" + fromStage + ": stage '" + fromStage + "' not found");
            srcs.forEach(function (s) {
              var normS = s.replace(/^\.\//, "");
              var prefixS = normS.replace(/\/$/, "") + "/";
              var matched = Object.keys(srcSt.fs).filter(function (f) { return f === normS || f.indexOf(prefixS) === 0 || (s.charAt(0) === "/" && f === s); });
              // Always track requested copy path even if simulated RUN created or copied
              copiedFiles.push(s);
              matched.forEach(function (m) {
                stageFs[m] = srcSt.fs[m];
              });
            });
          } else {
            var ctxFiles = vfs.allFiles("/workspace", "/workspace").filter(function (f) {
              return f !== "commands.sh" && f.indexOf(".cq-") !== 0;
            });
            srcs.forEach(function (s) {
              var cleanS = s.replace(/^\.\//, "");
              if (cleanS === "." || cleanS === "") {
                ctxFiles.forEach(function (cf) {
                  if (!isIgnored(cf, ignorePatterns)) {
                    copiedFiles.push(cf);
                    stageFs[(workdir === "/" ? "" : workdir + "/") + cf] = vfs.read("/workspace", cf);
                  }
                });
              } else if (/[*?]/.test(cleanS)) {
                var rx = __cq_glob_to_regex(cleanS);
                ctxFiles.filter(function (cf) { return rx.test(cf) && !isIgnored(cf, ignorePatterns); }).forEach(function (cf) {
                  copiedFiles.push(cf);
                  stageFs[(workdir === "/" ? "" : workdir + "/") + cf] = vfs.read("/workspace", cf);
                });
              } else {
                var foundF = ctxFiles.filter(function (cf) { return (cf === cleanS || cf.indexOf(cleanS.replace(/\/$/, "") + "/") === 0) && !isIgnored(cf, ignorePatterns); });
                if (!foundF.length && !vfs.exists("/workspace", cleanS)) {
                  throw new Error("COPY failed: file not found in build context: " + s);
                }
                foundF.forEach(function (cf) {
                  copiedFiles.push(cf);
                  stageFs[(workdir === "/" ? "" : workdir + "/") + cf] = vfs.read("/workspace", cf);
                });
              }
            });
          }
        } else if (ins.cmd === "CMD") {
          cmdSpec = parseArgList(ins.raw);
        } else if (ins.cmd === "ENTRYPOINT") {
          entrypointSpec = parseArgList(ins.raw);
        } else if (ins.cmd === "HEALTHCHECK") {
          healthcheckSpec = ins.raw;
        }
      }

      var imgObj = {
        id: shortId(tag + ":" + si),
        tag: tag,
        baseImage: baseResolved,
        stageName: st.name,
        workdir: workdir,
        user: user,
        env: env,
        args: argsMap,
        expose: expose,
        labels: labels,
        volumes: volumes,
        runs: runs,
        copiedFiles: copiedFiles,
        cmd: cmdSpec,
        entrypoint: entrypointSpec,
        healthcheck: healthcheckSpec,
        layers: layers,
        fs: stageFs,
        stagesCount: ast.stages.length,
        instructions: ast.stages[ast.stages.length - 1].instructions,
      };
      if (st.name) stageMap[st.name] = imgObj;
      lastImage = imgObj;
      if (targetStage && st.name === targetStage) break;
    }

    var canonicalTag = tag.indexOf(":") === -1 ? tag + ":latest" : tag;
    lastImage.tag = canonicalTag;
    daemon.images[canonicalTag] = lastImage;
    daemon.images[tag] = lastImage;
    buildLogs.push("Successfully built " + lastImage.id);
    buildLogs.push("Successfully tagged " + canonicalTag);
    return lastImage;
  }

  function runCommands(vfs, daemon, scriptSrc, silent) {
    var logs = [];
    var exitCode = 0;

    function push(s) {
      if (silent || !s) return;
      String(s).replace(/\n$/, "").split("\n").forEach(function (l) { logs.push(l); });
    }

    function createContainer(opts) {
      var cid = shortId((opts.name || "c") + ":" + daemon.cSeq++);
      var cname = opts.name || ("container_" + daemon.cSeq);
      var cObj = {
        id: cid,
        name: cname,
        image: opts.image,
        status: "Up",
        running: true,
        ports: opts.ports || [],
        env: opts.env || {},
        mounts: opts.mounts || [],
        networks: opts.networks || ["bridge"],
        network: (opts.networks && opts.networks[0]) || "bridge",
        restart: opts.restart || "no",
        command: opts.command || null,
        logs: ["[" + cname + "] started from " + opts.image],
      };
      daemon.containers[cname] = cObj;
      return cObj;
    }

    function handleDocker(args) {
      var sub = args[0] || "";
      var rest = args.slice(1);

      if (sub === "build") {
        var tag = "app:latest", dfFile = "Dockerfile", targetSt = null, bArgs = {};
        for (var i = 0; i < rest.length; i++) {
          if (rest[i] === "-t" || rest[i] === "--tag") tag = rest[++i];
          else if (rest[i] === "-f" || rest[i] === "--file") dfFile = rest[++i];
          else if (rest[i] === "--target") targetSt = rest[++i];
          else if (rest[i] === "--build-arg") {
            var kv = rest[++i] || "";
            var eq = kv.indexOf("=");
            if (eq > 0) bArgs[kv.slice(0, eq)] = kv.slice(eq + 1);
          }
        }
        var bl = [];
        buildImage(daemon, tag, dfFile, bArgs, targetSt, vfs, bl);
        return { out: bl.join("\n") + "\n", code: 0 };
      }

      if (sub === "images" || (sub === "image" && rest[0] === "ls")) {
        var rows = ["REPOSITORY\tTAG\tIMAGE ID"];
        var seenId = {};
        Object.keys(daemon.images).forEach(function (k) {
          var im = daemon.images[k];
          if (seenId[im.id]) return; seenId[im.id] = true;
          var sp = im.tag.split(":");
          rows.push(sp[0] + "\t" + (sp[1] || "latest") + "\t" + im.id);
        });
        return { out: rows.join("\n") + "\n", code: 0 };
      }

      if (sub === "tag" && rest.length >= 2) {
        var srcImg = daemon.images[rest[0]] || daemon.images[rest[0] + ":latest"];
        if (!srcImg) return { out: "Error response from daemon: No such image: " + rest[0] + "\n", code: 1 };
        var cloned = Object.assign({}, srcImg, { tag: rest[1].indexOf(":") === -1 ? rest[1] + ":latest" : rest[1] });
        daemon.images[cloned.tag] = cloned;
        daemon.images[rest[1]] = cloned;
        return { out: "", code: 0 };
      }

      if (sub === "rmi" || (sub === "image" && rest[0] === "rm")) {
        var rmiTargets = (sub === "image" ? rest.slice(1) : rest).filter(function (a) { return a.charAt(0) !== "-"; });
        rmiTargets.forEach(function (t) { delete daemon.images[t]; delete daemon.images[t + ":latest"]; });
        return { out: rmiTargets.map(function (t) { return "Untagged: " + t; }).join("\n") + "\n", code: 0 };
      }

      if (sub === "run") {
        var cname = null, detach = false, ports = [], cEnv = {}, mounts = [], nets = [], restart = "no", imgName = null, cmdParts = [];
        for (var ri = 0; ri < rest.length; ri++) {
          var ra = rest[ri];
          if (ra === "-d" || ra === "--detach" || ra === "-it" || ra === "-i" || ra === "-t" || ra === "--rm") {
            if (ra === "-d" || ra === "--detach") detach = true;
          } else if (ra === "--name") cname = rest[++ri];
          else if (ra === "-p" || ra === "--publish") ports.push(rest[++ri]);
          else if (ra === "-e" || ra === "--env") {
            var ekv = rest[++ri] || ""; var eqi = ekv.indexOf("=");
            if (eqi > 0) cEnv[ekv.slice(0, eqi)] = ekv.slice(eqi + 1);
          } else if (ra === "-v" || ra === "--volume") mounts.push(rest[++ri]);
          else if (ra === "--network" || ra === "--net") nets = [rest[++ri]];
          else if (ra === "--restart") restart = rest[++ri];
          else if (!imgName && ra.charAt(0) !== "-") imgName = ra;
          else if (imgName) cmdParts.push(ra);
        }
        if (!imgName) return { out: "docker: 'run' requires an image name\n", code: 125 };
        // Ensure named volumes exist
        mounts.forEach(function (m) {
          var src = m.split(":")[0];
          if (src && src.charAt(0) !== "." && src.charAt(0) !== "/") daemon.volumes[src] = daemon.volumes[src] || { name: src, driver: "local" };
        });
        var cObj = createContainer({ name: cname, image: imgName, ports: ports, env: cEnv, mounts: mounts, networks: nets.length ? nets : ["bridge"], restart: restart, command: cmdParts.join(" ") || null });
        if (cmdParts.length && cmdParts[0] === "echo") cObj.logs.push(cmdParts.slice(1).join(" "));
        return { out: (detach ? cObj.id : cObj.logs.join("\n")) + "\n", code: 0 };
      }

      if (sub === "ps" || (sub === "container" && rest[0] === "ls")) {
        var showAll = rest.indexOf("-a") !== -1 || rest.indexOf("--all") !== -1;
        var psLines = ["CONTAINER ID\tIMAGE\tSTATUS\tPORTS\tNAMES"];
        Object.keys(daemon.containers).forEach(function (k) {
          var c = daemon.containers[k];
          if (!showAll && !c.running) return;
          psLines.push(c.id.slice(0, 12) + "\t" + c.image + "\t" + c.status + "\t" + c.ports.join(", ") + "\t" + c.name);
        });
        return { out: psLines.join("\n") + "\n", code: 0 };
      }

      if (sub === "stop" || sub === "start" || sub === "restart" || sub === "rm") {
        var targetsC = rest.filter(function (a) { return a.charAt(0) !== "-"; });
        targetsC.forEach(function (n) {
          var c = daemon.containers[n];
          if (!c) return;
          if (sub === "stop") { c.running = false; c.status = "Exited (0)"; }
          else if (sub === "start" || sub === "restart") { c.running = true; c.status = "Up"; }
          else if (sub === "rm") { delete daemon.containers[n]; }
        });
        return { out: targetsC.join("\n") + (targetsC.length ? "\n" : ""), code: 0 };
      }

      if (sub === "logs") {
        var cn = rest.find(function (a) { return a.charAt(0) !== "-"; });
        var cL = daemon.containers[cn];
        if (!cL) return { out: "Error: No such container: " + cn + "\n", code: 1 };
        return { out: cL.logs.join("\n") + "\n", code: 0 };
      }

      if (sub === "exec") {
        var eArgs = [];
        for (var ei = 0; ei < rest.length; ei++) if (rest[ei].charAt(0) !== "-" || eArgs.length) eArgs.push(rest[ei]);
        var ecName = eArgs[0];
        var ecCmd = eArgs.slice(1).join(" ");
        var ec = daemon.containers[ecName];
        if (!ec || !ec.running) return { out: "Error: container " + ecName + " is not running\n", code: 1 };
        var execOut = "exec[" + ecName + "]: " + ecCmd;
        if (eArgs[1] === "env") execOut = Object.keys(ec.env).map(function (k) { return k + "=" + ec.env[k]; }).join("\n");
        else if (eArgs[1] === "echo") execOut = eArgs.slice(2).join(" ");
        return { out: execOut + "\n", code: 0 };
      }

      if (sub === "inspect") {
        var targetI = rest.find(function (a) { return a.charAt(0) !== "-"; });
        var item = daemon.containers[targetI] || daemon.images[targetI] || daemon.images[targetI + ":latest"];
        if (!item) return { out: "[]\n", code: 1 };
        return { out: JSON.stringify([item], null, 2) + "\n", code: 0 };
      }

      if (sub === "network") {
        var nSub = rest[0];
        if (nSub === "create") {
          var nName = rest.filter(function (a) { return a.charAt(0) !== "-"; }).pop();
          daemon.networks[nName] = { name: nName, driver: "bridge", containers: [] };
          return { out: shortId("net:" + nName) + "\n", code: 0 };
        }
        if (nSub === "ls") {
          return { out: ["NAME\tDRIVER"].concat(Object.keys(daemon.networks).map(function (n) { return n + "\t" + daemon.networks[n].driver; })).join("\n") + "\n", code: 0 };
        }
        if (nSub === "rm" && rest[1]) { delete daemon.networks[rest[1]]; return { out: rest[1] + "\n", code: 0 }; }
        if (nSub === "connect" && rest[1] && rest[2]) {
          var cNet = daemon.containers[rest[2]];
          if (cNet && cNet.networks.indexOf(rest[1]) === -1) cNet.networks.push(rest[1]);
          return { out: "", code: 0 };
        }
      }

      if (sub === "volume") {
        var vSub = rest[0];
        if (vSub === "create") {
          var vName = rest.filter(function (a) { return a.charAt(0) !== "-"; }).pop();
          daemon.volumes[vName] = { name: vName, driver: "local" };
          return { out: vName + "\n", code: 0 };
        }
        if (vSub === "ls") {
          return { out: ["DRIVER\tVOLUME NAME"].concat(Object.keys(daemon.volumes).map(function (v) { return "local\t" + v; })).join("\n") + "\n", code: 0 };
        }
        if (vSub === "rm" && rest[1]) { delete daemon.volumes[rest[1]]; return { out: rest[1] + "\n", code: 0 }; }
      }

      if (sub === "compose") {
        var cSub = rest[0] || "ps";
        var cmpSrc = vfs.read("/workspace", "compose.yaml") || vfs.read("/workspace", "docker-compose.yml");
        if (!cmpSrc) return { out: "no configuration file provided: not found\n", code: 1 };
        var parsedCmp = __cq_parse_yaml(cmpSrc);
        if (parsedCmp.error) throw new Error(parsedCmp.error);
        var cmpDoc = parsedCmp.doc || {};
        daemon.compose = cmpDoc;
        if (cSub === "config") return { out: JSON.stringify(cmpDoc, null, 2) + "\n", code: 0 };
        if (cSub === "up") {
          var upOut = [];
          var services = cmpDoc.services || {};
          var topNets = Object.keys(cmpDoc.networks || {});
          var defaultNet = topNets[0] || "app_default";
          (topNets.length ? topNets : [defaultNet]).forEach(function (nn) {
            daemon.networks[nn] = { name: nn, driver: "bridge", containers: [] };
            upOut.push("Network " + nn + " Created");
          });
          Object.keys(cmpDoc.volumes || {}).forEach(function (vn) {
            daemon.volumes[vn] = { name: vn, driver: "local" };
            upOut.push("Volume " + vn + " Created");
          });
          Object.keys(services).forEach(function (svcName) {
            var svc = services[svcName] || {};
            var imgTag = svc.image || (svcName + ":latest");
            if (svc.build) {
              var bCtx = typeof svc.build === "string" ? svc.build : (svc.build.context || ".");
              var bDf = (typeof svc.build === "object" && svc.build.dockerfile) ? svc.build.dockerfile : "Dockerfile";
              var dfLookup = bCtx === "." ? bDf : (bCtx.replace(/^\.\//, "") + "/" + bDf);
              if (vfs.exists("/workspace", dfLookup)) {
                buildImage(daemon, imgTag, dfLookup, (typeof svc.build === "object" && svc.build.args) || {}, typeof svc.build === "object" ? svc.build.target : null, vfs, upOut);
              }
            }
            var envObj = {};
            if (Array.isArray(svc.environment)) svc.environment.forEach(function (e) { var i = String(e).indexOf("="); if (i > 0) envObj[e.slice(0, i)] = e.slice(i + 1); });
            else if (svc.environment && typeof svc.environment === "object") envObj = svc.environment;
            var svcNets = Array.isArray(svc.networks) ? svc.networks : (svc.networks && typeof svc.networks === "object" ? Object.keys(svc.networks) : [defaultNet]);
            createContainer({
              name: svc.container_name || svcName,
              image: imgTag,
              ports: (svc.ports || []).map(String),
              env: envObj,
              mounts: (svc.volumes || []).map(String),
              networks: svcNets,
              restart: svc.restart || "no",
            });
            upOut.push("Container " + (svc.container_name || svcName) + " Started");
          });
          daemon.composeUp = Object.keys(services);
          return { out: upOut.join("\n") + "\n", code: 0 };
        }
        if (cSub === "down") {
          var remVol = rest.indexOf("-v") !== -1 || rest.indexOf("--volumes") !== -1;
          daemon.composeUp.forEach(function (s) { delete daemon.containers[s]; });
          daemon.composeUp = [];
          if (remVol && cmpDoc.volumes) Object.keys(cmpDoc.volumes).forEach(function (v) { delete daemon.volumes[v]; });
          return { out: "Compose stack stopped\n", code: 0 };
        }
        if (cSub === "ps") {
          return { out: "NAME\tSTATUS\n" + daemon.composeUp.map(function (s) { return s + "\tUp"; }).join("\n") + "\n", code: 0 };
        }
      }

      return { out: "docker: '" + sub + "' is not supported in this sandbox\n", code: 1 };
    }

    var lines = String(scriptSrc || "").replace(/\r\n/g, "\n").split("\n");
    for (var li = 0; li < lines.length; li++) {
      var line = lines[li].trim();
      if (!line || line.charAt(0) === "#") continue;
      while (line.slice(-1) === "\\" && li + 1 < lines.length) line = line.slice(0, -1) + lines[++li].trim();
      var tks = __cq_split_tokens(line);
      var groups = [];
      var cur = [];
      tks.forEach(function (tk) {
        if (tk === ";" || tk === "&&") { if (cur.length) groups.push(cur); cur = []; }
        else cur.push(tk);
      });
      if (cur.length) groups.push(cur);

      for (var gi = 0; gi < groups.length; gi++) {
        var words = groups[gi].map(function (w) {
          if (w.length >= 2 && ((w.charAt(0) === '"' && w.charAt(w.length - 1) === '"') || (w.charAt(0) === "'" && w.charAt(w.length - 1) === "'"))) return w.slice(1, -1);
          return w;
        });
        var cmd = words[0];
        var args = words.slice(1);
        if (cmd === "docker") {
          var dr = handleDocker(args);
          push(dr.out);
          exitCode = dr.code;
        } else if (cmd === "docker-compose") {
          var dcr = handleDocker(["compose"].concat(args));
          push(dcr.out);
          exitCode = dcr.code;
        } else if (cmd === "echo") {
          push(args.join(" ") + "\n");
        } else if (cmd === "mkdir") {
          args.filter(function (a) { return a !== "-p"; }).forEach(function (d) { vfs.mkdir("/workspace", d, true); });
        } else if (cmd === "touch") {
          args.forEach(function (p) { if (!vfs.exists("/workspace", p)) vfs.write("/workspace", p, ""); });
        }
      }
    }
    return { logs: logs, exitCode: exitCode };
  }

  var setups = [];
  var projectFiles = [];
  var cmdScript = null;
  var hasDockerfile = false;
  var hasCompose = false;

  inputFiles.forEach(function (f) {
    if (f.name === ".cq-setup.sh") setups.push(f);
    else {
      if (f.name === "commands.sh" || (f.name.slice(-3) === ".sh" && f.name.indexOf(".cq-") !== 0)) cmdScript = f;
      if (f.name === "Dockerfile") hasDockerfile = true;
      if (f.name === "compose.yaml" || f.name === "docker-compose.yml") hasCompose = true;
      projectFiles.push(f);
    }
  });

  var vfs = __cq_create_vfs("/workspace", projectFiles);
  var daemon = {
    images: {},
    containers: {},
    networks: { bridge: { name: "bridge", driver: "bridge", containers: [] }, host: { name: "host", driver: "host", containers: [] } },
    volumes: {},
    compose: null,
    composeUp: [],
    cSeq: 1,
  };

  try {
    setups.forEach(function (s) { runCommands(vfs, daemon, s.content, true); });

    var autoScript = "";
    if (cmdScript) {
      autoScript = cmdScript.content;
    } else if (hasCompose) {
      autoScript = "docker compose up -d";
    } else if (hasDockerfile) {
      autoScript = "docker build -t app:latest .";
    }

    var res = runCommands(vfs, daemon, autoScript, false);
    var outJoined = res.logs.join("\n").replace(/[ \t]+$/gm, "").trim();

    var dfRaw = vfs.read("/workspace", "Dockerfile");
    var dfAst = dfRaw ? (function () { try { return parseDockerfileAst(dfRaw); } catch (e) { return null; } })() : null;

    var helpers = {
      $dockerfile: function () { return dfAst; },
      $image: function (tag) { var t = tag || "app:latest"; return daemon.images[t] || daemon.images[t + ":latest"] || null; },
      $images: function () { return Object.keys(daemon.images); },
      $container: function (name) { return daemon.containers[name] || null; },
      $containers: function (all) { return Object.keys(daemon.containers).map(function (k) { return daemon.containers[k]; }).filter(function (c) { return all || c.running; }); },
      $network: function (name) { return daemon.networks[name] || null; },
      $networks: function () { return Object.keys(daemon.networks); },
      $volume: function (name) { return daemon.volumes[name] || null; },
      $volumes: function () { return Object.keys(daemon.volumes); },
      $compose: function () { return daemon.compose ? Object.assign({}, daemon.compose, { upServices: daemon.composeUp.slice() }) : null; },
      $logs: function () { return res.logs.slice(); },
      $out: function () { return outJoined; },
      $exit: function () { return res.exitCode; },
      $file: function (p) { return vfs.read("/workspace", p); },
    };
    return Promise.resolve(__cq_evaluate_tests(source, tests, res.logs, res.exitCode, null, helpers));
  } catch (e) {
    var msg = e && e.message ? e.message : String(e);
    return Promise.resolve(__cq_evaluate_tests(source, tests, [], 1, msg, {
      $dockerfile: function () { return null; },
      $image: function () { return null; }, $images: function () { return []; },
      $container: function () { return null; }, $containers: function () { return []; },
      $network: function () { return null; }, $networks: function () { return []; },
      $volume: function () { return null; }, $volumes: function () { return []; },
      $compose: function () { return null; },
      $logs: function () { return []; }, $out: function () { return ""; }, $exit: function () { return 1; },
      $file: function () { return null; },
    }));
  }
}
`;

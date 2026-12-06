import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { YAML_PARSER_SOURCE } from "./yamlParser.ts";

/**
 * Zero-network Kubernetes API, YAML manifest reconciler & kubectl simulator.
 * Shared by the browser Web Worker (lib/runner/runK8s.ts) and scripts/verify-content.ts.
 *
 *   __cq_k8s_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const K8S_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  YAML_PARSER_SOURCE +
  "\n" +
  String.raw`
function __cq_k8s_run(inputFiles, source, tests) {
  var KIND_ALIASES = {
    po: "Pod", pod: "Pod", pods: "Pod",
    deploy: "Deployment", deployment: "Deployment", deployments: "Deployment",
    rs: "ReplicaSet", replicaset: "ReplicaSet", replicasets: "ReplicaSet",
    svc: "Service", service: "Service", services: "Service",
    cm: "ConfigMap", configmap: "ConfigMap", configmaps: "ConfigMap",
    secret: "Secret", secrets: "Secret",
    ns: "Namespace", namespace: "Namespace", namespaces: "Namespace",
    ing: "Ingress", ingress: "Ingress", ingresses: "Ingress",
    pvc: "PersistentVolumeClaim", persistentvolumeclaim: "PersistentVolumeClaim", persistentvolumeclaims: "PersistentVolumeClaim",
    pv: "PersistentVolume", persistentvolume: "PersistentVolume", persistentvolumes: "PersistentVolume",
    job: "Job", jobs: "Job",
    cj: "CronJob", cronjob: "CronJob", cronjobs: "CronJob",
    hpa: "HorizontalPodAutoscaler", horizontalpodautoscaler: "HorizontalPodAutoscaler", horizontalpodautoscalers: "HorizontalPodAutoscaler",
    sa: "ServiceAccount", serviceaccount: "ServiceAccount", serviceaccounts: "ServiceAccount",
    netpol: "NetworkPolicy", networkpolicy: "NetworkPolicy", networkpolicies: "NetworkPolicy",
  };

  function normKind(k) {
    if (!k) return "";
    return KIND_ALIASES[String(k).toLowerCase()] || String(k);
  }

  function matchLabels(selector, labels) {
    if (!selector || typeof selector !== "object") return false;
    var sk = Object.keys(selector);
    if (!sk.length) return false;
    labels = labels || {};
    return sk.every(function (k) { return String(labels[k]) === String(selector[k]); });
  }

  function createCluster() {
    return {
      context: "kind-codequest",
      namespace: "default",
      contexts: ["kind-codequest", "staging-cluster", "prod-cluster"],
      resources: {}, // kind -> ns -> name -> manifest
      namespaces: { default: { kind: "Namespace", apiVersion: "v1", metadata: { name: "default" } }, "kube-system": { kind: "Namespace", apiVersion: "v1", metadata: { name: "kube-system" } } },
      revisions: {}, // "ns/name" -> [{ rev, image, replicas, spec }]
      podLogs: {}, // "ns/podName" -> string[]
      warnings: [],
    };
  }

  function bucket(cluster, kind, ns) {
    cluster.resources[kind] = cluster.resources[kind] || {};
    cluster.resources[kind][ns] = cluster.resources[kind][ns] || {};
    return cluster.resources[kind][ns];
  }

  function getRes(cluster, kind, name, ns) {
    var nk = normKind(kind);
    if (nk === "Namespace") return cluster.namespaces[name] || null;
    var n = ns || cluster.namespace || "default";
    return (cluster.resources[nk] && cluster.resources[nk][n] && cluster.resources[nk][n][name]) || null;
  }

  function listRes(cluster, kind, ns) {
    var nk = normKind(kind);
    if (nk === "Namespace") return Object.keys(cluster.namespaces).map(function (k) { return cluster.namespaces[k]; });
    var allNs = cluster.resources[nk] || {};
    if (ns === "*") {
      var all = [];
      Object.keys(allNs).forEach(function (n) {
        Object.keys(allNs[n]).forEach(function (name) { all.push(allNs[n][name]); });
      });
      return all;
    }
    var targetNs = ns || cluster.namespace || "default";
    var b = allNs[targetNs] || {};
    return Object.keys(b).map(function (k) { return b[k]; });
  }

  function checkPodRefs(cluster, podSpec, ns) {
    var containers = (podSpec && podSpec.containers) || [];
    for (var i = 0; i < containers.length; i++) {
      var c = containers[i];
      var envFrom = c.envFrom || [];
      for (var ef = 0; ef < envFrom.length; ef++) {
        if (envFrom[ef].configMapRef && envFrom[ef].configMapRef.name) {
          if (!getRes(cluster, "ConfigMap", envFrom[ef].configMapRef.name, ns)) return "CreateContainerConfigError";
        }
        if (envFrom[ef].secretRef && envFrom[ef].secretRef.name) {
          if (!getRes(cluster, "Secret", envFrom[ef].secretRef.name, ns)) return "CreateContainerConfigError";
        }
      }
      var env = c.env || [];
      for (var ei = 0; ei < env.length; ei++) {
        var vf = env[ei].valueFrom;
        if (vf && vf.configMapKeyRef && !getRes(cluster, "ConfigMap", vf.configMapKeyRef.name, ns)) return "CreateContainerConfigError";
        if (vf && vf.secretKeyRef && !getRes(cluster, "Secret", vf.secretKeyRef.name, ns)) return "CreateContainerConfigError";
      }
    }
    return "Running";
  }

  function reconcileDeployment(cluster, deploy) {
    var meta = deploy.metadata || {};
    var ns = meta.namespace || cluster.namespace || "default";
    var name = meta.name;
    var spec = deploy.spec || {};
    var replicas = spec.replicas !== undefined ? Number(spec.replicas) : 1;
    var tpl = spec.template || {};
    var tplMeta = tpl.metadata || {};
    var tplLabels = tplMeta.labels || {};
    var selector = (spec.selector && spec.selector.matchLabels) || null;
    if (selector && !matchLabels(selector, tplLabels)) {
      throw new Error("Deployment.apps \"" + name + "\" is invalid: spec.template.metadata.labels: selector does not match template labels");
    }
    var podBucket = bucket(cluster, "Pod", ns);
    // Remove old managed pods for this deployment
    Object.keys(podBucket).forEach(function (pn) {
      if (podBucket[pn]._owner === "Deployment/" + name) delete podBucket[pn];
    });
    var containers = (tpl.spec && tpl.spec.containers) || [];
    var phase = checkPodRefs(cluster, tpl.spec, ns);
    for (var i = 1; i <= replicas; i++) {
      var pName = name + "-pod-" + i;
      podBucket[pName] = {
        apiVersion: "v1",
        kind: "Pod",
        metadata: { name: pName, namespace: ns, labels: Object.assign({}, tplLabels) },
        spec: JSON.parse(JSON.stringify(tpl.spec || {})),
        status: { phase: phase, ready: phase === "Running" },
        _owner: "Deployment/" + name,
      };
      if (!cluster.podLogs[ns + "/" + pName]) {
        cluster.podLogs[ns + "/" + pName] = ["[" + pName + "] starting container " + ((containers[0] && containers[0].name) || "app") + " (" + ((containers[0] && containers[0].image) || "image") + ")"];
      }
    }
    deploy.status = { replicas: replicas, readyReplicas: phase === "Running" ? replicas : 0, availableReplicas: phase === "Running" ? replicas : 0 };
  }

  function applyManifest(cluster, doc, overrideNs, dryRun) {
    if (!doc || typeof doc !== "object") throw new Error("Empty or invalid YAML manifest");
    if (!doc.kind) throw new Error("Manifest missing required 'kind' field");
    if (!doc.apiVersion) throw new Error(doc.kind + " manifest missing required 'apiVersion' field");
    if (!doc.metadata || !doc.metadata.name) throw new Error(doc.kind + " manifest missing metadata.name");

    var kind = normKind(doc.kind);
    var name = doc.metadata.name;
    var ns = overrideNs || doc.metadata.namespace || cluster.namespace || "default";
    doc.kind = kind;

    if (kind === "Namespace") {
      if (!dryRun) cluster.namespaces[name] = doc;
      return "namespace/" + name + " configured";
    }

    doc.metadata.namespace = ns;
    if (!cluster.namespaces[ns]) cluster.namespaces[ns] = { apiVersion: "v1", kind: "Namespace", metadata: { name: ns } };

    if (kind === "Deployment") {
      var spec = doc.spec || {};
      var selector = (spec.selector && spec.selector.matchLabels) || null;
      var tplLabels = (spec.template && spec.template.metadata && spec.template.metadata.labels) || {};
      if (selector && !matchLabels(selector, tplLabels)) {
        throw new Error("Deployment.apps \"" + name + "\" is invalid: spec.template.metadata.labels: selector does not match template labels");
      }
      if (!dryRun) {
        var b = bucket(cluster, "Deployment", ns);
        var existed = !!b[name];
        b[name] = doc;
        var key = ns + "/" + name;
        cluster.revisions[key] = cluster.revisions[key] || [];
        var c0 = spec.template && spec.template.spec && spec.template.spec.containers && spec.template.spec.containers[0];
        cluster.revisions[key].push({
          revision: cluster.revisions[key].length + 1,
          image: c0 ? c0.image : "",
          replicas: spec.replicas !== undefined ? spec.replicas : 1,
          spec: JSON.parse(JSON.stringify(doc.spec || {})),
        });
        reconcileDeployment(cluster, doc);
        return "deployment.apps/" + name + (existed ? " configured" : " created");
      }
      return "deployment.apps/" + name + " created (dry run)";
    }

    if (kind === "Pod") {
      var pPhase = checkPodRefs(cluster, doc.spec, ns);
      if (pPhase !== "Running") cluster.warnings.push("Pod " + name + " has " + pPhase + ": missing ConfigMap or Secret reference");
      doc.status = doc.status || { phase: pPhase, ready: pPhase === "Running" };
    }

    if (kind === "Job") {
      var jTpl = doc.spec && doc.spec.template;
      if (!dryRun && jTpl) {
        var pb = bucket(cluster, "Pod", ns);
        pb[name + "-job-1"] = { apiVersion: "v1", kind: "Pod", metadata: { name: name + "-job-1", namespace: ns, labels: (jTpl.metadata && jTpl.metadata.labels) || { "job-name": name } }, spec: jTpl.spec || {}, status: { phase: "Succeeded", ready: false }, _owner: "Job/" + name };
      }
      doc.status = { succeeded: 1 };
    }

    if (!dryRun) {
      var bkt = bucket(cluster, kind, ns);
      var had = !!bkt[name];
      bkt[name] = doc;
      // Re-reconcile deployments in case a ConfigMap/Secret just landed
      if (kind === "ConfigMap" || kind === "Secret") {
        listRes(cluster, "Deployment", ns).forEach(function (d) { reconcileDeployment(cluster, d); });
      }
      return kind.toLowerCase() + "/" + name + (had ? " configured" : " created");
    }
    return kind.toLowerCase() + "/" + name + " created (dry run)";
  }

  function serviceEndpoints(cluster, svcName, ns) {
    var svc = getRes(cluster, "Service", svcName, ns);
    if (!svc || !svc.spec || !svc.spec.selector) return [];
    var targetNs = (svc.metadata && svc.metadata.namespace) || ns || cluster.namespace || "default";
    return listRes(cluster, "Pod", targetNs).filter(function (p) {
      return matchLabels(svc.spec.selector, p.metadata && p.metadata.labels);
    }).map(function (p) { return p.metadata.name; });
  }

  function runCommands(vfs, cluster, scriptSrc, silent) {
    var logs = [];
    var exitCode = 0;

    function push(s) {
      if (silent || !s) return;
      String(s).replace(/\n$/, "").split("\n").forEach(function (l) { logs.push(l); });
    }

    function parseKubectlFlags(rawArgs) {
      var ns = null, allNs = false, outFmt = null, selector = null, file = null, dryRun = false, pos = [];
      for (var i = 0; i < rawArgs.length; i++) {
        var a = rawArgs[i];
        if (a === "-n" || a === "--namespace") ns = rawArgs[++i];
        else if (a.indexOf("--namespace=") === 0) ns = a.slice(12);
        else if (a === "-A" || a === "--all-namespaces") allNs = true;
        else if (a === "-o" || a === "--output") outFmt = rawArgs[++i];
        else if (a.indexOf("-o=") === 0) outFmt = a.slice(3);
        else if (a === "-l" || a === "--selector") selector = rawArgs[++i];
        else if (a === "-f" || a === "--filename") file = rawArgs[++i];
        else if (a.indexOf("--dry-run") === 0) dryRun = true;
        else pos.push(a);
      }
      return { ns: ns, allNs: allNs, outFmt: outFmt, selector: selector, file: file, dryRun: dryRun, pos: pos };
    }

    function parseKindAndName(argsList) {
      var a0 = argsList[0] || "";
      if (a0.indexOf("/") !== -1) {
        var sp = a0.split("/");
        return { kind: normKind(sp[0]), name: sp[1] };
      }
      return { kind: normKind(a0), name: argsList[1] || null };
    }

    function handleKubectl(rawArgs) {
      var f = parseKubectlFlags(rawArgs);
      var sub = f.pos[0] || "";
      var rest = f.pos.slice(1);
      var ns = f.ns || cluster.namespace;

      if (sub === "apply") {
        var targetPath = f.file;
        if (!targetPath) return { out: "error: must specify -f <file>\n", code: 1 };
        var filesToApply = [];
        if (vfs.isDir("/workspace", targetPath)) {
          vfs.allFiles("/workspace", targetPath).filter(function (p) { return /\.ya?ml$/.test(p); }).forEach(function (p) {
            filesToApply.push((targetPath === "." ? "" : targetPath.replace(/\/$/, "") + "/") + p);
          });
        } else {
          filesToApply.push(targetPath);
        }
        var appliedMsgs = [];
        filesToApply.forEach(function (fp) {
          var content = vfs.read("/workspace", fp);
          if (content === null) throw new Error("error: the path \"" + fp + "\" does not exist");
          var parsed = __cq_parse_yaml_docs(content);
          if (parsed.error) throw new Error("error parsing " + fp + ": " + parsed.error);
          parsed.docs.forEach(function (doc) {
            appliedMsgs.push(applyManifest(cluster, doc, f.ns, f.dryRun));
          });
        });
        return { out: appliedMsgs.join("\n") + (appliedMsgs.length ? "\n" : ""), code: 0 };
      }

      if (sub === "create") {
        var resKind = rest[0];
        var resName = rest[1];
        if (resKind === "namespace" || resKind === "ns") {
          var msgN = applyManifest(cluster, { apiVersion: "v1", kind: "Namespace", metadata: { name: resName } }, null, f.dryRun);
          return { out: msgN + "\n", code: 0 };
        }
        if (resKind === "configmap" || resKind === "cm" || resKind === "secret") {
          var isSec = resKind === "secret";
          var cname = isSec ? rest[2] : resName;
          if (isSec && rest[1] !== "generic" && rest[1] !== "tls") cname = rest[1];
          var data = {};
          rawArgs.forEach(function (a) {
            if (a.indexOf("--from-literal=") === 0) {
              var kv = a.slice(15); var eq = kv.indexOf("=");
              if (eq > 0) data[kv.slice(0, eq)] = kv.slice(eq + 1);
            }
          });
          var objC = isSec
            ? { apiVersion: "v1", kind: "Secret", metadata: { name: cname }, type: "Opaque", stringData: data }
            : { apiVersion: "v1", kind: "ConfigMap", metadata: { name: cname }, data: data };
          if (f.outFmt === "yaml") return { out: JSON.stringify(objC, null, 2) + "\n", code: 0 };
          return { out: applyManifest(cluster, objC, f.ns, f.dryRun) + "\n", code: 0 };
        }
        if (resKind === "deployment" || resKind === "deploy") {
          var img = "nginx:latest", reps = 1;
          rawArgs.forEach(function (a) {
            if (a.indexOf("--image=") === 0) img = a.slice(8);
            if (a.indexOf("--replicas=") === 0) reps = Number(a.slice(11));
          });
          var depObj = {
            apiVersion: "apps/v1", kind: "Deployment", metadata: { name: resName },
            spec: { replicas: reps, selector: { matchLabels: { app: resName } }, template: { metadata: { labels: { app: resName } }, spec: { containers: [{ name: resName, image: img }] } } }
          };
          return { out: applyManifest(cluster, depObj, f.ns, f.dryRun) + "\n", code: 0 };
        }
      }

      if (sub === "get") {
        var kn = parseKindAndName(rest);
        var items = kn.name ? [getRes(cluster, kn.kind, kn.name, ns)].filter(Boolean) : listRes(cluster, kn.kind, f.allNs ? "*" : ns);
        if (f.selector) {
          var sp = f.selector.split("=");
          items = items.filter(function (it) { return it.metadata && it.metadata.labels && String(it.metadata.labels[sp[0]]) === String(sp[1]); });
        }
        if (f.outFmt === "json") return { out: JSON.stringify(kn.name ? (items[0] || {}) : { items: items }, null, 2) + "\n", code: 0 };
        if (f.outFmt === "yaml") return { out: JSON.stringify(items, null, 2) + "\n", code: 0 };
        if (!items.length) return { out: "No resources found in " + ns + " namespace.\n", code: 0 };
        var header = kn.kind === "Pod" ? "NAME\tREADY\tSTATUS" : kn.kind === "Deployment" ? "NAME\tREADY\tAVAILABLE" : kn.kind === "Service" ? "NAME\tTYPE\tPORT(S)" : "NAME";
        var rows = [header].concat(items.map(function (it) {
          if (kn.kind === "Pod") return it.metadata.name + "\t" + (it.status && it.status.ready ? "1/1" : "0/1") + "\t" + ((it.status && it.status.phase) || "Running");
          if (kn.kind === "Deployment") return it.metadata.name + "\t" + ((it.status && it.status.readyReplicas) || 0) + "/" + ((it.spec && it.spec.replicas) || 1) + "\t" + ((it.status && it.status.availableReplicas) || 0);
          if (kn.kind === "Service") {
            var ps = (it.spec && it.spec.ports || []).map(function (p) { return p.port + (p.nodePort ? ":" + p.nodePort : "") + "/TCP"; }).join(",");
            return it.metadata.name + "\t" + ((it.spec && it.spec.type) || "ClusterIP") + "\t" + ps;
          }
          return it.metadata.name;
        }));
        return { out: rows.join("\n") + "\n", code: 0 };
      }

      if (sub === "describe") {
        var kd = parseKindAndName(rest);
        var item = getRes(cluster, kd.kind, kd.name, ns);
        if (!item) return { out: "Error from server (NotFound): " + kd.kind + " \"" + kd.name + "\" not found\n", code: 1 };
        var desc = ["Name: " + item.metadata.name, "Namespace: " + (item.metadata.namespace || ns)];
        if (item.metadata.labels) desc.push("Labels: " + JSON.stringify(item.metadata.labels));
        if (kd.kind === "Pod") desc.push("Status: " + ((item.status && item.status.phase) || "Running"));
        if (kd.kind === "Service") desc.push("Endpoints: " + serviceEndpoints(cluster, kd.name, ns).join(", "));
        return { out: desc.join("\n") + "\n", code: 0 };
      }

      if (sub === "logs") {
        var target = rest[0] || "";
        var tail = null;
        rawArgs.forEach(function (a, i) {
          if (a.indexOf("--tail=") === 0) tail = Number(a.slice(7));
          else if (a === "--tail" && rawArgs[i + 1]) tail = Number(rawArgs[i + 1]);
        });
        var podName = target;
        if (target.indexOf("deployment/") === 0 || target.indexOf("deploy/") === 0) {
          var dName = target.split("/")[1];
          var dPod = listRes(cluster, "Pod", ns).find(function (p) { return p._owner === "Deployment/" + dName; });
          podName = dPod ? dPod.metadata.name : target;
        }
        var lArr = cluster.podLogs[ns + "/" + podName];
        if (!lArr) return { out: "Error from server (NotFound): pods \"" + podName + "\" not found\n", code: 1 };
        var slice = tail !== null ? lArr.slice(-tail) : lArr;
        return { out: slice.join("\n") + "\n", code: 0 };
      }

      if (sub === "scale") {
        var ks = parseKindAndName(rest);
        var repArg = rawArgs.find(function (a) { return a.indexOf("--replicas=") === 0; });
        var newRep = repArg ? Number(repArg.slice(11)) : 1;
        var depS = getRes(cluster, "Deployment", ks.name, ns);
        if (!depS) return { out: "Error from server (NotFound): deployments.apps \"" + ks.name + "\" not found\n", code: 1 };
        depS.spec.replicas = newRep;
        reconcileDeployment(cluster, depS);
        return { out: "deployment.apps/" + ks.name + " scaled\n", code: 0 };
      }

      if (sub === "set" && rest[0] === "image") {
        var ki = parseKindAndName(rest.slice(1));
        var assign = rest[rest.length - 1];
        var eqI = assign.indexOf("=");
        var cName = assign.slice(0, eqI), newImg = assign.slice(eqI + 1);
        var depI = getRes(cluster, "Deployment", ki.name, ns);
        if (!depI) return { out: "Error from server (NotFound): deployments.apps \"" + ki.name + "\" not found\n", code: 1 };
        var cs = depI.spec.template.spec.containers || [];
        cs.forEach(function (c) { if (c.name === cName) c.image = newImg; });
        var keyI = ns + "/" + ki.name;
        cluster.revisions[keyI] = cluster.revisions[keyI] || [];
        cluster.revisions[keyI].push({ revision: cluster.revisions[keyI].length + 1, image: newImg, replicas: depI.spec.replicas || 1, spec: JSON.parse(JSON.stringify(depI.spec)) });
        reconcileDeployment(cluster, depI);
        return { out: "deployment.apps/" + ki.name + " image updated\n", code: 0 };
      }

      if (sub === "rollout") {
        var rAction = rest[0];
        var kr = parseKindAndName(rest.slice(1));
        var keyR = ns + "/" + kr.name;
        var revs = cluster.revisions[keyR] || [];
        if (rAction === "history") {
          return { out: "REVISION\tIMAGE\n" + revs.map(function (r) { return r.revision + "\t" + r.image; }).join("\n") + "\n", code: 0 };
        }
        if (rAction === "status") {
          return { out: "deployment \"" + kr.name + "\" successfully rolled out\n", code: 0 };
        }
        if (rAction === "undo") {
          var toRevArg = rawArgs.find(function (a) { return a.indexOf("--to-revision=") === 0; });
          var targetRev = toRevArg ? revs.find(function (r) { return r.revision === Number(toRevArg.slice(14)); }) : revs[revs.length - 2];
          var depU = getRes(cluster, "Deployment", kr.name, ns);
          if (targetRev && depU) {
            depU.spec = JSON.parse(JSON.stringify(targetRev.spec));
            revs.push({ revision: revs.length + 1, image: targetRev.image, replicas: depU.spec.replicas || 1, spec: JSON.parse(JSON.stringify(depU.spec)) });
            reconcileDeployment(cluster, depU);
            return { out: "deployment.apps/" + kr.name + " rolled back\n", code: 0 };
          }
          return { out: "error: no previous revision to roll back to\n", code: 1 };
        }
      }

      if (sub === "expose") {
        var ke = parseKindAndName(rest);
        var portArg = rawArgs.find(function (a) { return a.indexOf("--port=") === 0; });
        var tpArg = rawArgs.find(function (a) { return a.indexOf("--target-port=") === 0; });
        var typeArg = rawArgs.find(function (a) { return a.indexOf("--type=") === 0; });
        var depE = getRes(cluster, ke.kind, ke.name, ns);
        if (!depE) return { out: "Error from server (NotFound)\n", code: 1 };
        var port = portArg ? Number(portArg.slice(7)) : 80;
        var tp = tpArg ? Number(tpArg.slice(14)) : port;
        var svcObj = {
          apiVersion: "v1", kind: "Service", metadata: { name: ke.name },
          spec: { type: typeArg ? typeArg.slice(7) : "ClusterIP", selector: (depE.spec.selector && depE.spec.selector.matchLabels) || { app: ke.name }, ports: [{ port: port, targetPort: tp }] }
        };
        return { out: applyManifest(cluster, svcObj, ns, f.dryRun) + "\n", code: 0 };
      }

      if (sub === "label") {
        var kl = parseKindAndName(rest);
        var itemL = getRes(cluster, kl.kind, kl.name, ns);
        if (!itemL) return { out: "Error from server (NotFound)\n", code: 1 };
        itemL.metadata.labels = itemL.metadata.labels || {};
        rest.slice(rest[0].indexOf("/") !== -1 ? 1 : 2).forEach(function (kv) {
          var eqL = kv.indexOf("=");
          if (eqL > 0) itemL.metadata.labels[kv.slice(0, eqL)] = kv.slice(eqL + 1);
        });
        return { out: kl.kind.toLowerCase() + "/" + kl.name + " labeled\n", code: 0 };
      }

      if (sub === "delete") {
        if (f.file) {
          var contentD = vfs.read("/workspace", f.file) || "";
          var parsedD = __cq_parse_yaml_docs(contentD);
          var dels = [];
          parsedD.docs.forEach(function (doc) {
            var dk = normKind(doc.kind), dn = doc.metadata && doc.metadata.name, dns = (doc.metadata && doc.metadata.namespace) || ns;
            if (cluster.resources[dk] && cluster.resources[dk][dns]) delete cluster.resources[dk][dns][dn];
            dels.push(dk.toLowerCase() + " \"" + dn + "\" deleted");
          });
          return { out: dels.join("\n") + "\n", code: 0 };
        }
        var kd2 = parseKindAndName(rest);
        if (cluster.resources[kd2.kind] && cluster.resources[kd2.kind][ns]) delete cluster.resources[kd2.kind][ns][kd2.name];
        return { out: kd2.kind.toLowerCase() + " \"" + kd2.name + "\" deleted\n", code: 0 };
      }

      if (sub === "config") {
        var cSub = rest[0];
        if (cSub === "current-context") return { out: cluster.context + "\n", code: 0 };
        if (cSub === "get-contexts") return { out: cluster.contexts.map(function (c) { return (c === cluster.context ? "* " : "  ") + c; }).join("\n") + "\n", code: 0 };
        if (cSub === "use-context" && rest[1]) { cluster.context = rest[1]; return { out: "Switched to context \"" + rest[1] + "\".\n", code: 0 }; }
        if (cSub === "set-context" && f.ns) { cluster.namespace = f.ns; return { out: "Context \"" + cluster.context + "\" modified.\n", code: 0 }; }
      }

      return { out: "kubectl: subcommand '" + sub + "' is not supported in this sandbox\n", code: 1 };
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
        if (words[0] === "kubectl") {
          var kr = handleKubectl(words.slice(1));
          push(kr.out);
          exitCode = kr.code;
        } else if (words[0] === "echo") {
          push(words.slice(1).join(" ") + "\n");
        }
      }
    }
    return { logs: logs, exitCode: exitCode };
  }

  var setups = [];
  var setupYamls = [];
  var learnerYamls = [];
  var setupPodLogs = null;
  var cmdScript = null;
  var allProjectFiles = [];

  inputFiles.forEach(function (f) {
    if (f.name === ".cq-setup.sh") setups.push(f);
    else if (f.name === ".cq-podlogs.json") setupPodLogs = f;
    else if (f.name === "commands.sh" || (f.name.slice(-3) === ".sh" && f.name.indexOf(".cq-") !== 0)) {
      cmdScript = f;
      allProjectFiles.push(f);
    } else {
      allProjectFiles.push(f);
      if (/\.ya?ml$/.test(f.name)) {
        if (f.name.indexOf(".cq-") === 0) setupYamls.push(f);
        else learnerYamls.push(f);
      }
    }
  });

  var vfs = __cq_create_vfs("/workspace", allProjectFiles);
  var cluster = createCluster();

  try {
    if (setupPodLogs) {
      try { Object.assign(cluster.podLogs, JSON.parse(setupPodLogs.content)); } catch (e) {}
    }
    setups.forEach(function (s) { runCommands(vfs, cluster, s.content, true); });

    // Apply fixture YAML manifests silently first if present
    setupYamls.forEach(function (yf) {
      var p = __cq_parse_yaml_docs(yf.content);
      if (p.error) throw new Error(yf.name + ": " + p.error);
      p.docs.forEach(function (doc) { applyManifest(cluster, doc, null, false); });
    });

    var logs = [];
    var exitCode = 0;
    if (cmdScript) {
      var res = runCommands(vfs, cluster, cmdScript.content, false);
      logs = res.logs;
      exitCode = res.exitCode;
    } else {
      // Declarative YAML lesson: validate and apply every YAML file
      learnerYamls.forEach(function (yf) {
        var parsed = __cq_parse_yaml_docs(yf.content);
        if (parsed.error) throw new Error(yf.name + ": " + parsed.error);
        parsed.docs.forEach(function (doc) {
          logs.push(applyManifest(cluster, doc, null, false));
        });
      });
    }

    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var k8sApi = {
      get: function (kind, name, ns) { return getRes(cluster, kind, name, ns); },
      list: function (kind, ns) { return listRes(cluster, kind, ns); },
      pods: function (ns, selector) {
        var all = listRes(cluster, "Pod", ns);
        return selector ? all.filter(function (p) { return matchLabels(selector, p.metadata && p.metadata.labels); }) : all;
      },
      endpoints: function (svcName, ns) { return serviceEndpoints(cluster, svcName, ns); },
      revisions: function (depName, ns) { return cluster.revisions[(ns || cluster.namespace) + "/" + depName] || []; },
      namespaces: function () { return Object.keys(cluster.namespaces).sort(); },
      warnings: function () { return cluster.warnings.slice(); },
      context: function () { return cluster.context; },
    };

    var helpers = {
      $k8s: k8sApi,
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $exit: function () { return exitCode; },
      $file: function (p) { return vfs.read("/workspace", p); },
    };
    return Promise.resolve(__cq_evaluate_tests(source, tests, logs, exitCode, null, helpers));
  } catch (e) {
    var msg = e && e.message ? e.message : String(e);
    return Promise.resolve(__cq_evaluate_tests(source, tests, [], 1, msg, {
      $k8s: { get: function () { return null; }, list: function () { return []; }, pods: function () { return []; }, endpoints: function () { return []; }, revisions: function () { return []; }, namespaces: function () { return []; }, warnings: function () { return []; } },
      $logs: function () { return []; }, $out: function () { return ""; }, $exit: function () { return 1; },
      $file: function () { return null; },
    }));
  }
}
`;

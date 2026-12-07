import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { CSHARP_ENGINE_SOURCE } from "./csharpEngine.ts";

/**
 * Zero-network C# console interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runCsharp.ts) and scripts/verify-content.ts.
 *
 *   __cq_csharp_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const CSHARP_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  CSHARP_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_csharp_run(inputFiles, source, tests) {
  var logs = [];
  var scopeRef = null;
  var vm = __cq_csharp_engine(inputFiles, source, {
    onPrint: function (line) {
      String(line).split("\n").forEach(function (l) { logs.push(l); });
    }
  });

  function unwrap(v) {
    if (v && v.__csDict) {
      var o = {};
      v.entries.forEach(function (kv) { o[String(kv[0])] = unwrap(kv[1]); });
      return o;
    }
    if (v && (v.__csList || v.__csArray || v.__csSet)) return v.items.map(unwrap);
    if (v && v.__csGrouping) return { Key: unwrap(v.Key), items: v.items.map(unwrap) };
    if (v && v.__csKvp) return { Key: unwrap(v.Key), Value: unwrap(v.Value) };
    if (v && v.__csTuple) {
      var arr = v.items.map(unwrap);
      for (var i = 0; i < arr.length; i++) {
        arr["Item" + (i + 1)] = arr[i];
        if (v.names && v.names[i]) arr[v.names[i]] = arr[i];
      }
      return arr;
    }
    if (v && v.__csEnum) return v.enumName + "." + v.name;
    if (v && v.__csInstance) {
      var f = {};
      Object.keys(v.fields).forEach(function (k) { f[k] = unwrap(v.fields[k]); });
      if (v.__class && v.__class.getters) {
        Object.keys(v.__class.getters).forEach(function (gk) {
          if (!(gk in f)) {
            try { f[gk] = unwrap(v.__class.getters[gk](v)); } catch (e) {}
          }
        });
      }
      return f;
    }
    if (Array.isArray(v)) return v.map(unwrap);
    return v;
  }

  function wrapArg(a) {
    if (a === null || a === undefined) return a;
    if (typeof a === "string") {
      var dot = a.indexOf(".");
      if (dot > 0 && scopeRef) {
        var en = a.slice(0, dot), mem = a.slice(dot + 1);
        var et = scopeRef.vars[en];
        if (et && et.__csEnumType && et[mem]) return et[mem];
      }
      return a;
    }
    if (Array.isArray(a)) return { __csArray: true, items: a.map(wrapArg) };
    if (typeof a === "object" && !a.__csInstance && !a.__csList && !a.__csArray && !a.__csDict && !a.__csSet && !a.__csEnum && !a.__csTuple) {
      return { __csDict: true, entries: Object.keys(a).map(function (k) { return [k, wrapArg(a[k])]; }) };
    }
    return a;
  }

  return vm.run().then(function (scope) {
    scopeRef = scope;
    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $var: function (n) { return scopeRef && (n in scopeRef.vars) ? unwrap(scopeRef.vars[n]) : undefined; },
      $call: function (fnName) {
        var args = Array.prototype.slice.call(arguments, 1).map(wrapArg);
        if (scopeRef && typeof scopeRef.vars[fnName] === "function") {
          return unwrap(scopeRef.vars[fnName]({ __csArgs: true, pos: args, named: {}, outs: [] }));
        }
        var prog = scopeRef && scopeRef.vars["Program"];
        if (prog && prog.__csClass && prog.__csClass.staticMethods && typeof prog.__csClass.staticMethods[fnName] === "function") {
          return unwrap(prog.__csClass.staticMethods[fnName]({ __csArgs: true, pos: args, named: {}, outs: [] }));
        }
        throw new Error("Function not found: " + fnName);
      }
    };
    return __cq_evaluate_tests(source, tests, logs, 0, null, helpers);
  }, function (err) {
    var msg = err && err.message ? err.message : String(err);
    return __cq_evaluate_tests(source, tests, logs, 1, msg, {
      $logs: function () { return logs.slice(); },
      $out: function () { return logs.join("\n").trim(); },
      $var: function () { return undefined; },
      $call: function () { throw new Error(msg); }
    });
  });
}
`;

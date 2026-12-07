import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { KOTLIN_ENGINE_SOURCE } from "./kotlinEngine.ts";

/**
 * Zero-network Kotlin console interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runKotlin.ts) and scripts/verify-content.ts.
 *
 *   __cq_kotlin_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const KOTLIN_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  KOTLIN_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_kotlin_run(inputFiles, source, tests) {
  var logs = [];
  var scopeRef = null;
  var vm = __cq_kotlin_engine(inputFiles, source, {
    onPrint: function (line) {
      String(line).split("\n").forEach(function (l) { logs.push(l); });
    }
  });

  function unwrap(v) {
    if (v && v.__ktMap) {
      var o = {};
      v.entries.forEach(function (kv) { o[String(kv[0])] = unwrap(kv[1]); });
      return o;
    }
    if (v && v.__ktSet) return v.items.map(unwrap);
    if (v && v.__ktPair) return { first: unwrap(v.first), second: unwrap(v.second) };
    if (v && v.__ktTriple) return { first: unwrap(v.first), second: unwrap(v.second), third: unwrap(v.third) };
    if (v && v.__ktEnum) return v.enumName + "." + v.name;
    if (v && v.__ktInstance) {
      var f = {};
      Object.keys(v.fields).forEach(function (k) { f[k] = unwrap(v.fields[k]); });
      return f;
    }
    if (Array.isArray(v)) return v.map(unwrap);
    return v;
  }

  return vm.run().then(function (scope) {
    scopeRef = scope;
    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $var: function (n) { return scopeRef && (n in scopeRef.vars) ? unwrap(scopeRef.vars[n]) : undefined; },
      $call: function (fnName) {
        var args = Array.prototype.slice.call(arguments, 1);
        if (!scopeRef || typeof scopeRef.vars[fnName] !== "function") throw new Error("Function not found: " + fnName);
        return unwrap(scopeRef.vars[fnName]({ __ktArgs: true, pos: args, named: {} }));
      },
    };
    return __cq_evaluate_tests(source, tests, logs, 0, null, helpers);
  }, function (err) {
    var msg = err && err.message ? err.message : String(err);
    return __cq_evaluate_tests(source, tests, logs, 1, msg, {
      $logs: function () { return logs.slice(); },
      $out: function () { return logs.join("\n").trim(); },
      $var: function () { return undefined; },
      $call: function () { throw new Error(msg); },
    });
  });
}
`;

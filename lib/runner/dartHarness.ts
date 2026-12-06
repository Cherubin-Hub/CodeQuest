import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { DART_ENGINE_SOURCE } from "./dartEngine.ts";

/**
 * Zero-network Dart 3 console interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runDart.ts) and scripts/verify-content.ts.
 *
 *   __cq_dart_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const DART_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  DART_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_dart_run(inputFiles, source, tests) {
  var logs = [];
  var scopeRef = null;
  var vm = __cq_dart_engine(inputFiles, source, {
    onPrint: function (line) {
      String(line).split("\n").forEach(function (l) { logs.push(l); });
    }
  });

  function unwrap(v) {
    if (v && v.__dartMap) { var o = {}; v.entries.forEach(function (val, k) { o[k] = unwrap(val); }); return o; }
    if (v && v.__dartSet) return Array.from(v.items).map(unwrap);
    if (v && v.__dartRecord) return { pos: v.pos.map(unwrap), named: unwrapObj(v.named) };
    if (v && v.__dartInstance) { var f = {}; Object.keys(v.fields).forEach(function (k) { f[k] = unwrap(v.fields[k]); }); return f; }
    if (v && v.__dartEnum) return v.enumName + "." + v.name;
    if (Array.isArray(v)) return v.map(unwrap);
    return v;
  }
  function unwrapObj(o) { var r = {}; Object.keys(o || {}).forEach(function (k) { r[k] = unwrap(o[k]); }); return r; }

  return vm.run().then(function (scope) {
    scopeRef = scope;
    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $var: function (n) { return scopeRef && (n in scopeRef.vars) ? unwrap(scopeRef.vars[n]) : undefined; },
      $call: async function (fnName) {
        var args = Array.prototype.slice.call(arguments, 1);
        if (!scopeRef || typeof scopeRef.vars[fnName] !== "function") throw new Error("Function not found: " + fnName);
        return unwrap(await scopeRef.vars[fnName].apply(null, args));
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

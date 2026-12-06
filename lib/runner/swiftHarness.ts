import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { SWIFT_ENGINE_SOURCE } from "./swiftEngine.ts";

/**
 * Zero-network Swift 5/6 console interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runSwift.ts) and scripts/verify-content.ts.
 *
 *   __cq_swift_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const SWIFT_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  SWIFT_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_swift_run(inputFiles, source, tests) {
  var logs = [];
  var vm = __cq_swift_engine(inputFiles, source, {
    onPrint: function (line) { String(line).split("\n").forEach(function (l) { logs.push(l); }); }
  });

  function unwrap(v) {
    if (v && v.__swiftDict) { var o = {}; v.entries.forEach(function (val, k) { o[k] = unwrap(val); }); return o; }
    if (v && v.__swiftSet) return Array.from(v.items).map(unwrap);
    if (v && v.__swiftTuple) return v.items.map(function (it) { return unwrap(it.value); });
    if (v && v.__swiftInstance) { var f = {}; Object.keys(v.fields).forEach(function (k) { f[k] = unwrap(v.fields[k]); }); return f; }
    if (v && v.__swiftEnumCase) return v.caseName;
    if (Array.isArray(v)) return v.map(unwrap);
    return v;
  }

  return vm.run().then(function (scope) {
    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $var: function (n) { return (n in scope.vars) ? unwrap(scope.vars[n]) : undefined; },
    };
    return __cq_evaluate_tests(source, tests, logs, 0, null, helpers);
  }, function (err) {
    var msg = err && err.message ? err.message : String(err);
    return __cq_evaluate_tests(source, tests, logs, 1, msg, {
      $logs: function () { return logs.slice(); },
      $out: function () { return logs.join("\n").trim(); },
      $var: function () { return undefined; },
    });
  });
}
`;

import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { RUBY_ENGINE_SOURCE } from "./rubyEngine.ts";

/**
 * Zero-network Ruby console interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runRuby.ts) and scripts/verify-content.ts.
 *
 *   __cq_ruby_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const RUBY_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  RUBY_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_ruby_run(inputFiles, source, tests) {
  var logs = [];
  var vm = __cq_ruby_engine(inputFiles, source, {
    onPrint: function (line) {
      String(line).split("\n").forEach(function (l) { logs.push(l); });
    }
  });

  function unwrap(v) {
    if (v === null || v === undefined) return v;
    if (v.__rbFloat) return v.value;
    if (v.__rbSym) return ":" + v.name;
    if (v.__rbRange) return { start: unwrap(v.start), end: unwrap(v.end), exclusive: !!v.exclusive };
    if (v.__rbHash) {
      var obj = {};
      v.entries.forEach(function (kv) {
        var k = kv[0] && kv[0].__rbSym ? kv[0].name : String(unwrap(kv[0]));
        obj[k] = unwrap(kv[1]);
      });
      return obj;
    }
    if (v.__rbInstance) {
      var out = {};
      Object.keys(v.ivars || {}).forEach(function (k) {
        out[k.replace(/^@/, "")] = unwrap(v.ivars[k]);
      });
      return out;
    }
    if (Array.isArray(v)) return v.map(unwrap);
    return v;
  }

  function wrapArg(v) {
    if (v === null || v === undefined) return null;
    if (v.__rbProc || v.__rbSym || v.__rbFloat || v.__rbHash || v.__rbRange || v.__rbInstance || v.__rbClass) return v;
    if (typeof v === "number") return Number.isInteger(v) ? v : vm.mkFloat(v);
    if (Array.isArray(v)) return v.map(wrapArg);
    if (typeof v === "object") {
      var entries = Object.keys(v).map(function (k) { return [vm.mkSym(k), wrapArg(v[k])]; });
      return vm.mkHash(entries);
    }
    return v;
  }

  return vm.run().then(function (scope) {
    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $var: function (n) {
        if (scope && Object.prototype.hasOwnProperty.call(scope.vars, n)) return unwrap(scope.vars[n]);
        if (scope && Object.prototype.hasOwnProperty.call(scope.constants, n)) return unwrap(scope.constants[n]);
        return undefined;
      },
      $call: function (fnName) {
        var args = Array.prototype.slice.call(arguments, 1).map(wrapArg);
        return unwrap(vm.callGlobalOrSelf(fnName, args, {}, null, scope));
      }
    };
    return __cq_evaluate_tests(source, tests, logs, 0, null, helpers);
  }, function (err) {
    var msg = err && err.__rbErrorObj ? (err.__rbErrorObj.message || err.__rbErrorObj.__class.name) : (err && err.message ? err.message : String(err));
    return __cq_evaluate_tests(source, tests, logs, 1, msg, {
      $logs: function () { return logs.slice(); },
      $out: function () { return logs.join("\n").trim(); },
      $var: function () { return undefined; },
      $call: function () { throw new Error(msg); }
    });
  });
}
`;

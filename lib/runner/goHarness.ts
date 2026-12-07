import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { GO_ENGINE_SOURCE } from "./goEngine.ts";

/**
 * Zero-network Go console interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runGo.ts) and scripts/verify-content.ts.
 * Do not use backtick characters or dollar-brace inside GO_RUNNER.
 *
 *   __cq_go_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const GO_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  GO_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_go_run(inputFiles, source, tests) {
  var logs = [];
  var scopeRef = null;
  var vm = __cq_go_engine(inputFiles, source, {
    onPrint: function (line) {
      String(line).split("\n").forEach(function (l) { logs.push(l); });
    }
  });

  function unwrap(v) {
    if (v === null || v === undefined) return v;
    if (v && v.__goFloat) return v.val;
    if (v && v.__goError) return v.message;
    if (v && v.__goMulti) return v.__goMulti.map(unwrap);
    if (v && v.__goSlice) {
      var arr = [];
      for (var i = 0; i < v.len; i++) arr.push(unwrap(v.buf[v.offset + i].val));
      return arr;
    }
    if (v && v.__goArray) {
      return v.items.map(function (c) { return unwrap(c.val); });
    }
    if (v && v.__goMap) {
      var o = {};
      v.entries.forEach(function (kv) { o[String(unwrap(kv[0]))] = unwrap(kv[1]); });
      return o;
    }
    if (v && v.__goPtr) {
      return v.cell ? unwrap(v.cell.val) : null;
    }
    if (v && v.__goStruct) {
      var f = {};
      Object.keys(v.fields).forEach(function (k) { f[k] = unwrap(v.fields[k].val); });
      return f;
    }
    if (Array.isArray(v)) return v.map(unwrap);
    return v;
  }

  function wrapArg(v) {
    if (typeof v === "number" && !Number.isInteger(v)) {
      return { __goFloat: true, val: v };
    }
    if (Array.isArray(v)) {
      var items = v.map(wrapArg);
      var cells = items.map(function (x) { return { __goCell: true, val: x, type: "any" }; });
      return { __goSlice: true, elemType: "any", buf: cells, offset: 0, len: cells.length, cap: cells.length, isNil: false };
    }
    return v;
  }

  return vm.run().then(function (scope) {
    scopeRef = scope;
    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $var: function (n) { return scopeRef && scopeRef.cells && (n in scopeRef.cells) ? unwrap(scopeRef.cells[n].val) : undefined; },
      $call: function (fnName) {
        var args = Array.prototype.slice.call(arguments, 1).map(wrapArg);
        if (!scopeRef || !scopeRef.cells || !scopeRef.cells[fnName] || typeof scopeRef.cells[fnName].val !== "function") {
          throw new Error("Function not found: " + fnName);
        }
        return unwrap(scopeRef.cells[fnName].val.apply(null, args));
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

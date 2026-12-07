import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { LUA_ENGINE_SOURCE } from "./luaEngine.ts";

/**
 * Zero-network Lua 5.4 console interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runLua.ts) and scripts/verify-content.ts.
 *
 *   __cq_lua_run(files, source, tests) -> Promise<{ logs, error, results }>
 */
export const LUA_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  LUA_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_lua_run(inputFiles, source, tests) {
  var logs = [];
  var rtRef = null;
  var vm = __cq_lua_engine(inputFiles, source, {
    onPrint: function (line) {
      String(line).split("\n").forEach(function (l) { logs.push(l); });
    }
  });

  function unwrap(v, seen) {
    if (v === null || v === undefined) return v;
    if (v && v.__luaMulti) return v.values.length ? unwrap(v.values[0], seen) : null;
    if (v && v.__luaTable) {
      seen = seen || [];
      if (seen.indexOf(v) !== -1) return "[Circular]";
      var nextSeen = seen.concat([v]);
      var keys = Array.from(v.entries.keys());
      if (keys.length === 0) return [];
      var isSeq = true;
      for (var i = 1; i <= keys.length; i++) {
        if (!v.entries.has(i)) { isSeq = false; break; }
      }
      if (isSeq) {
        var arr = [];
        for (var j = 1; j <= keys.length; j++) arr.push(unwrap(v.entries.get(j), nextSeen));
        return arr;
      }
      var obj = {};
      v.entries.forEach(function (val, key) {
        obj[String(key)] = unwrap(val, nextSeen);
      });
      return obj;
    }
    if (v && v.__luaFn) return "[function]";
    return v;
  }

  function wrap(v) {
    if (v === undefined || v === null) return null;
    if (Array.isArray(v)) {
      var arrTbl = rtRef.makeTable();
      for (var i = 0; i < v.length; i++) rtRef.rawSet(arrTbl, i + 1, wrap(v[i]));
      return arrTbl;
    }
    if (typeof v === "object" && !v.__luaTable && !v.__luaFn) {
      var objTbl = rtRef.makeTable();
      Object.keys(v).forEach(function (k) { rtRef.rawSet(objTbl, k, wrap(v[k])); });
      return objTbl;
    }
    return v;
  }

  return vm.run().then(function (rt) {
    rtRef = rt;
    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $var: function (n) {
        if (!rtRef) return undefined;
        var val = rtRef.rawGet(rtRef.globals, n);
        return val === null ? undefined : unwrap(val);
      },
      $call: function (fnName) {
        var args = Array.prototype.slice.call(arguments, 1).map(wrap);
        if (!rtRef) throw new Error("Runtime not initialized");
        var fn = rtRef.rawGet(rtRef.globals, fnName);
        if (!fn || !fn.__luaFn) throw new Error("Function not found: " + fnName);
        var ret = rtRef.callLua(fn, args);
        return ret.length ? unwrap(ret[0]) : null;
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

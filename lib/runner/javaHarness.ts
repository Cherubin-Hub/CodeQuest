import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { JAVA_ENGINE_SOURCE } from "./javaEngine.ts";

/**
 * Zero-network Java console interpreter & test runner.
 * Shared by the browser Web Worker (lib/runner/runJava.ts) and scripts/verify-content.ts.
 *
 *   __cq_java_run(inputFiles, source, tests) -> Promise<{ logs, error, results }>
 */
export const JAVA_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  JAVA_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_java_run(inputFiles, source, tests) {
  var logs = [];
  var vmRef = null;
  var vm = __cq_java_engine(inputFiles, source, {
    onPrint: function (line) {
      String(line).split("\n").forEach(function (l) { logs.push(l); });
    }
  });

  function unwrap(v) {
    if (v && v.__jChar) return v.ch;
    if (v && v.__jBoxedInt) return v.value;
    if (v && v.__jArray) return v.items.map(unwrap);
    if (v && v.__jList) return v.items.map(unwrap);
    if (v && v.__jSet) return v.items.map(unwrap);
    if (v && v.__jMap) {
      var o = {};
      v.entries.forEach(function (kv) { o[String(unwrap(kv[0]))] = unwrap(kv[1]); });
      return o;
    }
    if (v && v.__jMapEntry) return { key: unwrap(v.key), value: unwrap(v.value) };
    if (v && v.__jOptional) return v.present ? unwrap(v.value) : null;
    if (v && v.__jEnum) return v.enumName + "." + v.name;
    if (v && v.__jInstance) {
      var f = {};
      Object.keys(v.fields).forEach(function (k) { f[k] = unwrap(v.fields[k]); });
      return f;
    }
    if (Array.isArray(v)) return v.map(unwrap);
    return v;
  }

  return vm.run().then(function (res) {
    vmRef = res;
    var outJoined = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var helpers = {
      $logs: function () { return logs.slice(); },
      $out: function () { return outJoined; },
      $var: function (n) {
        if (!vmRef) return undefined;
        if (n.indexOf(".") !== -1) {
          var parts = n.split(".");
          var cls = vmRef.classes[parts[0]];
          if (cls && cls.staticFields && (parts[1] in cls.staticFields)) {
            return unwrap(cls.staticFields[parts[1]]);
          }
        }
        if (vmRef.entryCls && vmRef.entryCls.staticFields && (n in vmRef.entryCls.staticFields)) {
          return unwrap(vmRef.entryCls.staticFields[n]);
        }
        return undefined;
      },
      $call: function (fnName) {
        if (!vmRef) throw new Error("VM not initialized");
        var args = Array.prototype.slice.call(arguments, 1);
        try {
          return unwrap(vmRef.callStatic(fnName, args));
        } catch (e) {
          if (e && e.__jInstance) {
            var m = e.fields && e.fields.detailMessage !== undefined ? e.fields.detailMessage : e.__class.name;
            throw new Error(e.__class.name + ": " + String(m));
          }
          if (e && e.__jError) {
            throw new Error((e.typeName || "Exception") + ": " + String(e.message || ""));
          }
          throw e;
        }
      }
    };
    return __cq_evaluate_tests(source, tests, logs, 0, null, helpers);
  }, function (err) {
    var msg = err && err.message ? err.message
      : (err && err.__jInstance ? err.__class.name + (err.fields && err.fields.detailMessage ? ": " + err.fields.detailMessage : "")
      : (err && err.__jError ? (err.typeName || "Exception") + (err.message ? ": " + err.message : "")
      : String(err)));
    return __cq_evaluate_tests(source, tests, logs, 1, msg, {
      $logs: function () { return logs.slice(); },
      $out: function () { return logs.join("\n").trim(); },
      $var: function () { return undefined; },
      $call: function () { throw new Error(msg); }
    });
  });
}
`;

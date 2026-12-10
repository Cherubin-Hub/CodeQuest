import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { R_ENGINE_SOURCE } from "./rEngine.ts";

/**
 * Zero-network R interpreter & test runner. Plain-JS source, shared by the browser Web Worker
 * (lib/runner/runR.ts) and the content checker (scripts/runners/extra.ts).
 * Kept as a string so it ships verbatim into a Blob worker.
 *
 *   __cq_r_run(files, source, tests) -> Promise<{ logs, error, results }>
 *
 * files[0] is the learner's script.R; a lesson's setup (if any) arrives as a second file named "setup"
 * and runs first, silently.
 *
 * Test helpers available in `expr` tests:
 *   $logs()        output lines        $out()        trimmed output text
 *   $var(name)     R variable as JS (length-1 vector -> scalar, vector -> array, named list -> object,
 *                  data frame -> object of column arrays, NA -> null)
 *   $vec(name)     R variable as a JS array (always an array for atomic vectors)
 *   $r(code)       evaluate R code after the run and return the result as JS
 *   $print(code)   evaluate R code and return what R would print for it
 *   $class(name)   first class of a variable     $names(name)  names of a variable (array)
 *   $call(fn, ...) call an R function with JS arguments and return the result as JS
 */
export const R_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  R_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_r_run(inputFiles, source, tests) {
  var vm = __cq_r_engine({});
  var res = vm.run(inputFiles || [{ name: "script.R", content: source || "" }]);
  var text = vm.output();
  var logs = text.length ? text.replace(/\n$/, "").split("\n") : [];
  function raw(name) { return vm.getVar(name); }
  var helpers = {
    $logs: function () { return logs.slice(); },
    $out: function () { return logs.join("\n").replace(/[ \t]+$/gm, "").trim(); },
    $var: function (n) { var v = raw(n); return v === undefined ? undefined : vm.toJS(v); },
    $vec: function (n) {
      var v = raw(n);
      if (v === undefined) return undefined;
      var j = vm.toJS(v);
      return Array.isArray(j) ? j : (j === null ? [] : [j]);
    },
    $r: function (code) { return vm.toJS(vm.evalString(code)); },
    $print: function (code) { return vm.printString(code); },
    $class: function (n) { var v = raw(n); return v === undefined ? undefined : vm.rclass(v)[0]; },
    $names: function (n) { var v = raw(n); return v === undefined ? undefined : (vm.names(v) || []).slice(); },
    $call: function (fnName) {
      var args = Array.prototype.slice.call(arguments, 1);
      return vm.toJS(vm.callFunction(fnName, args));
    }
  };
  return Promise.resolve(__cq_evaluate_tests(source, tests, logs, res.error ? 1 : 0, res.error, helpers));
}
`;

import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { EXCEL_ENGINE_SOURCE } from "./excelEngine.ts";

/**
 * Zero-network Excel lesson runner. Plain-JS source, shared by the browser Web Worker
 * (lib/runner/runExcel.ts) and the content checker (scripts/runners/extra.ts).
 * Kept as a string so it ships verbatim into a Blob worker.
 *
 *   __cq_excel_run(files, source, tests) -> Promise<{ logs, error, results }>
 *
 * files[0] is the learner's workbook.xlsx; a lesson's setup (if any) arrives as a second file named "setup".
 * The setup holds the starting sheet data (same text format); the learner's lines are applied on top.
 *
 * Test helpers available to `expr` tests:
 *   $value("D2")          computed value (number, text, boolean, "#DIV/0!"-style error text, or null when blank)
 *   $values("D2:D6")      computed values of a range, row by row
 *   $near("D2", 12.5)     true when the value is a number within 1e-6 of 12.5
 *   $formula("D2")        the cell's formula as Excel shows it ("=B2*C2"), or null for plain values
 *   $text("D2")           the value as displayed in the grid
 *   $eval("=SUM(D2:D6)")  evaluates any formula against the finished workbook
 *   $logs() / $out()      console lines / whole console text
 */
export const EXCEL_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  EXCEL_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_excel_run(files, source, tests) {
  var logs = [];
  var error = null;
  var wb = null;
  try {
    wb = __cq_excel_workbook();
    var setup = null;
    for (var i = 1; i < (files || []).length; i++) if (files[i] && files[i].name === "setup") setup = files[i].content;
    if (setup) wb.load(setup, "setup");
    wb.load(files && files[0] ? files[0].content : String(source || ""), "workbook.xlsx");
    var warn = wb.calculate();
    wb.render().forEach(function (l) { logs.push(l); });
    if (warn.length) {
      logs.push("");
      logs.push("Circular reference warning: " + warn.join(", ") + " refer(s) to themselves, so Excel shows 0.");
    }
  } catch (e) {
    error = e && e.message ? e.message : String(e);
    wb = null;
  }
  function need() { if (!wb) throw new Error(error || "The workbook did not calculate"); return wb; }
  var helpers = {
    $logs: function () { return logs.slice(); },
    $out: function () { return logs.join("\n").replace(/[ \t]+$/gm, "").trim(); },
    $value: function (a) { return need().value(a); },
    $values: function (a) { return need().values(a); },
    $near: function (a, n, tol) { var v = need().value(a); return typeof v === "number" && Math.abs(v - n) <= (tol == null ? 1e-6 : tol); },
    $formula: function (a) { return need().formula(a); },
    $text: function (a) { return need().text(a); },
    $eval: function (f) { return need().evalFormula(f); },
    $sheets: function () { return need().sheetNames(); },
    $names: function () { return need().nameList(); }
  };
  return Promise.resolve(__cq_evaluate_tests(source, tests, logs, error ? 1 : 0, error, helpers));
}
`;

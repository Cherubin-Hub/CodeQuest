import { SHELL_COMMON_SOURCE } from "./shellParser.ts";
import { POWERBI_ENGINE_SOURCE } from "./powerbiEngine.ts";

/**
 * Zero-network Power BI (DAX) lesson runner. Plain-JS source, shared by the browser Web Worker
 * (lib/runner/runPowerbi.ts) and the content checker (scripts/runners/extra.ts).
 * Kept as a string so it ships verbatim into a Blob worker.
 *
 *   __cq_powerbi_run(files, source, tests) -> Promise<{ logs, error, results }>
 *
 * files[0] is the learner's model.dax; a lesson's setup (if any) arrives as a second file named "setup".
 * The setup and model.dax formats are documented at the top of powerbiEngine.ts.
 *
 * Test helpers available in `expr` tests:
 *   $measure("Total Sales", {"Product[Category]": "Bikes", "'Date'[Year]": [2023, 2024]})  -> value (BLANK = null)
 *   $value("CALCULATE([Total Sales], Product[Color] = \"Red\")", filters?)               -> value of any DAX expression
 *   $query(i)       -> rows (objects) of the i-th EVALUATE (0-based); keys "Product[Category]", "Category", "[Total]", "Total"
 *   $run("EVALUATE ...") -> rows of an ad-hoc query against the learner's model
 *   $table("Name")  -> rows of any table;  $column("Sales[Profit]") -> values of a column in row order
 *   $isMeasure(name), $isColumn("T[C]") (learner-defined column), $isTable(name) (learner calculated table)
 *   $near(a, b, tol?), $out(), $logs(), $error()
 */
export const POWERBI_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  POWERBI_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_powerbi_run(files, source, tests) {
  var api = null, crash = null;
  try { api = __cq_pbi_engine().run(files); }
  catch (e) { crash = "Internal engine error: " + (e && e.message ? e.message : String(e)); }
  var logs = api ? api.logs : [];
  var error = crash || (api && api.error()) || null;
  function need() { if (!api || !api.measure) throw new Error(error || "The model could not be built"); return api; }
  var helpers = {
    $logs: function () { return logs.slice(); },
    $out: function () { return logs.join("\n").replace(/[ \t]+$/gm, "").trim(); },
    $error: function () { return error; },
    $measure: function (n, f) { return need().measure(n, f); },
    $value: function (s, f) { return need().value(s, f); },
    $query: function (i) { return need().query(i); },
    $run: function (s) { return need().runQuery(s); },
    $table: function (n) { return need().table(n); },
    $column: function (s) { return need().column(s); },
    $isMeasure: function (n) { return !!(api && api.isMeasure && api.isMeasure(n)); },
    $isColumn: function (s) { return !!(api && api.isColumn && api.isColumn(s)); },
    $isTable: function (n) { return !!(api && api.isTable && api.isTable(n)); },
    $near: function (a, b, tol) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= (tol === undefined ? 1e-6 : tol); }
  };
  return Promise.resolve(__cq_evaluate_tests(source, tests, logs, error ? 1 : 0, error, helpers));
}
`;

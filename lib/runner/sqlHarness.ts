/**
 * Plain-JS source defining the SQL lesson runner. Runs on sql.js (SQLite compiled to
 * WebAssembly), both in the browser worker (lib/runner/runSql.ts) and in the content
 * checker (scripts/verify-content.ts), so lessons are graded the same way everywhere.
 * Kept as a string so it ships verbatim into a Blob worker. No backticks or dollar-brace.
 *
 *   __cq_sql_run(SQL, code, setup, tests) -> { logs, error, results }
 *   __cq_sql_tables(SQL, setup)           -> [{ name, columns, values }]
 *
 * Every run gets a fresh in-memory database built from the lesson's setup script.
 * Test types:
 *   result   — the learner's last result table equals the reference script's last
 *              result table (same rows, same order; column names ignored). The
 *              reference runs on its own fresh copy of the setup data.
 *   rows     — like result, but row order doesn't matter
 *   columns  — the last result's column names, comma separated (case-insensitive)
 *   expr     — SQL run on the learner's database after their code; the first value of
 *              the first row must be truthy (not NULL, 0 or '')
 *   output   — the printed result tables (as shown in the console) equal the value
 *   includes — the printed result tables contain the value
 *   code     — /regex/flags must match the source
 *   nocode   — /regex/flags must NOT match the source
 */
export const SQL_RUNNER = String.raw`
function __cq_sql_val(v) {
  if (v === null || v === undefined) return "NULL";
  if (v instanceof Uint8Array) return "<blob>";
  return String(v);
}

function __cq_sql_table(r) {
  var rows = r.values.map(function (row) { return row.map(__cq_sql_val); });
  var widths = r.columns.map(function (c, i) {
    var w = c.length;
    rows.forEach(function (row) { if (row[i].length > w) w = row[i].length; });
    return w;
  });
  function pad(s, n) { while (s.length < n) s += " "; return s; }
  function line(cells) {
    return cells.map(function (c, i) { return pad(c, widths[i]); }).join(" | ").replace(/\s+$/, "");
  }
  var out = [line(r.columns), widths.map(function (n) { return new Array(n + 1).join("-"); }).join("-+-")];
  rows.forEach(function (row) { out.push(line(row)); });
  out.push("(" + rows.length + (rows.length === 1 ? " row)" : " rows)"));
  return out;
}

/** Runs every statement; returns the result tables (statements with columns) and the first error. */
function __cq_sql_exec(db, sql) {
  var tables = [];
  var error = null;
  try {
    var it = db.iterateStatements(sql);
    var step = it.next();
    while (!step.done) {
      var stmt = step.value;
      var columns = stmt.getColumnNames();
      var values = [];
      while (stmt.step()) values.push(stmt.get());
      if (columns.length) tables.push({ columns: columns, values: values });
      step = it.next();
    }
  } catch (e) {
    error = "Error: " + (e && e.message ? e.message : String(e));
  }
  return { tables: tables, error: error };
}

function __cq_sql_fresh(SQL, setup) {
  var db = new SQL.Database();
  if (setup) {
    try { db.exec(setup); }
    catch (e) { db.close(); throw new Error("Lesson setup failed: " + (e && e.message ? e.message : String(e))); }
  }
  return db;
}

function __cq_sql_regex(s) {
  var m = /^\/(.*)\/([a-z]*)$/.exec(s);
  return m ? new RegExp(m[1], m[2]) : new RegExp(s);
}

function __cq_sql_truthy(v) {
  return !(v === null || v === undefined || v === 0 || v === "" || v === "0");
}

function __cq_sql_run(SQL, code, setup, tests) {
  var db;
  try { db = __cq_sql_fresh(SQL, setup); }
  catch (e) {
    return { logs: [], error: String(e.message || e), results: tests.map(function (t) { return { name: t.name, passed: false }; }) };
  }

  var run = __cq_sql_exec(db, code);
  var logs = [];
  run.tables.forEach(function (t, i) {
    if (i) logs.push("");
    logs = logs.concat(__cq_sql_table(t));
  });
  var out = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
  var last = run.tables.length ? run.tables[run.tables.length - 1] : null;

  var refCache = {};
  function reference(script) {
    if (!refCache.hasOwnProperty(script)) {
      var rdb = __cq_sql_fresh(SQL, setup);
      var r = __cq_sql_exec(rdb, script);
      rdb.close();
      if (r.error) throw new Error("Lesson test is broken: " + r.error);
      refCache[script] = r.tables.length ? r.tables[r.tables.length - 1] : { columns: [], values: [] };
    }
    return refCache[script];
  }

  var results = tests.map(function (t) {
    if (t.type === "code") return { name: t.name, passed: __cq_sql_regex(t.value).test(code) };
    if (t.type === "nocode") return { name: t.name, passed: !__cq_sql_regex(t.value).test(code) };
    if (run.error) return { name: t.name, passed: false, message: "Your SQL raised an error" };

    if (t.type === "result" || t.type === "rows" || t.type === "columns") {
      if (!last) return { name: t.name, passed: false, message: "Your code didn't return any rows. Did you write a SELECT?" };
      if (t.type === "columns") {
        var want = t.value.split(",").map(function (c) { return c.trim().toLowerCase(); });
        var got = last.columns.map(function (c) { return c.toLowerCase(); });
        var okc = want.join(",") === got.join(",");
        return { name: t.name, passed: okc, message: okc ? undefined : "Expected columns: " + t.value.split(",").map(function (c) { return c.trim(); }).join(", ") };
      }
      var ref;
      try { ref = reference(t.value); }
      catch (e) { return { name: t.name, passed: false, message: String(e.message || e) }; }
      var a = last.values.map(function (row) { return JSON.stringify(row); });
      var b = ref.values.map(function (row) { return JSON.stringify(row); });
      if (t.type === "rows") { a.sort(); b.sort(); }
      var ok = a.join("\n") === b.join("\n");
      return { name: t.name, passed: ok, message: ok ? undefined : "Expected result:\n" + __cq_sql_table(ref).join("\n") };
    }

    if (t.type === "expr") {
      try {
        var r = db.exec(t.value);
        var v = r.length && r[0].values.length ? r[0].values[0][0] : null;
        return { name: t.name, passed: __cq_sql_truthy(v) };
      } catch (e) {
        return { name: t.name, passed: false, message: "Error: " + (e && e.message ? e.message : String(e)) };
      }
    }

    var expected = t.value.replace(/\\n/g, "\n").trim();
    if (t.type === "output") {
      var oko = out === expected;
      return { name: t.name, passed: oko, message: oko ? undefined : "Expected output:\n" + expected };
    }
    if (t.type === "includes") return { name: t.name, passed: out.indexOf(expected) !== -1 };
    return { name: t.name, passed: false, message: "Unknown test type" };
  });

  db.close();
  return { logs: logs, error: run.error || undefined, results: results };
}

function __cq_sql_tables(SQL, setup) {
  var db = __cq_sql_fresh(SQL, setup);
  var names = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid");
  var list = names.length ? names[0].values.map(function (r) { return r[0]; }) : [];
  var tables = list.map(function (name) {
    var r = __cq_sql_exec(db, 'SELECT * FROM "' + String(name).replace(/"/g, '""') + '" LIMIT 50');
    var t = r.tables[0] || { columns: [], values: [] };
    return { name: name, columns: t.columns, values: t.values.map(function (row) { return row.map(__cq_sql_val); }) };
  });
  db.close();
  return tables;
}
`;

/**
 * Plain-JS source defining the PostgreSQL lesson runner. Runs on PGlite (real PostgreSQL
 * compiled to WebAssembly), both in the browser worker (lib/runner/runPostgres.ts) and in
 * the content checker (scripts/runners/postgres.ts), so lessons are graded the same way
 * everywhere. Kept as a string so it ships verbatim into a Blob worker. No backticks or
 * dollar-brace.
 *
 *   await __cq_pg_run(db, code, setup, tests) -> { logs, error, results }
 *   await __cq_pg_tables(db, setup)           -> [{ name, columns, values }]
 *
 * `db` is a PGlite instance that the runner owns: every run first resets it to a clean
 * database (rolls back any open transaction, DISCARD ALL, drops every user schema and
 * recreates public), then runs the lesson's setup script. Learner code is split into
 * statements and run one by one, like psql, so earlier results survive a later error.
 * All values come back as PostgreSQL's own text output (t/f booleans, 2.50 numerics,
 * {a,b} arrays), with NULL shown as NULL. The session time zone is UTC.
 *
 * Test types (same as lib/runner/sqlHarness.ts):
 *   result   — the learner's last result table equals the reference script's last
 *              result table (same rows, same order; column names ignored). The
 *              reference runs on its own clean copy of the setup data.
 *   rows     — like result, but row order doesn't matter
 *   columns  — the last result's column names, comma separated (case-insensitive)
 *   expr     — SQL run on the learner's database after their code; the first value of
 *              the first row must be truthy (not NULL, false, 0 or '')
 *   output   — the printed result tables (as shown in the console) equal the value
 *   includes — the printed result tables contain the value
 *   code     — /regex/flags must match the source
 *   nocode   — /regex/flags must NOT match the source
 *
 * Every database also has a helper function for expr tests: cq_rejects('INSERT ...')
 * returns true when the statement fails (a constraint stopped it) and false when it
 * succeeds; the statement is rolled back either way, so it never changes the data.
 */
export const PG_RUNNER = String.raw`
var __cq_pg_raw = (function () {
  var p = {};
  for (var i = 0; i < 16384; i++) p[i] = function (x) { return x; };
  return { rowMode: "array", parsers: p };
})();

var __cq_pg_queue = Promise.resolve();
function __cq_pg_locked(fn) {
  var next = __cq_pg_queue.then(fn, fn);
  __cq_pg_queue = next.then(function () {}, function () {});
  return next;
}

var __cq_pg_max_rows = 500;

function __cq_pg_val(v) {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function __cq_pg_table(r) {
  var shown = r.values.slice(0, __cq_pg_max_rows);
  var rows = shown.map(function (row) { return row.map(__cq_pg_val); });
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
  if (r.values.length > shown.length) out.push("... (" + (r.values.length - shown.length) + " more rows not shown)");
  out.push("(" + r.values.length + (r.values.length === 1 ? " row)" : " rows)"));
  return out;
}

function __cq_pg_ident(c) { return /[A-Za-z0-9_]/.test(c); }

/** Splits SQL into statements, respecting quotes, dollar quotes and comments. psql meta-commands (\dt) become their own items. */
function __cq_pg_split(sql) {
  var out = [];
  var start = 0;
  var content = false;
  var i = 0;
  var n = sql.length;
  function push(end) {
    if (content) out.push({ sql: sql.slice(start, end).trim(), meta: false });
    content = false;
  }
  while (i < n) {
    var c = sql[i];
    var d = sql[i + 1];
    if (c === "-" && d === "-") {
      var nl = sql.indexOf("\n", i);
      i = nl === -1 ? n : nl + 1;
      continue;
    }
    if (c === "/" && d === "*") {
      var depth = 1;
      i += 2;
      while (i < n && depth > 0) {
        if (sql[i] === "/" && sql[i + 1] === "*") { depth++; i += 2; }
        else if (sql[i] === "*" && sql[i + 1] === "/") { depth--; i += 2; }
        else i++;
      }
      continue;
    }
    if (c === "\\" && !content) {
      var end = sql.indexOf("\n", i);
      if (end === -1) end = n;
      out.push({ sql: sql.slice(i, end).trim(), meta: true });
      i = end;
      start = i;
      continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (!content) { start = i; content = true; }
    if (c === "'") {
      var esc = i > 0 && (sql[i - 1] === "E" || sql[i - 1] === "e") && !(i > 1 && __cq_pg_ident(sql[i - 2]));
      i++;
      while (i < n) {
        if (esc && sql[i] === "\\") { i += 2; continue; }
        if (sql[i] === "'") {
          if (sql[i + 1] === "'") { i += 2; continue; }
          break;
        }
        i++;
      }
      i++;
      continue;
    }
    if (c === '"') {
      i++;
      while (i < n && sql[i] !== '"') i++;
      i++;
      continue;
    }
    if (c === "$" && !(i > 0 && __cq_pg_ident(sql[i - 1]))) {
      var m = /^\$([A-Za-z_][A-Za-z0-9_]*)?\$/.exec(sql.slice(i));
      if (m) {
        var close = sql.indexOf(m[0], i + m[0].length);
        i = close === -1 ? n : close + m[0].length;
        continue;
      }
    }
    if (c === ";") {
      push(i);
      i++;
      start = i;
      continue;
    }
    i++;
  }
  push(n);
  return out;
}

function __cq_pg_msg(e) {
  return e && e.message ? e.message : String(e);
}

/** Runs every statement in order; returns the result tables and the first error (execution stops there, like psql -v ON_ERROR_STOP=1). */
async function __cq_pg_exec(db, sql) {
  var tables = [];
  var error = null;
  var stmts = __cq_pg_split(sql);
  for (var s = 0; s < stmts.length; s++) {
    var st = stmts[s];
    if (st.meta) {
      error = "Error: psql meta-commands like " + st.sql.split(/\s/)[0] + " only work in the psql terminal. Write a SQL statement here instead.";
      break;
    }
    try {
      var res = await db.exec(st.sql, __cq_pg_raw);
      for (var k = 0; k < res.length; k++) {
        var r = res[k];
        if (r.fields && r.fields.length) {
          tables.push({ columns: r.fields.map(function (f) { return f.name; }), values: r.rows });
        }
      }
    } catch (e) {
      error = "Error: " + __cq_pg_msg(e);
      if (stmts.length > 1) error += "\n  in statement " + (s + 1) + ": " + (st.sql.length > 120 ? st.sql.slice(0, 117) + "..." : st.sql);
      break;
    }
  }
  return { tables: tables, error: error };
}

async function __cq_pg_reset(db) {
  try { await db.exec("ROLLBACK"); } catch (e) {}
  try { await db.exec("DISCARD ALL"); } catch (e) {}
  var res = await db.exec(
    "SELECT nspname FROM pg_namespace WHERE nspname NOT LIKE 'pg\\_%' AND nspname <> 'information_schema'",
    __cq_pg_raw
  );
  var drops = res[0].rows.map(function (row) {
    return 'DROP SCHEMA IF EXISTS "' + String(row[0]).replace(/"/g, '""') + '" CASCADE;';
  }).join(" ");
  await db.exec(drops + " CREATE SCHEMA public; SET TIME ZONE 'UTC'; " + __cq_pg_helpers);
}

// Test helper for expr tests: cq_rejects('INSERT ...') is true when the statement fails
// (e.g. a constraint stops it). The statement is always rolled back either way.
var __cq_pg_helpers =
  "CREATE FUNCTION public.cq_rejects(stmt text) RETURNS boolean LANGUAGE plpgsql AS $cq$ " +
  "BEGIN BEGIN EXECUTE stmt; RAISE EXCEPTION USING ERRCODE = 'CQ001'; " +
  "EXCEPTION WHEN SQLSTATE 'CQ001' THEN RETURN false; WHEN others THEN RETURN true; END; END $cq$;";

async function __cq_pg_fresh(db, setup) {
  await __cq_pg_reset(db);
  if (setup && setup.trim()) {
    var r = await __cq_pg_exec(db, setup);
    if (r.error) throw new Error("Lesson setup failed: " + r.error.replace(/^Error: /, ""));
  }
}

function __cq_pg_regex(s) {
  var m = /^\/(.*)\/([a-z]*)$/.exec(s);
  return m ? new RegExp(m[1], m[2]) : new RegExp(s);
}

function __cq_pg_truthy(v) {
  if (v === null || v === undefined) return false;
  var s = String(v).trim().toLowerCase();
  return !(s === "" || s === "0" || s === "f" || s === "false");
}

function __cq_pg_run(db, code, setup, tests) {
  return __cq_pg_locked(function () { return __cq_pg_run_now(db, code, setup, tests); });
}

async function __cq_pg_run_now(db, code, setup, tests) {
  function failAll(msg) {
    return { logs: [], error: msg, results: tests.map(function (t) { return { name: t.name, passed: false }; }) };
  }

  // Reference scripts first: each on its own clean copy of the setup data.
  var refs = {};
  for (var ti = 0; ti < tests.length; ti++) {
    var tt = tests[ti];
    if ((tt.type === "result" || tt.type === "rows") && !refs.hasOwnProperty(tt.value)) {
      try {
        await __cq_pg_fresh(db, setup);
      } catch (e) {
        return failAll(__cq_pg_msg(e));
      }
      var rr = await __cq_pg_exec(db, tt.value);
      refs[tt.value] = rr.error
        ? { error: "Lesson test is broken: " + rr.error }
        : (rr.tables.length ? rr.tables[rr.tables.length - 1] : { columns: [], values: [] });
    }
  }

  try {
    await __cq_pg_fresh(db, setup);
  } catch (e) {
    return failAll(__cq_pg_msg(e));
  }

  var run = await __cq_pg_exec(db, code);
  var logs = [];
  run.tables.forEach(function (t, i) {
    if (i) logs.push("");
    logs = logs.concat(__cq_pg_table(t));
  });
  var out = logs.join("\n").replace(/[ \t]+$/gm, "").trim();
  var last = run.tables.length ? run.tables[run.tables.length - 1] : null;

  var results = [];
  for (var j = 0; j < tests.length; j++) {
    var t = tests[j];
    if (t.type === "code") { results.push({ name: t.name, passed: __cq_pg_regex(t.value).test(code) }); continue; }
    if (t.type === "nocode") { results.push({ name: t.name, passed: !__cq_pg_regex(t.value).test(code) }); continue; }
    if (run.error) { results.push({ name: t.name, passed: false, message: "Your SQL raised an error" }); continue; }

    if (t.type === "result" || t.type === "rows" || t.type === "columns") {
      if (!last) { results.push({ name: t.name, passed: false, message: "Your code didn't return any rows. Did you write a SELECT?" }); continue; }
      if (t.type === "columns") {
        var want = t.value.split(",").map(function (c) { return c.trim().toLowerCase(); });
        var got = last.columns.map(function (c) { return c.toLowerCase(); });
        var okc = want.join(",") === got.join(",");
        results.push({ name: t.name, passed: okc, message: okc ? undefined : "Expected columns: " + t.value.split(",").map(function (c) { return c.trim(); }).join(", ") });
        continue;
      }
      var ref = refs[t.value];
      if (ref.error) { results.push({ name: t.name, passed: false, message: ref.error }); continue; }
      var a = last.values.map(function (row) { return JSON.stringify(row); });
      var b = ref.values.map(function (row) { return JSON.stringify(row); });
      if (t.type === "rows") { a.sort(); b.sort(); }
      var ok = a.join("\n") === b.join("\n");
      results.push({ name: t.name, passed: ok, message: ok ? undefined : "Expected result:\n" + __cq_pg_table(ref).join("\n") });
      continue;
    }

    if (t.type === "expr") {
      try {
        var er = await db.exec(t.value, __cq_pg_raw);
        var withRows = er.filter(function (x) { return x.fields && x.fields.length; });
        var lastR = withRows.length ? withRows[withRows.length - 1] : null;
        var v = lastR && lastR.rows.length ? lastR.rows[0][0] : null;
        results.push({ name: t.name, passed: __cq_pg_truthy(v) });
      } catch (e) {
        results.push({ name: t.name, passed: false, message: "Error: " + __cq_pg_msg(e) });
      }
      continue;
    }

    var expected = t.value.replace(/\\n/g, "\n").trim();
    if (t.type === "output") {
      var oko = out === expected;
      results.push({ name: t.name, passed: oko, message: oko ? undefined : "Expected output:\n" + expected });
      continue;
    }
    if (t.type === "includes") { results.push({ name: t.name, passed: out.indexOf(expected) !== -1 }); continue; }
    results.push({ name: t.name, passed: false, message: "Unknown test type" });
  }

  return { logs: logs, error: run.error || undefined, results: results };
}

function __cq_pg_tables(db, setup) {
  return __cq_pg_locked(async function () {
    await __cq_pg_fresh(db, setup);
    var res = await db.exec(
      "SELECT n.nspname, c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace " +
      "WHERE c.relkind IN ('r', 'p') AND n.nspname NOT LIKE 'pg\\_%' AND n.nspname <> 'information_schema' ORDER BY c.oid",
      __cq_pg_raw
    );
    var tables = [];
    var list = res[0].rows;
    for (var i = 0; i < list.length; i++) {
      var schema = list[i][0];
      var name = list[i][1];
      var q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
      var r = await __cq_pg_exec(db, "SELECT * FROM " + q(schema) + "." + q(name) + " LIMIT 50");
      var t = r.tables[0] || { columns: [], values: [] };
      tables.push({
        name: schema === "public" ? name : schema + "." + name,
        columns: t.columns,
        values: t.values.map(function (row) { return row.map(__cq_pg_val); }),
      });
    }
    return tables;
  });
}
`;

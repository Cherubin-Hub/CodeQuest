// Applies new schema migrations (each exactly once, tracked in public._cq_migrations)
// and the generated seed (always; it's idempotent).
// Run: npm run db:apply   (reads SUPABASE_DB_URL from .env.local)
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Read the raw line ourselves: dotenv-style parsers cut unquoted values at "#",
// which breaks passwords containing it.
function rawEnvValue(name: string) {
  try {
    const line = readFileSync(join(root, ".env.local"), "utf8")
      .split(/\r?\n/)
      .find((l) => l.startsWith(`${name}=`));
    return line?.slice(name.length + 1).trim().replace(/^(['"])(.*)\1$/, "$2") || undefined;
  } catch {
    return undefined;
  }
}
const url = rawEnvValue("SUPABASE_DB_URL") ?? process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("SUPABASE_DB_URL is not set in .env.local");
  process.exit(1);
}

// Parse by hand so passwords with unencoded special characters (@ # / ? etc.) still work.
const m = /^postgres(?:ql)?:\/\/([^:]+):(.*)@([^@/:]+)(?::(\d+))?\/([^?]*)/.exec(url.trim());
if (!m) {
  console.error("SUPABASE_DB_URL doesn't look like postgresql://user:password@host:port/database");
  process.exit(1);
}
const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
const rawPassword = decode(m[2]);
// Supabase shows the string as ...:[YOUR-PASSWORD]@... — accept it with or without the brackets.
const passwords = /^\[.*\]$/.test(rawPassword) ? [rawPassword.slice(1, -1), rawPassword] : [rawPassword];

let client!: pg.Client;
for (const [i, password] of passwords.entries()) {
  client = new pg.Client({
    user: decode(m[1]),
    password,
    host: m[3],
    port: Number(m[4] ?? 5432),
    database: m[5] || "postgres",
    ssl: { rejectUnauthorized: false },
  });
  try {
    await client.connect();
    break;
  } catch (e) {
    const authFailed = /password authentication failed/i.test((e as Error).message);
    if (!authFailed || i === passwords.length - 1) {
      console.error("✗ Could not connect:", (e as Error).message);
      process.exit(1);
    }
  }
}

try {
  // Track applied migrations so each file runs exactly once.
  const migrationsDir = join(root, "supabase", "migrations");
  const files = readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();
  await client.query("create table if not exists public._cq_migrations (name text primary key, applied_at timestamptz not null default now())");
  await client.query("revoke all on public._cq_migrations from anon, authenticated");
  const { rows: existing } = await client.query("select to_regclass('public.profiles') is not null as exists");
  const { rows: applied } = await client.query("select name from public._cq_migrations");
  const done = new Set(applied.map((r: { name: string }) => r.name));
  // Databases created before migration tracking already have the first migration.
  if (existing[0].exists && done.size === 0 && files[0]) {
    await client.query("insert into public._cq_migrations (name) values ($1)", [files[0]]);
    done.add(files[0]);
  }
  for (const file of files) {
    if (done.has(file)) continue;
    console.log(`• Applying ${file}`);
    await client.query("begin");
    await client.query(readFileSync(join(migrationsDir, file), "utf8"));
    await client.query("insert into public._cq_migrations (name) values ($1)", [file]);
    await client.query("commit");
  }
  if (files.every((f) => done.has(f))) console.log("• Schema up to date");

  console.log("• Applying seed.sql");
  await client.query(readFileSync(join(root, "supabase", "seed.sql"), "utf8"));

  const counts = await client.query(
    "select (select count(*) from public.courses)::int courses, (select count(*) from public.lessons)::int lessons, (select count(*) from public.missions)::int missions",
  );
  console.log("✓ Done:", counts.rows[0]);
} catch (e) {
  await client.query("rollback").catch(() => {});
  console.error("✗ Failed:", (e as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}

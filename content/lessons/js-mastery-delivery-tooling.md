---
title: Deploy Preflight Check
kind: mastery
---
=== theory
🚀 Before a release, CI runs one preflight step that checks the package manifest, builds the public browser config from the environment, and confirms every release gate. Instead of stopping at the first issue, it lists every problem so the team can fix them in one pass.
=== task
Write `preflight({ manifest, env, report })` returning `{ ready, config, problems }`. Collect problems in this exact order and wording:

1. Manifest: `manifest: type must be "module"` unless `manifest.type === "module"`; then `manifest: missing script "test"` and `manifest: missing script "build"` for each script that is not a non-empty string.
2. Config: `config: API_URL must be https without credentials` when `env.API_URL` is malformed, not `https:`, or contains a username/password; `config: MODE must be production or development` otherwise invalid. `config` is `{ apiURL, mode }` (with the normalized URL `href`) only when both are valid, else `null`. Never copy other env fields.
3. Gates: `gate: <key>` for each of `tests`, `lint`, `build`, `keyboard`, `secretsReviewed`, `rollbackPlan` that is not exactly `true`.

`ready` is `true` only when there are no problems. The starter prints:

```
manifest: missing script "build"
config: API_URL must be https without credentials
gate: keyboard
gate: rollbackPlan
ready: false
```
=== hint
Push into one `problems` array as you go. Parse the URL inside try/catch and treat a throw like any other invalid value.
=== starter
const manifest = { name: "notes-app", private: true, type: "module", scripts: { test: "node --test", build: "" } };
const env = { API_URL: "https://deploy:hunter2@api.notes.example.test", MODE: "production", PRIVATE_TOKEN: "sk-secret" };
const report = { tests: true, lint: true, build: true, keyboard: "mostly", secretsReviewed: true };

function preflight({ manifest, env, report }) {
  // Your code here
}

const result = preflight({ manifest, env, report });
for (const problem of result.problems) console.log(problem);
console.log("ready:", result.ready);
=== solution
const manifest = { name: "notes-app", private: true, type: "module", scripts: { test: "node --test", build: "" } };
const env = { API_URL: "https://deploy:hunter2@api.notes.example.test", MODE: "production", PRIVATE_TOKEN: "sk-secret" };
const report = { tests: true, lint: true, build: true, keyboard: "mostly", secretsReviewed: true };

const GATES = ["tests", "lint", "build", "keyboard", "secretsReviewed", "rollbackPlan"];

function publicURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function preflight({ manifest, env, report }) {
  const problems = [];

  if (manifest.type !== "module") problems.push('manifest: type must be "module"');
  for (const script of ["test", "build"]) {
    const command = manifest.scripts?.[script];
    if (typeof command !== "string" || command === "") problems.push(`manifest: missing script "${script}"`);
  }

  const apiURL = publicURL(env.API_URL);
  const modeOk = ["production", "development"].includes(env.MODE);
  if (!apiURL) problems.push("config: API_URL must be https without credentials");
  if (!modeOk) problems.push("config: MODE must be production or development");
  const config = apiURL && modeOk ? { apiURL, mode: env.MODE } : null;

  for (const key of GATES) if (report[key] !== true) problems.push(`gate: ${key}`);

  return { ready: problems.length === 0, config, problems };
}

const result = preflight({ manifest, env, report });
for (const problem of result.problems) console.log(problem);
console.log("ready:", result.ready);
=== tests
output | Lists every release problem | manifest: missing script "build"\nconfig: API_URL must be https without credentials\ngate: keyboard\ngate: rollbackPlan\nready: false
expr | Passes a complete release | (()=>{const r=preflight({manifest:{type:"module",scripts:{test:"node --test",build:"vite build"}},env:{API_URL:"https://api.example.test",MODE:"development",PRIVATE_TOKEN:"x"},report:{tests:true,lint:true,build:true,keyboard:true,secretsReviewed:true,rollbackPlan:true}});return r.ready===true&&r.problems.length===0&&JSON.stringify(r.config)==='{"apiURL":"https://api.example.test/","mode":"development"}';})()
expr | Checks manifest type and missing scripts | (()=>{const r=preflight({manifest:{type:"commonjs"},env:{API_URL:"https://a.test",MODE:"production"},report:{tests:true,lint:true,build:true,keyboard:true,secretsReviewed:true,rollbackPlan:true}});return r.problems.join("|")==='manifest: type must be "module"|manifest: missing script "test"|manifest: missing script "build"'&&r.ready===false&&r.config!==null;})()
expr | Rejects insecure, malformed and mode-less config | ["http://a.test","not a url",undefined].every(u=>{const r=preflight({manifest:{type:"module",scripts:{test:"t",build:"b"}},env:{API_URL:u,MODE:"staging"},report:{}});return r.config===null&&r.problems[0]==="config: API_URL must be https without credentials"&&r.problems[1]==="config: MODE must be production or development";})
expr | Requires gates to be exactly true | (()=>{const r=preflight({manifest:{type:"module",scripts:{test:"t",build:"b"}},env:{API_URL:"https://a.test",MODE:"production"},report:{tests:1,lint:"yes",build:true,keyboard:true,secretsReviewed:true}});return r.problems.join()==="gate: tests,gate: lint,gate: rollbackPlan";})()

---
title: Excluding Files With .dockerignore
kind: theory_practice
xp: 10
---
=== theory
When you run `COPY . .`, Docker sends the build context to the daemon. Without a `.dockerignore` file, local secrets (`.env`), huge dependency folders (`node_modules`), and transient logs (`*.log`) get copied into the image!

`.dockerignore` uses glob patterns (one per line) to exclude paths before `COPY` runs:
```text
node_modules
.git
.env
*.log
```
=== task
Update `.dockerignore` alongside `Dockerfile` so `COPY . .` copies `index.js` and `package.json`, while excluding:
1. `node_modules`
2. `.env`
3. `*.log`
4. `.git`
=== hint
Add `node_modules`, `.env`, `*.log`, and `.git` on separate lines inside `.dockerignore`.
=== setup
==> package.json <==
{"name":"web"}
==> index.js <==
console.log("clean");
==> .env <==
DB_PASS=supersecret
==> debug.log <==
trace line
==> node_modules/pkg/index.js <==
module.exports = {};
==> .git/HEAD <==
ref: refs/heads/main
=== starter
==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
COPY . .
CMD ["node", "index.js"]

==> .dockerignore <==
# Add ignore rules to keep secrets, dependencies, and logs out of the image
=== solution
==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
COPY . .
CMD ["node", "index.js"]

==> .dockerignore <==
node_modules
.git
.env
*.log
=== tests
expr | Copies index.js and package.json | $image()?.copiedFiles.includes("index.js") && $image()?.copiedFiles.includes("package.json")
expr | Excludes node_modules, .env, .git, and *.log | !$image()?.copiedFiles.some(f => f === ".env" || f === "debug.log" || f.startsWith("node_modules") || f.startsWith(".git"))
expr | .dockerignore lists ignore patterns | ($file(".dockerignore") || "").includes("node_modules") && ($file(".dockerignore") || "").includes(".env")

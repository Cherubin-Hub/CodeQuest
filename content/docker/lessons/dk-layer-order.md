---
title: Layer Ordering for Build Caching
kind: theory_practice
xp: 10
---
=== theory
Docker caches each `Dockerfile` step as a layer. Whenever a layer changes, **every layer after it must be rebuilt**.
Copying all source files before installing dependencies breaks caching on every code edit:
```dockerfile
# Slow: any edit to src/ invalidates npm ci!
COPY . .
RUN npm ci
```
Instead, place stable layers first: copy `package*.json`, install dependencies, and copy application source last.
=== task
Refactor `Dockerfile` to maximize build cache hits:
1. Keep `FROM node:20-alpine` and `WORKDIR /app`.
2. Copy manifests first with `COPY package*.json ./`.
3. Install dependencies with `RUN npm ci --omit=dev`.
4. Copy the rest of the workspace afterward with `COPY . .`.
5. Keep `CMD ["node", "src/app.js"]`.
=== hint
Move `COPY package*.json ./` and `RUN npm ci --omit=dev` above `COPY . .`.
=== setup
==> package.json <==
{"name":"cached-app"}
==> package-lock.json <==
{"lockfileVersion":3}
==> src/app.js <==
console.log("cached");
=== starter
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
CMD ["node", "src/app.js"]
=== solution
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
CMD ["node", "src/app.js"]
=== tests
expr | Copies package*.json before running npm ci | (() => { const L = $image()?.layers || []; const iPkg = L.findIndex(x => x.includes("COPY package")); const iRun = L.findIndex(x => x.includes("RUN npm ci")); const iAll = L.findIndex(x => x.includes("COPY . .")); return iPkg !== -1 && iRun > iPkg && iAll > iRun; })()
expr | Copies all app files including src/app.js | $image()?.copiedFiles.includes("src/app.js")
expr | Uses exec-form CMD ["node", "src/app.js"] | $image()?.cmd?.value.join(" ") === "node src/app.js"

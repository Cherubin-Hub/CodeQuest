---
title: Multi-Stage Builds
kind: theory_practice
xp: 10
---
=== theory
Compilers, TypeScript toolchains, and devDependencies bloat production images. **Multi-stage builds** let you compile in a `builder` stage and copy only the compiled output into a clean runtime stage:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json .
RUN npm ci
COPY src src
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/index.js"]
```
=== task
Write a two-stage `Dockerfile`:
1. Stage 1 (`FROM node:20-alpine AS builder`):
   - `WORKDIR /app`
   - `COPY package.json .` and `RUN npm ci`
   - `COPY src src` and `RUN npm run build`
2. Stage 2 (`FROM node:20-alpine AS runtime`):
   - `WORKDIR /app`
   - `COPY --from=builder /app/dist ./dist`
   - `CMD ["node", "dist/index.js"]`
=== hint
Name the first stage `AS builder`, run `npm run build`, then start a second `FROM node:20-alpine AS runtime` and use `COPY --from=builder /app/dist ./dist`.
=== setup
==> package.json <==
{"name":"ts-api"}
==> src/index.ts <==
console.log("compiled");
=== starter
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json .
RUN npm ci
COPY src src
RUN npm run build

# Add the second runtime stage copying /app/dist from builder
=== solution
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json .
RUN npm ci
COPY src src
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/index.js"]
=== tests
expr | Defines 2 build stages named builder and runtime | $image()?.stagesCount === 2 && $dockerfile()?.stages[0]?.name === "builder" && $dockerfile()?.stages[1]?.name === "runtime"
expr | Copies /app/dist from builder into runtime stage | $image()?.copiedFiles.includes("/app/dist") && $image()?.fs["/app/dist/index.js"] !== undefined
expr | Runtime stage runs dist/index.js | $image()?.cmd?.value.join(" ") === "node dist/index.js"

---
title: Your First Dockerfile
kind: theory_practice
xp: 10
---
=== theory
A `Dockerfile` is a recipe for building a container image layer by layer. Four essential instructions get almost any app running:
- `FROM <image>` picks the base image (every `Dockerfile` starts with `FROM`).
- `WORKDIR <dir>` sets the working directory inside the image for later commands.
- `COPY <src> <dst>` copies files from your workspace build context into the image.
- `CMD ["exec", "arg"]` sets the default command to run when a container starts.

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY index.js .
CMD ["node", "index.js"]
```
=== task
Complete `Dockerfile` to package `index.js` into a Node image:
1. Start from `node:20-alpine`.
2. Set `WORKDIR /app`.
3. `COPY index.js .` into the working directory.
4. Set `CMD ["node", "index.js"]` in exec form.
=== hint
Start with `FROM node:20-alpine`, then add `WORKDIR /app`, `COPY index.js .`, and `CMD ["node", "index.js"]`.
=== setup
==> index.js <==
console.log("Hello from Docker");
=== starter
# Build a minimal Node.js image for index.js
FROM node:20-alpine
# Set WORKDIR, COPY index.js, and configure CMD
=== solution
FROM node:20-alpine
WORKDIR /app
COPY index.js .
CMD ["node", "index.js"]
=== tests
expr | Uses node:20-alpine base image | $image()?.baseImage === "node:20-alpine"
expr | Sets WORKDIR to /app | $image()?.workdir === "/app"
expr | Copies index.js into the image | $image()?.copiedFiles.includes("index.js")
expr | Sets exec-form CMD ["node", "index.js"] | $image()?.cmd?.form === "exec" && $image()?.cmd?.value.join(" ") === "node index.js"
includes | Image builds successfully | Successfully built

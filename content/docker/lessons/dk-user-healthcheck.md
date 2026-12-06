---
title: Non-Root USER and HEALTHCHECK
kind: theory_practice
xp: 10
---
=== theory
Containers run as `root` by default, which increases risk if an app is compromised. Hardening your `Dockerfile` takes two key additions:
- Create an unprivileged user and switch to it with `USER <name>`:
  ```dockerfile
  RUN addgroup -S app && adduser -S app -G app
  USER app
  ```
- Define a `HEALTHCHECK` so Docker knows whether the process inside is healthy, not just alive:
  ```dockerfile
  HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:3000/health || exit 1
  ```
=== task
Harden `Dockerfile`:
1. Keep `FROM node:20-alpine`, `WORKDIR /app`, and `COPY server.js .`.
2. Add `RUN addgroup -S app && adduser -S app -G app` and switch to `USER app`.
3. Add `EXPOSE 3000`.
4. Configure `HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:3000/health || exit 1`.
5. End with `CMD ["node", "server.js"]`.
=== hint
Create the `app` group and user with `RUN` before `USER app`, then add `HEALTHCHECK --interval=30s --timeout=5s CMD ...`.
=== setup
==> server.js <==
console.log("healthy");
=== starter
FROM node:20-alpine
WORKDIR /app
COPY server.js .
# Create non-root user app, switch USER, add EXPOSE 3000 and HEALTHCHECK
CMD ["node", "server.js"]
=== solution
FROM node:20-alpine
WORKDIR /app
COPY server.js .
RUN addgroup -S app && adduser -S app -G app
USER app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "server.js"]
=== tests
expr | Runs container as non-root user app | $image()?.user === "app"
expr | Creates non-root user in RUN step | $image()?.runs.some(r => r.includes("adduser") && r.includes("app"))
expr | Defines HEALTHCHECK with interval and CMD | !!$image()?.healthcheck && $image().healthcheck.includes("--interval=30s") && $image().healthcheck.includes("CMD")
expr | Exposes port 3000 | $image()?.expose.includes("3000")

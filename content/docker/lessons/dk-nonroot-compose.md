---
title: Hardening Dockerfiles and Compose Stacks
kind: theory_practice
xp: 10
---
=== theory
Before shipping containers to production, close three common security and reliability gaps:
1. **Context leaks**: add `.dockerignore` so `.env` and `*.log` never enter `COPY . .`.
2. **Root privileges**: create and switch to a non-root `USER`, plus add a `HEALTHCHECK`.
3. **Resilience**: set `restart: unless-stopped` and place services on an explicit custom `networks:` entry in `compose.yaml`.
=== task
Harden the starter `Dockerfile`, `.dockerignore`, and `compose.yaml`:
1. In `.dockerignore`: exclude `.env` and `*.log`.
2. In `Dockerfile`: create non-root user `app` (`RUN addgroup -S app && adduser -S app -G app`), switch with `USER app`, and add `HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:3000/health || exit 1`.
3. In `compose.yaml`: add `restart: unless-stopped` and `networks: [secure-net]` to `api`, and declare top-level `networks: { secure-net: {} }`.
=== hint
Put `USER app` and `HEALTHCHECK` before `CMD` in `Dockerfile`, and list `.env` and `*.log` in `.dockerignore`.
=== setup
==> package.json <==
{"name":"hardened"}
==> index.js <==
console.log("ok");
==> .env <==
JWT_SECRET=dont_leak_me
==> error.log <==
warn
=== starter
==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]

==> .dockerignore <==
# Exclude .env and *.log

==> compose.yaml <==
services:
  api:
    build: .
    ports:
      - "3000:3000"
    restart: "no"
=== solution
==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN addgroup -S app && adduser -S app -G app
USER app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "index.js"]

==> .dockerignore <==
.env
*.log

==> compose.yaml <==
services:
  api:
    build: .
    ports:
      - "3000:3000"
    networks:
      - secure-net
    restart: unless-stopped

networks:
  secure-net: {}
=== tests
expr | Excludes .env and error.log from image build | !$image("api:latest")?.copiedFiles.some(f => f === ".env" || f === "error.log") && $image("api:latest")?.copiedFiles.includes("index.js")
expr | Runs image as non-root user app with HEALTHCHECK | $image("api:latest")?.user === "app" && !!$image("api:latest")?.healthcheck
expr | Configures restart unless-stopped and secure-net in Compose | $container("api")?.restart === "unless-stopped" && $network("secure-net") !== null && $container("api")?.networks.includes("secure-net")

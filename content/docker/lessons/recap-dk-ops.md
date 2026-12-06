---
title: Recap: Stack Verification and Clean Redeploy
kind: mastery
xp: 20
gems: 4
---
=== theory
Operators validate Compose configurations before deployment, verify running services via logs and `exec`, and cleanly tear down stale stacks (including volumes with `-v`) before redeploying.
=== task
The workspace contains `compose.yaml`, `Dockerfile`, and `app.js`. Write `commands.sh` to run the full operational cycle:
1. Validate the Compose file with `docker compose config`.
2. Bring up the stack with `docker compose up -d`.
3. Inspect running stack status (`docker compose ps`), view `api` logs (`docker logs api`), and check `api` environment (`docker exec api env`).
4. Tear down the stack and volumes (`docker compose down -v`), then redeploy with `docker compose up -d`.
=== hint
Run the seven Compose/Docker commands in order in `commands.sh`, ending with `docker compose up -d` so the stack is running at completion.
=== setup
==> compose.yaml <==
services:
  db:
    image: postgres:16-alpine
    volumes:
      - dbvol:/var/lib/postgresql/data
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      APP_MODE: live
volumes:
  dbvol: {}
==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
COPY app.js .
CMD ["node", "app.js"]
==> app.js <==
console.log("redeployed");
=== starter
==> commands.sh <==
# Validate compose config, up -d, ps, logs api, exec api env, down -v, and up -d again
=== solution
==> commands.sh <==
docker compose config
docker compose up -d
docker compose ps
docker logs api
docker exec api env
docker compose down -v
docker compose up -d
=== tests
includes | Validates compose config JSON | "APP_MODE": "live"
includes | Prints api startup log | [api] started from api:latest
includes | Prints APP_MODE=live from docker exec | APP_MODE=live
includes | Tears down stack and volumes before redeploy | Compose stack stopped
expr | Leaves api and db running with dbvol recreated | $container("api")?.running === true && $container("db")?.running === true && $volume("dbvol") !== null

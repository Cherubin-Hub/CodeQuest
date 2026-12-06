---
title: Recap: Networked App and Database Containers
kind: mastery
xp: 20
gems: 4
---
=== theory
Tie images, volumes, networks, restart policies, and inspection together by launching a stateful `db` container and a `web` application container that communicates with it over a dedicated bridge network.
=== task
Write `commands.sh` to deploy the two-container stack from the workspace `Dockerfile`:
1. Create network `app-net` and volume `app-data`.
2. Build the workspace image as `web-svc:1.0`.
3. Start `db` (`postgres:16-alpine`) in detached mode on `--network app-net`, mounting `-v app-data:/var/lib/data`, with `--restart unless-stopped`.
4. Start `web` (`web-svc:1.0`) in detached mode on `--network app-net`, publishing `-p 8080:3000`, setting `-e DB_HOST=db`, with `--restart unless-stopped`.
5. Run `docker inspect web` and `docker ps`.
=== hint
Create `app-net` and `app-data` first, build `web-svc:1.0`, launch `db` and `web` with `--network app-net`, then inspect `web` and run `docker ps`.
=== setup
==> Dockerfile <==
FROM node:20-alpine
WORKDIR /app
COPY index.js .
EXPOSE 3000
CMD ["node", "index.js"]
==> index.js <==
console.log("web-svc");
=== starter
==> commands.sh <==
# Create app-net and app-data, build web-svc:1.0, start db and web, inspect web, and list ps
=== solution
==> commands.sh <==
docker network create app-net
docker volume create app-data
docker build -t web-svc:1.0 .
docker run -d --name db --network app-net -v app-data:/var/lib/data --restart unless-stopped postgres:16-alpine
docker run -d --name web --network app-net -p 8080:3000 -e DB_HOST=db --restart unless-stopped web-svc:1.0
docker inspect web
docker ps
=== tests
expr | Creates network app-net and volume app-data | $network("app-net") !== null && $volume("app-data") !== null
expr | Builds web-svc:1.0 image | $image("web-svc:1.0") !== null
expr | Runs db on app-net with persistent volume and restart policy | $container("db")?.running === true && $container("db")?.networks.includes("app-net") && $container("db")?.mounts.includes("app-data:/var/lib/data") && $container("db")?.restart === "unless-stopped"
expr | Runs web on app-net with port 8080:3000 and DB_HOST=db | $container("web")?.running === true && $container("web")?.networks.includes("app-net") && $container("web")?.ports.includes("8080:3000") && $container("web")?.env?.DB_HOST === "db"
includes | Inspects web metadata | "DB_HOST": "db"

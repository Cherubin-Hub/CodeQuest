---
title: Persistent Data With Docker Volumes
kind: theory_practice
xp: 10
---
=== theory
A container's writable layer disappears when the container is removed. **Named volumes** let Docker manage persistent storage independently of any container's lifecycle:
- `docker volume create dbdata` creates a named local volume.
- `docker run -d --name db -v dbdata:/var/lib/postgresql/data pg:16` mounts `dbdata` inside the container.
- `docker volume ls` lists all volumes.
=== task
In `commands.sh`, persist database state using a named volume:
1. Create a volume named `dbdata`.
2. Start a detached container named `db` from `pg:16` with `-v dbdata:/var/lib/postgresql/data`.
3. List volumes with `docker volume ls`.
=== hint
Run `docker volume create dbdata`, then `docker run -d --name db -v dbdata:/var/lib/postgresql/data pg:16`, then `docker volume ls`.
=== setup
==> .cq-setup.sh <==
docker build -t pg:16 .
==> Dockerfile <==
FROM postgres:16-alpine
=== starter
==> commands.sh <==
# Create volume dbdata, mount it into container db from pg:16, and list volumes
=== solution
==> commands.sh <==
docker volume create dbdata
docker run -d --name db -v dbdata:/var/lib/postgresql/data pg:16
docker volume ls
=== tests
expr | Creates named volume dbdata | $volume("dbdata")?.name === "dbdata"
expr | Mounts dbdata into db container | $container("db")?.running === true && $container("db")?.mounts.includes("dbdata:/var/lib/postgresql/data")
includes | Lists dbdata in docker volume ls | dbdata
exitcode | Exits with 0 | 0

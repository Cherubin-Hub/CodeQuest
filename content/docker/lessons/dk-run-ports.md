---
title: Running Containers and Publishing Ports
kind: theory_practice
xp: 10
---
=== theory
`docker run` creates and starts a container from an image. Common runtime flags include:
- `-d` (detach): runs the container in the background and prints its container ID.
- `--name <name>`: assigns a human-readable name instead of a random one.
- `-p <hostPort>:<containerPort>`: publishes a container port to the host.
- `-e KEY=VALUE`: injects runtime environment variables.

```bash
docker run -d --name gateway -p 8080:80 -e API_TIER=public web:1.0
```
=== task
In `commands.sh`, launch a detached container from the pre-built `web:1.0` image:
1. Run in detached mode (`-d`).
2. Name the container `gateway` (`--name gateway`).
3. Publish port `8080:80` (`-p 8080:80`).
4. Set environment variable `API_TIER=public` (`-e API_TIER=public`).
=== hint
Use `docker run -d --name gateway -p 8080:80 -e API_TIER=public web:1.0`.
=== setup
==> .cq-setup.sh <==
docker build -t web:1.0 .
==> Dockerfile <==
FROM nginx:alpine
EXPOSE 80
=== starter
==> commands.sh <==
# Run detached container named gateway from web:1.0 on port 8080:80 with API_TIER=public
=== solution
==> commands.sh <==
docker run -d --name gateway -p 8080:80 -e API_TIER=public web:1.0
=== tests
expr | Container gateway is running from web:1.0 | $container("gateway")?.running === true && $container("gateway")?.image === "web:1.0"
expr | Publishes port 8080:80 | $container("gateway")?.ports.includes("8080:80")
expr | Sets API_TIER=public environment variable | $container("gateway")?.env?.API_TIER === "public"
code | Uses detached mode (-d or --detach) | /(?:-d|--detach)\b/

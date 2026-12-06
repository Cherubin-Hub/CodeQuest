---
title: Building and Tagging Images
kind: theory_practice
xp: 10
---
=== theory
The Docker CLI turns a `Dockerfile` into a named image and lets you apply multiple version tags:
- `docker build -t web-api:1.0 --build-arg APP_ENV=staging .` builds the image from `.`, passes a build arg, and tags it `web-api:1.0`.
- `docker tag web-api:1.0 web-api:latest` creates an additional tag pointing to the same image.
- `docker images` lists local images with their repository, tag, and ID.
=== task
Write `commands.sh` to build, tag, and list the image from the workspace `Dockerfile`:
1. Build the current directory `.` with tag `web-api:1.0` and `--build-arg APP_ENV=staging`.
2. Tag `web-api:1.0` as `web-api:latest`.
3. List all images with `docker images`.
=== hint
Pass `--build-arg APP_ENV=staging` and `-t web-api:1.0` before `.` in `docker build`.
=== setup
==> Dockerfile <==
FROM node:20-alpine
ARG APP_ENV=dev
ENV MODE=$APP_ENV
WORKDIR /app
COPY app.js .
CMD ["node", "app.js"]
==> app.js <==
console.log("api");
=== starter
==> commands.sh <==
# Build web-api:1.0 with APP_ENV=staging, tag as web-api:latest, and run docker images
=== solution
==> commands.sh <==
docker build -t web-api:1.0 --build-arg APP_ENV=staging .
docker tag web-api:1.0 web-api:latest
docker images
=== tests
expr | Builds web-api:1.0 with APP_ENV=staging | $image("web-api:1.0")?.env?.MODE === "staging"
expr | Tags web-api:latest pointing to same image | $image("web-api:latest")?.id === $image("web-api:1.0")?.id
includes | Lists web-api in docker images output | web-api
exitcode | Exits with code 0 | 0

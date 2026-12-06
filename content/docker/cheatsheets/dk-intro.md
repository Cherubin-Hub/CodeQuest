## Images, Containers and Dockerfiles
- Every `Dockerfile` starts with `FROM <image>` (for example `FROM node:20-alpine`).
- `WORKDIR /app` sets the working directory inside the image for subsequent instructions.
- `COPY <src> <dst>` copies files from the build context into the image; `RUN <cmd>` executes commands at build time.
- `EXPOSE <port>` documents the port the container listens on.
- `ENTRYPOINT` defines the fixed executable (`["node"]`), while `CMD` supplies default arguments (`["server.js"]`) or the full command (`["node", "server.js"]`).
- Prefer exec form (`["cmd", "arg"]`) over shell form so signals (`SIGTERM`) reach your process directly.

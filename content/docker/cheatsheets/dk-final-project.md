## Final Project: Containerized Microservice Stack
- Pair a multi-stage `Dockerfile` (`builder` → `runtime`) with a strict `.dockerignore` so the final image is small, non-root, and health-checked.
- Define `api` and `db` services in `compose.yaml` wired via a dedicated network, named database volume, `depends_on`, and `restart: unless-stopped`.
- Validate and launch the stack from `commands.sh` (`docker compose config`, `docker compose up -d`, `docker compose ps`, `docker build`, `docker logs`, `docker exec`).

## Inspecting and Hardening Containers
- Debug misbehaving containers by checking `docker ps -a`, reading `docker logs <name>`, inspecting config with `docker inspect <name>`, and running checks via `docker exec`.
- Harden images with `.dockerignore` (never leak `.env` or secrets), a non-root `USER`, and a `HEALTHCHECK`.
- Harden Compose services with explicit `restart: unless-stopped`, isolated networks, and health checks before `depends_on`.

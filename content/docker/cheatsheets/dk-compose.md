## Docker Compose Stacks
- Define multi-container stacks in `compose.yaml` under top-level `services:`, `volumes:`, and `networks:`.
- Use `build:` (either `.` or `{ context, dockerfile, target, args }`) for local images and `image:` for registry images.
- Configure runtime behavior per service with `ports:`, `environment:`, `volumes:`, `networks:`, `restart:`, `healthcheck:`, and `depends_on:`.
- Manage the stack with `docker compose config`, `docker compose up -d`, `docker compose ps`, and `docker compose down` (`-v` also removes named volumes).

---
title: Compose Volumes and Custom Networks
kind: theory_practice
xp: 10
---
=== theory
In `compose.yaml`, named volumes and custom networks are declared at the top level (`volumes:` and `networks:`) and then attached to individual services:

```yaml
services:
  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - appnet
volumes:
  pgdata: {}
networks:
  appnet: {}
```
=== task
Complete `compose.yaml`:
1. Declare top-level `volumes:` containing `pgdata: {}` and top-level `networks:` containing `appnet: {}`.
2. Define service `db` (`image: postgres:16-alpine`) mounting `pgdata:/var/lib/postgresql/data` on network `appnet`.
3. Define service `api` (`image: node:20-alpine`) attached to network `appnet`.
=== hint
Put `volumes:` and `networks:` at root indentation (0 spaces) below `services:`.
=== starter
==> compose.yaml <==
services:
  db:
    image: postgres:16-alpine
    # Attach pgdata volume and appnet network
  api:
    image: node:20-alpine
    # Attach appnet network

# Declare top-level volumes and networks
=== solution
==> compose.yaml <==
services:
  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - appnet
  api:
    image: node:20-alpine
    networks:
      - appnet

volumes:
  pgdata: {}

networks:
  appnet: {}
=== tests
expr | Declares and creates volume pgdata and network appnet | $volume("pgdata") !== null && $network("appnet") !== null
expr | Mounts pgdata on db and puts db on appnet | $container("db")?.mounts.includes("pgdata:/var/lib/postgresql/data") && $container("db")?.networks.includes("appnet")
expr | Attaches api to appnet | $container("api")?.networks.includes("appnet")

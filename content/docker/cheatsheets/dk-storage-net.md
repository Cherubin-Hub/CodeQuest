## Volumes and Container Networking
- Create and mount named volumes so data survives container replacement: `docker volume create pgdata` and `docker run -v pgdata:/var/lib/postgresql/data ...`.
- Create custom bridge networks for isolated service discovery: `docker network create app-net`.
- Attach containers at launch (`docker run --network app-net ...`) or dynamically (`docker network connect app-net <container>`).
- Set restart resilience (`--restart unless-stopped`) and inspect full container/image metadata with `docker inspect <target>`.

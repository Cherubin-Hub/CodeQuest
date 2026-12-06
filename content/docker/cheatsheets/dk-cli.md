## Managing Containers With the CLI
- Build and tag images: `docker build -t my-app:1.0 .` (`-f` custom Dockerfile, `--target` stage, `--build-arg K=V`).
- Alias and list images: `docker tag src:tag dst:tag`, `docker images`, `docker rmi <image>`.
- Run containers: `docker run -d --name api -p 8080:3000 -e NODE_ENV=production my-app:1.0`.
- Inspect running state: `docker ps` (`-a` includes stopped), `docker logs <name>`, `docker exec <name> <cmd>`.
- Lifecycle control: `docker stop`, `docker start`, `docker restart`, and `docker rm <name>`.

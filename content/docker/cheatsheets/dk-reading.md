## Project Reading
- For a `Dockerfile`, read top-to-bottom per stage: base `FROM`, `WORKDIR`, dependency install order, `COPY --from` targets, `USER`, `EXPOSE`, and `CMD`/`ENTRYPOINT`.
- Check `.dockerignore` alongside `COPY . .` to verify what stays out of the build context.
- For `compose.yaml`, trace each service's `build`/`image`, `environment`, `ports`, `volumes`, and `networks` against top-level `volumes:` and `networks:`.
- For release scripts (`commands.sh`), verify image tags, `--target`, `--build-arg`, port mappings, and container names match.

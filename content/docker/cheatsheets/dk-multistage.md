## Multi-Stage Builds and Caching
- Order `Dockerfile` instructions from least-frequently changed to most-frequently changed: copy `package*.json` and `RUN npm ci` before `COPY . .`.
- Name build stages with `FROM <image> AS builder`, then copy only build artifacts into a slim runtime stage via `COPY --from=builder /app/dist ./dist`.
- `LABEL key="value"` attaches OCI/image metadata (maintainer, version, description).
- `VOLUME ["/data"]` declares a mount point for persistent data outside the container's writable layer.

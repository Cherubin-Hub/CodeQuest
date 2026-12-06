---
title: Metadata With LABEL and VOLUME
kind: theory_practice
xp: 10
---
=== theory
Two additional `Dockerfile` instructions make images easier to catalog and operate:
- `LABEL key="value"` embeds searchable metadata (service name, version, owner) directly in the image manifest.
- `VOLUME ["/data"]` declares a mount point so Docker creates an anonymous or named volume instead of writing persistent state into the container's ephemeral layer.
=== task
Complete `Dockerfile` with metadata and volume declarations:
1. Start from `node:20-alpine`.
2. Add `LABEL org.opencontainers.image.title="catalog-api" version="1.2.0"`.
3. Set `WORKDIR /app` and `COPY server.js .`.
4. Declare `VOLUME ["/data"]`.
5. Set `CMD ["node", "server.js"]`.
=== hint
Use key=value pairs for `LABEL` and JSON array syntax for `VOLUME ["/data"]`.
=== setup
==> server.js <==
console.log("catalog");
=== starter
FROM node:20-alpine
WORKDIR /app
COPY server.js .
# Add LABEL metadata and VOLUME ["/data"]
CMD ["node", "server.js"]
=== solution
FROM node:20-alpine
LABEL org.opencontainers.image.title="catalog-api" version="1.2.0"
WORKDIR /app
COPY server.js .
VOLUME ["/data"]
CMD ["node", "server.js"]
=== tests
expr | Sets OCI title and version labels | $image()?.labels["org.opencontainers.image.title"] === "catalog-api" && $image()?.labels?.version === "1.2.0"
expr | Declares VOLUME /data | $image()?.volumes.includes("/data")
expr | Copies server.js and sets CMD | $image()?.copiedFiles.includes("server.js") && $image()?.cmd?.value.join(" ") === "node server.js"

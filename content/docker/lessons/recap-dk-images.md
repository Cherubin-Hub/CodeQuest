---
title: Recap: Slim Multi-Stage Go Image
kind: mastery
xp: 20
gems: 4
---
=== theory
Go binaries compile into a single static executable, making Go a classic fit for multi-stage builds: compile with the full SDK in `builder`, then ship only the compiled binary in a tiny `alpine` runtime stage with a non-root user, `LABEL`, `VOLUME`, and `EXPOSE`.
=== task
Build a two-stage Go `Dockerfile`:
1. `builder` stage (`FROM golang:1.22-alpine AS builder`):
   - `WORKDIR /src`
   - `COPY go.mod .` and `COPY main.go .`
   - `RUN go build -o server .`
2. Runtime stage (`FROM alpine:3.20`):
   - `LABEL service="edge-gateway"`
   - `WORKDIR /app`
   - `COPY --from=builder /src/server .`
   - `RUN adduser -D -H appuser` and `USER appuser`
   - `EXPOSE 8080`
   - `VOLUME ["/var/cache"]`
   - `CMD ["./server"]`
=== hint
Notice `RUN go build -o server .` inside `WORKDIR /src` produces `/src/server`, so the second stage uses `COPY --from=builder /src/server .`.
=== setup
==> go.mod <==
module edge-gateway
==> main.go <==
package main
func main() {}
=== starter
FROM golang:1.22-alpine AS builder
WORKDIR /src
# Copy go.mod and main.go, then run go build -o server .

# Add alpine:3.20 runtime stage copying /src/server, non-root appuser, LABEL, EXPOSE, VOLUME, CMD
=== solution
FROM golang:1.22-alpine AS builder
WORKDIR /src
COPY go.mod .
COPY main.go .
RUN go build -o server .

FROM alpine:3.20
LABEL service="edge-gateway"
WORKDIR /app
COPY --from=builder /src/server .
RUN adduser -D -H appuser
USER appuser
EXPOSE 8080
VOLUME ["/var/cache"]
CMD ["./server"]
=== tests
expr | Uses 2 stages starting from golang:1.22-alpine AS builder to alpine:3.20 | $image()?.stagesCount === 2 && $dockerfile()?.stages[0]?.baseImage === "golang:1.22-alpine" && $image()?.baseImage === "alpine:3.20"
expr | Copies compiled /src/server binary from builder | $image()?.copiedFiles.includes("/src/server") && $image()?.fs["/src/server"] !== undefined
expr | Configures LABEL, non-root USER, EXPOSE 8080, VOLUME, and CMD | $image()?.labels?.service === "edge-gateway" && $image()?.user === "appuser" && $image()?.expose.includes("8080") && $image()?.volumes.includes("/var/cache") && $image()?.cmd?.value.join(" ") === "./server"

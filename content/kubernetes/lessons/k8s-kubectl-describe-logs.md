---
title: Inspecting Resources With describe and logs
kind: theory_practice
xp: 10
---
=== theory
When debugging a cluster issue, two commands give immediate visibility:
- `kubectl describe <kind> <name>` prints metadata, status, and Service `Endpoints`.
- `kubectl logs <pod> --tail=<N>` streams the latest `N` log lines from a Pod (or `kubectl logs deploy/<name>`).
=== task
Deployment `api` and Service `api-svc` are running in `default`.
In `commands.sh`:
1. Run `kubectl describe svc api-svc` to inspect its endpoints.
2. Run `kubectl logs api-pod-1 --tail=2` to inspect only the last 2 log lines of `api-pod-1`.
=== hint
Use `--tail=2` on `kubectl logs api-pod-1`.
=== setup
==> .cq-init.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: node:20-alpine
---
apiVersion: v1
kind: Service
metadata:
  name: api-svc
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
==> .cq-podlogs.json <==
{
  "default/api-pod-1": [
    "2026-12-06T10:00:00Z INFO booting server",
    "2026-12-06T10:00:01Z INFO connected to postgres",
    "2026-12-06T10:00:02Z INFO listening on :3000",
    "2026-12-06T10:00:03Z INFO ready for traffic"
  ]
}
=== starter
==> commands.sh <==
# Describe svc api-svc and print the last 2 log lines of api-pod-1
=== solution
==> commands.sh <==
kubectl describe svc api-svc
kubectl logs api-pod-1 --tail=2
=== tests
exitcode | Exits cleanly with 0 | 0
includes | Shows api-svc endpoints | Endpoints: api-pod-1
includes | Prints last 2 log lines | listening on :3000
expr | Tails only last 2 lines (omits boot line) | $out().includes("ready for traffic") && !$out().includes("booting server")

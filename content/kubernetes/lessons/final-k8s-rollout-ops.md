---
title: Challenge: Emergency Rollback and Scale
kind: mastery
xp: 25
gems: 5
---
=== theory
During a production incident, engineers use `kubectl` to inspect failing logs, roll back a broken release, scale healthy capacity, and verify Service endpoints.
=== task
Deployment `checkout` was updated from `ghcr.io/codequest/checkout:v1.0` (revision 1) to `ghcr.io/codequest/checkout:v1.1-bad` (revision 2) and is logging errors.
Complete `commands.sh` to recover:
1. Print the latest log line with `kubectl logs deployment/checkout --tail=1`.
2. Roll back `deployment/checkout` to revision 1 with `kubectl rollout undo deployment/checkout`.
3. Scale `deployment/checkout` to `4` replicas.
4. Expose `deployment/checkout` as a `ClusterIP` Service (`--port=80 --target-port=8080 --type=ClusterIP`).
5. Inspect endpoints with `kubectl describe svc checkout`.
=== hint
Run the five `kubectl` commands in order: `logs`, `rollout undo`, `scale`, `expose`, and `describe svc checkout`.
=== setup
==> .cq-podlogs.json <==
{
  "default/checkout-pod-1": [
    "2026-12-06T11:58:00Z INFO starting v1.1-bad",
    "2026-12-06T11:59:00Z ERROR panic: null pointer in payment handler"
  ]
}
==> .cq-setup.sh <==
kubectl create deployment checkout --image=ghcr.io/codequest/checkout:v1.0 --replicas=2
kubectl set image deployment/checkout checkout=ghcr.io/codequest/checkout:v1.1-bad
=== starter
==> commands.sh <==
# 1. Check last log line of deployment/checkout
# 2. Roll back deployment/checkout
# 3. Scale deployment/checkout to 4 replicas
# 4. Expose deployment/checkout on port 80 -> target-port 8080 (ClusterIP)
# 5. Describe svc checkout
=== solution
==> commands.sh <==
kubectl logs deployment/checkout --tail=1
kubectl rollout undo deployment/checkout
kubectl scale deployment/checkout --replicas=4
kubectl expose deployment/checkout --port=80 --target-port=8080 --type=ClusterIP
kubectl describe svc checkout
=== tests
exitcode | Exits cleanly with 0 | 0
includes | Logs panic error line | panic: null pointer in payment handler
includes | Confirms rollback | rolled back
expr | Reverts checkout to v1.0 and scales to 4 endpoints | (() => { const d = $k8s.get("Deployment", "checkout"); return !!d && d.spec.template?.spec?.containers?.[0]?.image === "ghcr.io/codequest/checkout:v1.0" && d.status.readyReplicas === 4 && $k8s.endpoints("checkout").length === 4; })()
includes | Describes Service checkout endpoints | Endpoints: checkout-pod-1

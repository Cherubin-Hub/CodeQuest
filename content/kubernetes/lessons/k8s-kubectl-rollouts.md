---
title: Managing Rollouts and Rollbacks
kind: theory_practice
xp: 10
---
=== theory
Deployments track revision history so you can ship updates and roll back safely:
- `kubectl set image deployment/<name> <container>=<image>` updates the image and creates a new revision.
- `kubectl rollout status deployment/<name>` checks rollout completion.
- `kubectl rollout undo deployment/<name>` reverts to the previous revision.
- `kubectl rollout history deployment/<name>` lists all recorded revisions.
=== task
Deployment `portal` (container `portal`) starts on `nginx:1.25`.
In `commands.sh`:
1. Update `deployment/portal` container `portal` to `nginx:1.26-broken`.
2. Undo the rollout with `kubectl rollout undo deployment/portal`.
3. Run `kubectl rollout status deployment/portal` and `kubectl rollout history deployment/portal`.
=== hint
Start with `kubectl set image deployment/portal portal=nginx:1.26-broken`, then `kubectl rollout undo deployment/portal`.
=== setup
==> .cq-init.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: portal
spec:
  replicas: 2
  selector:
    matchLabels:
      app: portal
  template:
    metadata:
      labels:
        app: portal
    spec:
      containers:
        - name: portal
          image: nginx:1.25
=== starter
==> commands.sh <==
# Update portal image to nginx:1.26-broken, roll back, then check status and history
=== solution
==> commands.sh <==
kubectl set image deployment/portal portal=nginx:1.26-broken
kubectl rollout undo deployment/portal
kubectl rollout status deployment/portal
kubectl rollout history deployment/portal
=== tests
exitcode | Exits cleanly with 0 | 0
expr | Reverts image back to nginx:1.25 across 3 revisions | $k8s.get("Deployment", "portal")?.spec?.template?.spec?.containers?.[0]?.image === "nginx:1.25" && $k8s.revisions("portal").length === 3
includes | Reports rollback and rollout status | rolled back
includes | Prints rollout status | successfully rolled out

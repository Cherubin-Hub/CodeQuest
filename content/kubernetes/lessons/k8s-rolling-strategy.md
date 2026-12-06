---
title: Rolling Update Strategy
kind: theory_practice
xp: 10
---
=== theory
Deployments perform zero-downtime releases with a **RollingUpdate** strategy:
- `maxSurge`: how many extra Pods can be created above `replicas` during an update (`1` or `"25%"`).
- `maxUnavailable`: how many Pods can be unavailable during the update (`0` keeps full capacity).
- `revisionHistoryLimit`: how many past ReplicaSets to retain for `kubectl rollout undo`.

```yaml
spec:
  replicas: 4
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
```
=== task
Update `deployment.yaml` for `checkout-deploy` (`replicas: 4`) to add:
1. `revisionHistoryLimit: 5`
2. `strategy.type: RollingUpdate` with `maxSurge: 1` and `maxUnavailable: 0`.
=== hint
Put `revisionHistoryLimit` and `strategy` directly under `spec:` alongside `replicas` and `selector`.
=== starter
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-deploy
spec:
  replicas: 4
  # Add revisionHistoryLimit: 5 and strategy (RollingUpdate, maxSurge: 1, maxUnavailable: 0)
  selector:
    matchLabels:
      app: checkout
  template:
    metadata:
      labels:
        app: checkout
    spec:
      containers:
        - name: checkout
          image: node:20-alpine
          ports:
            - containerPort: 4000
=== solution
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-deploy
spec:
  replicas: 4
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: checkout
  template:
    metadata:
      labels:
        app: checkout
    spec:
      containers:
        - name: checkout
          image: node:20-alpine
          ports:
            - containerPort: 4000
=== tests
expr | Sets RollingUpdate with maxSurge 1 and maxUnavailable 0 | (() => { const s = $k8s.get("Deployment", "checkout-deploy")?.spec?.strategy; return !!s && s.type === "RollingUpdate" && s.rollingUpdate?.maxSurge === 1 && s.rollingUpdate?.maxUnavailable === 0; })()
expr | Sets revisionHistoryLimit 5 and 4 ready Pods | (() => { const d = $k8s.get("Deployment", "checkout-deploy"); return !!d && d.spec.revisionHistoryLimit === 5 && d.status.readyReplicas === 4; })()

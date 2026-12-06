---
title: Challenge: Production Ledger Deployment
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine everything from **Deployments and Replicas**—an isolated `Namespace`, multi-label selectors, zero-downtime `RollingUpdate`, and resource bounds—into a production-ready Deployment manifest.
=== task
In `deployment.yaml`, create a multi-document manifest (`---`) containing:
1. `Namespace` named `payments`.
2. `Deployment` named `ledger-api` in `namespace: payments`:
   - `replicas: 3`
   - `RollingUpdate` strategy with `maxSurge: 1` and `maxUnavailable: 0`
   - `selector.matchLabels` and `template.metadata.labels` both matching `app: ledger` and `env: prod`
   - Container `ledger` running `python:3.12-slim` on `containerPort: 8000`
   - `resources.requests.cpu: "100m"` and `resources.limits.memory: "256Mi"`.
=== hint
Put `namespace: payments` in `Deployment.metadata.namespace`, and keep both `app: ledger` and `env: prod` in `matchLabels` and `template.metadata.labels`.
=== starter
apiVersion: v1
kind: Namespace
metadata:
  name: payments
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ledger-api
  # Add namespace: payments and complete spec
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ledger
  template:
    metadata:
      labels:
        app: ledger
    spec:
      containers:
        - name: ledger
          image: python:3.12-slim
=== solution
apiVersion: v1
kind: Namespace
metadata:
  name: payments
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ledger-api
  namespace: payments
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: ledger
      env: prod
  template:
    metadata:
      labels:
        app: ledger
        env: prod
    spec:
      containers:
        - name: ledger
          image: python:3.12-slim
          ports:
            - containerPort: 8000
          resources:
            requests:
              cpu: "100m"
            limits:
              memory: "256Mi"
=== tests
expr | Creates payments namespace and 3 ready ledger Pods | $k8s.namespaces().includes("payments") && $k8s.pods("payments", { app: "ledger", env: "prod" }).length === 3
expr | Configures RollingUpdate (maxSurge 1, maxUnavailable 0) | (() => { const s = $k8s.get("Deployment", "ledger-api", "payments")?.spec?.strategy; return !!s && s.type === "RollingUpdate" && s.rollingUpdate?.maxSurge === 1 && s.rollingUpdate?.maxUnavailable === 0; })()
expr | Sets containerPort 8000, cpu request 100m, memory limit 256Mi | (() => { const c = $k8s.get("Deployment", "ledger-api", "payments")?.spec?.template?.spec?.containers?.[0]; return !!c && c.ports?.[0]?.containerPort === 8000 && c.resources?.requests?.cpu === "100m" && c.resources?.limits?.memory === "256Mi"; })()

---
title: Fixing Selector and Label Mismatches
kind: theory_practice
xp: 10
---
=== theory
Kubernetes validates that every key-value pair in `spec.selector.matchLabels` is present in `spec.template.metadata.labels`. If they disagree, the API server immediately rejects the `Deployment`:
```
Deployment.apps "api-deploy" is invalid: spec.template.metadata.labels: selector does not match template labels
```
=== task
The starter `deployment.yaml` fails validation and has the wrong replica count. Fix it so `api-deploy` creates `2` running Pods with labels `app: billing` and `tier: backend`, running container `api` (`ghcr.io/codequest/billing:1.0`) on `containerPort: 3000`.
=== hint
Make `selector.matchLabels` match `template.metadata.labels` (`app: billing`, `tier: backend`) and set `replicas: 2`.
=== starter
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-deploy
spec:
  replicas: 1
  selector:
    matchLabels:
      app: bill
      tier: backend
  template:
    metadata:
      labels:
        app: billing
        tier: backend
    spec:
      containers:
        - name: api
          image: ghcr.io/codequest/billing:1.0
          ports:
            - containerPort: 3000
=== solution
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-deploy
spec:
  replicas: 2
  selector:
    matchLabels:
      app: billing
      tier: backend
  template:
    metadata:
      labels:
        app: billing
        tier: backend
    spec:
      containers:
        - name: api
          image: ghcr.io/codequest/billing:1.0
          ports:
            - containerPort: 3000
=== tests
expr | Deployment api-deploy applies cleanly with 2 ready Pods | (() => { const d = $k8s.get("Deployment", "api-deploy"); return !!d && d.spec.replicas === 2 && d.status.readyReplicas === 2; })()
expr | Both selector and Pods have app=billing and tier=backend | (() => { const pods = $k8s.pods("default", { app: "billing", tier: "backend" }); return pods.length === 2 && pods[0].spec.containers[0].ports[0].containerPort === 3000; })()

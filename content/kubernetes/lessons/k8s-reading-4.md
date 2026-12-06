---
title: Tracing a Deployment Script
kind: theory_practice
xp: 10
---
=== theory
CI/CD pipelines often pair manifest directories (`manifests/app.yaml`) with a `kubectl` deploy script that applies the base manifest, bumps the container image tag, scales capacity, and verifies rollout status.
=== task
Read `manifests/app.yaml` to find the Deployment name and container name, then complete `commands.sh` to:
1. Apply `manifests/app.yaml`.
2. Update the container image to `ghcr.io/codequest/orders:2.1`.
3. Scale the Deployment to `3` replicas.
4. Check `kubectl rollout status` for the Deployment.
=== hint
In `manifests/app.yaml`, the Deployment is `orders` and the container is `orders`—so run `kubectl set image deployment/orders orders=ghcr.io/codequest/orders:2.1`.
=== starter
==> commands.sh <==
# Read manifests/app.yaml, then apply it, update image to :2.1, scale to 3, and check rollout status

==> manifests/app.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  replicas: 1
  selector:
    matchLabels:
      app: orders
  template:
    metadata:
      labels:
        app: orders
    spec:
      containers:
        - name: orders
          image: ghcr.io/codequest/orders:2.0
          ports:
            - containerPort: 8080
=== solution
==> commands.sh <==
kubectl apply -f manifests/app.yaml
kubectl set image deployment/orders orders=ghcr.io/codequest/orders:2.1
kubectl scale deployment/orders --replicas=3
kubectl rollout status deployment/orders

==> manifests/app.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders
spec:
  replicas: 1
  selector:
    matchLabels:
      app: orders
  template:
    metadata:
      labels:
        app: orders
    spec:
      containers:
        - name: orders
          image: ghcr.io/codequest/orders:2.0
          ports:
            - containerPort: 8080
=== tests
exitcode | Exits cleanly with 0 | 0
expr | Updates orders image to 2.1 and scales to 3 Pods | (() => { const d = $k8s.get("Deployment", "orders"); return !!d && d.spec.template?.spec?.containers?.[0]?.image === "ghcr.io/codequest/orders:2.1" && d.status.readyReplicas === 3 && $k8s.revisions("orders").length === 2; })()
includes | Verifies rollout status | successfully rolled out

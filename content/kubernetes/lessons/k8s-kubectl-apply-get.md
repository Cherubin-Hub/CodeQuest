---
title: Applying and Querying With kubectl
kind: theory_practice
xp: 10
---
=== theory
The `kubectl` CLI talks to the Kubernetes API server:
- `kubectl apply -f <file> [-n <ns>]` applies a YAML manifest (creating or updating resources).
- `kubectl get pods -n <ns> -l <key>=<val>` lists Pods filtered by namespace and label selector.
=== task
The workspace contains `app.yaml` defining Deployment `shop` (`replicas: 2`, label `app: shop`).
Complete `commands.sh` to:
1. Apply `app.yaml` into namespace `dev`.
2. List Pods in namespace `dev` matching label `app=shop`.
=== hint
Run `kubectl apply -f app.yaml -n dev` followed by `kubectl get pods -n dev -l app=shop`.
=== starter
==> commands.sh <==
# Apply app.yaml to namespace dev, then list pods with label app=shop

==> app.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 2
  selector:
    matchLabels:
      app: shop
  template:
    metadata:
      labels:
        app: shop
    spec:
      containers:
        - name: shop
          image: nginx:1.25
=== solution
==> commands.sh <==
kubectl apply -f app.yaml -n dev
kubectl get pods -n dev -l app=shop

==> app.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 2
  selector:
    matchLabels:
      app: shop
  template:
    metadata:
      labels:
        app: shop
    spec:
      containers:
        - name: shop
          image: nginx:1.25
=== tests
exitcode | Exits cleanly with 0 | 0
expr | Applies Deployment shop with 2 Pods in dev | (() => { const d = $k8s.get("Deployment", "shop", "dev"); return !!d && $k8s.pods("dev", { app: "shop" }).length === 2; })()
includes | Prints shop Pods from kubectl get | shop-pod-1
includes | Lists second replica | shop-pod-2

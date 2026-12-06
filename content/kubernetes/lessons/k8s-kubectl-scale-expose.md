---
title: Scaling and Exposing Deployments
kind: theory_practice
xp: 10
---
=== theory
You can resize and publish a Deployment imperatively from the CLI:
- `kubectl scale deployment/<name> --replicas=<N>` changes replica count immediately.
- `kubectl expose deployment/<name> --port=<svcPort> --target-port=<podPort> --type=<Type>` creates a matching `Service` using the Deployment's selector.
=== task
Deployment `web` is running with `1` replica on `containerPort: 8080`.
In `commands.sh`:
1. Scale `deployment/web` to `3` replicas.
2. Expose `deployment/web` on `--port=80` and `--target-port=8080` with `--type=NodePort`.
3. Run `kubectl get svc web`.
=== hint
Use `kubectl scale deployment/web --replicas=3`, then `kubectl expose deployment/web --port=80 --target-port=8080 --type=NodePort`, then `kubectl get svc web`.
=== setup
==> .cq-init.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:1.25
          ports:
            - containerPort: 8080
=== starter
==> commands.sh <==
# Scale deployment/web to 3 replicas, expose as NodePort (80 -> 8080), and get svc web
=== solution
==> commands.sh <==
kubectl scale deployment/web --replicas=3
kubectl expose deployment/web --port=80 --target-port=8080 --type=NodePort
kubectl get svc web
=== tests
exitcode | Exits cleanly with 0 | 0
expr | Scales deployment web to 3 Pods | $k8s.pods("default", { app: "web" }).length === 3
expr | Exposes NodePort Service web with 3 endpoints | (() => { const s = $k8s.get("Service", "web"); return !!s && s.spec.type === "NodePort" && s.spec.ports?.[0]?.port === 80 && s.spec.ports?.[0]?.targetPort === 8080 && $k8s.endpoints("web").length === 3; })()
includes | Prints web Service summary | NodePort

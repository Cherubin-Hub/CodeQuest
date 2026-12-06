---
title: ClusterIP Services and Selectors
kind: theory_practice
xp: 10
---
=== theory
Pods receive temporary IP addresses whenever they are replaced. A **Service** (`apiVersion: v1`, `kind: Service`) gives a group of Pods a stable virtual IP (`ClusterIP` by default) and DNS name.

Unlike Deployments, a Service's `spec.selector` is a flat map of labels:
```yaml
apiVersion: v1
kind: Service
metadata:
  name: web-svc
spec:
  type: ClusterIP
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
```
=== task
A `web-deploy` Deployment (2 Pods with label `app: web` listening on port `8080`) is already running in the cluster.
Complete `service.yaml` to create a `ClusterIP` Service named `web-svc` that selects `app: web` and routes `port: 80` to `targetPort: 8080`.
=== hint
Set `spec.selector.app: web` and under `spec.ports` add `- port: 80` and `targetPort: 8080`.
=== setup
==> .cq-app.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-deploy
spec:
  replicas: 2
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
==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: web-svc
spec:
  type: ClusterIP
  # Add selector (app: web) and ports (port: 80, targetPort: 8080)
=== solution
==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: web-svc
spec:
  type: ClusterIP
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
=== tests
includes | Creates service/web-svc | service/web-svc created
expr | Service web-svc maps port 80 to targetPort 8080 | (() => { const s = $k8s.get("Service", "web-svc"); return !!s && (s.spec.type || "ClusterIP") === "ClusterIP" && s.spec.ports?.[0]?.port === 80 && s.spec.ports?.[0]?.targetPort === 8080; })()
expr | Routes to both web-deploy Pod endpoints | $k8s.endpoints("web-svc").length === 2

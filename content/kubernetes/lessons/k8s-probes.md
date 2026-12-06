---
title: Liveness and Readiness Probes
kind: theory_practice
xp: 10
---
=== theory
Kubernetes uses health probes on containers to keep traffic reliable:
- **`readinessProbe`**: marks a Pod ready to receive `Service` traffic once the app passes.
- **`livenessProbe`**: restarts the container if the app deadlocks or stops responding.

```yaml
readinessProbe:
  httpGet:
    path: /ready
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 5
```
=== task
Update `deployment.yaml` for container `web` in `web-deploy` to configure:
1. `readinessProbe`: `httpGet` path `/ready`, port `8080`, `initialDelaySeconds: 5`, `periodSeconds: 5`.
2. `livenessProbe`: `httpGet` path `/healthz`, port `8080`, `initialDelaySeconds: 15`, `periodSeconds: 10`.
=== hint
Both `readinessProbe` and `livenessProbe` sit directly under the container object alongside `name`, `image`, and `ports`.
=== starter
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
          image: ghcr.io/codequest/web:1.0
          ports:
            - containerPort: 8080
          # Add readinessProbe (/ready) and livenessProbe (/healthz)
=== solution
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
          image: ghcr.io/codequest/web:1.0
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
            initialDelaySeconds: 5
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
            initialDelaySeconds: 15
            periodSeconds: 10
=== tests
expr | Configures readinessProbe on /ready:8080 | (() => { const rp = $k8s.get("Deployment", "web-deploy")?.spec?.template?.spec?.containers?.[0]?.readinessProbe; return !!rp && rp.httpGet?.path === "/ready" && rp.httpGet?.port === 8080 && rp.initialDelaySeconds === 5 && rp.periodSeconds === 5; })()
expr | Configures livenessProbe on /healthz:8080 | (() => { const lp = $k8s.get("Deployment", "web-deploy")?.spec?.template?.spec?.containers?.[0]?.livenessProbe; return !!lp && lp.httpGet?.path === "/healthz" && lp.httpGet?.port === 8080 && lp.initialDelaySeconds === 15 && lp.periodSeconds === 10; })()

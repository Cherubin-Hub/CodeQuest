---
title: Injecting ConfigMaps as Environment Variables
kind: theory_practice
xp: 10
---
=== theory
A **ConfigMap** (`apiVersion: v1`) stores non-sensitive configuration separately from container images. You can inject every key from a ConfigMap into a container's environment using `envFrom`:
```yaml
containers:
  - name: app
    image: node:20-alpine
    envFrom:
      - configMapRef:
          name: app-config
```
If a Pod references a missing ConfigMap, Kubernetes blocks container startup with **`CreateContainerConfigError`**.
=== task
Complete `config.yaml` and `deployment.yaml`:
1. In `config.yaml`, define `ConfigMap` `app-config` with `data` keys `APP_ENV: "production"` and `LOG_LEVEL: "info"`.
2. In `deployment.yaml`, attach `app-config` to container `app` in `Deployment` `app-deploy` using `envFrom[].configMapRef.name`.
=== hint
Remember to quote `"production"` and `"info"` (or write them cleanly under `data:`), and verify `configMapRef.name: app-config` matches `ConfigMap.metadata.name`.
=== starter
==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  # Add APP_ENV: "production" and LOG_LEVEL: "info"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-deploy
spec:
  replicas: 1
  selector:
    matchLabels:
      app: app
  template:
    metadata:
      labels:
        app: app
    spec:
      containers:
        - name: app
          image: node:20-alpine
          # Inject app-config using envFrom
=== solution
==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_ENV: "production"
  LOG_LEVEL: "info"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-deploy
spec:
  replicas: 1
  selector:
    matchLabels:
      app: app
  template:
    metadata:
      labels:
        app: app
    spec:
      containers:
        - name: app
          image: node:20-alpine
          envFrom:
            - configMapRef:
                name: app-config
=== tests
expr | ConfigMap app-config defines APP_ENV and LOG_LEVEL | (() => { const cm = $k8s.get("ConfigMap", "app-config"); return !!cm && cm.data?.APP_ENV === "production" && cm.data?.LOG_LEVEL === "info"; })()
expr | Deployment app-deploy injects app-config via envFrom and Pod is Running | (() => { const d = $k8s.get("Deployment", "app-deploy"); const c = d?.spec?.template?.spec?.containers?.[0]; return !!d && d.status.readyReplicas === 1 && c?.envFrom?.[0]?.configMapRef?.name === "app-config"; })()

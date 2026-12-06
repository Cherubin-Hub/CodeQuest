---
title: Challenge: Configured API Stack
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `ConfigMap` (`envFrom` + mounted file with `subPath`) and `Secret` (`secretKeyRef`) into a clean multi-file API deployment.
=== task
Complete `config.yaml` and `deployment.yaml`:
1. `config.yaml` (multi-doc with `---`):
   - `ConfigMap` `api-settings` with `PORT: "8080"`, `FEATURE_FLAG: "on"`, and `rules.json: '{"rateLimit": 100}'`
   - `Secret` `api-keys` (`type: Opaque`) with `stringData` key `API_TOKEN: "tok-999"`.
2. `deployment.yaml`:
   - `Deployment` `api-server` (`replicas: 2`, label `app: api`) running container `api` (`node:20-alpine`)
   - Inject `api-settings` via `envFrom`
   - Map `API_TOKEN` from Secret `api-keys` (`secretKeyRef`)
   - Mount `api-settings` via volume `rules-vol` at `mountPath: /etc/api/rules.json` with `subPath: rules.json` and `readOnly: true`.
=== hint
Use `subPath: rules.json` on the `volumeMounts` entry so only `rules.json` is mounted at `/etc/api/rules.json`.
=== starter
==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: api-settings
data:
  PORT: "8080"
  # Add FEATURE_FLAG and rules.json
---
apiVersion: v1
kind: Secret
metadata:
  name: api-keys
type: Opaque
stringData:
  # Add API_TOKEN

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: node:20-alpine
          # Add envFrom, env (API_TOKEN), volumeMounts, and volumes
=== solution
==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: api-settings
data:
  PORT: "8080"
  FEATURE_FLAG: "on"
  rules.json: '{"rateLimit": 100}'
---
apiVersion: v1
kind: Secret
metadata:
  name: api-keys
type: Opaque
stringData:
  API_TOKEN: "tok-999"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: node:20-alpine
          envFrom:
            - configMapRef:
                name: api-settings
          env:
            - name: API_TOKEN
              valueFrom:
                secretKeyRef:
                  name: api-keys
                  key: API_TOKEN
          volumeMounts:
            - name: rules-vol
              mountPath: /etc/api/rules.json
              subPath: rules.json
              readOnly: true
      volumes:
        - name: rules-vol
          configMap:
            name: api-settings
=== tests
expr | ConfigMap api-settings and Secret api-keys exist with required keys | (() => { const cm = $k8s.get("ConfigMap", "api-settings"); const sec = $k8s.get("Secret", "api-keys"); return !!cm && cm.data?.PORT === "8080" && cm.data?.FEATURE_FLAG === "on" && !!cm.data?.["rules.json"] && !!sec && sec.stringData?.API_TOKEN === "tok-999"; })()
expr | Deployment api-server has 2 ready Pods with envFrom and secretKeyRef | (() => { const d = $k8s.get("Deployment", "api-server"); const c = d?.spec?.template?.spec?.containers?.[0]; return !!d && d.status.readyReplicas === 2 && c?.envFrom?.[0]?.configMapRef?.name === "api-settings" && c?.env?.[0]?.name === "API_TOKEN" && c?.env?.[0]?.valueFrom?.secretKeyRef?.name === "api-keys"; })()
expr | Mounts rules.json with subPath and readOnly true | (() => { const ps = $k8s.get("Deployment", "api-server")?.spec?.template?.spec; const vm = ps?.containers?.[0]?.volumeMounts?.[0]; const vol = ps?.volumes?.[0]; return !!vm && vm.mountPath === "/etc/api/rules.json" && vm.subPath === "rules.json" && vm.readOnly === true && vol?.configMap?.name === "api-settings"; })()

---
title: Secrets and secretKeyRef
kind: theory_practice
xp: 10
---
=== theory
Use a **Secret** (`apiVersion: v1`, `type: Opaque`) for passwords, API keys, and tokens. In YAML manifests, `stringData:` accepts plain strings (while `data:` holds base64).

To inject a single Secret key under a chosen environment variable name, use `valueFrom.secretKeyRef`:
```yaml
env:
  - name: DATABASE_PASSWORD
    valueFrom:
      secretKeyRef:
        name: db-secret
        key: DB_PASS
```
=== task
Complete `secret.yaml` and `deployment.yaml`:
1. In `secret.yaml`, create `Secret` `db-secret` (`type: Opaque`) with `stringData` containing `DB_USER: "appuser"` and `DB_PASS: "s3cr3t"`.
2. In `deployment.yaml`, update `worker-deploy` so container `worker` defines environment variable `DATABASE_PASSWORD` sourced from `db-secret` key `DB_PASS` via `valueFrom.secretKeyRef`.
=== hint
Check the exact nesting: `env` → `- name: DATABASE_PASSWORD` → `valueFrom:` → `secretKeyRef:` → `name: db-secret` and `key: DB_PASS`.
=== starter
==> secret.yaml <==
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
type: Opaque
stringData:
  # Add DB_USER: "appuser" and DB_PASS: "s3cr3t"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker-deploy
spec:
  replicas: 1
  selector:
    matchLabels:
      app: worker
  template:
    metadata:
      labels:
        app: worker
    spec:
      containers:
        - name: worker
          image: python:3.12-slim
          # Map DATABASE_PASSWORD from db-secret key DB_PASS
=== solution
==> secret.yaml <==
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
type: Opaque
stringData:
  DB_USER: "appuser"
  DB_PASS: "s3cr3t"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker-deploy
spec:
  replicas: 1
  selector:
    matchLabels:
      app: worker
  template:
    metadata:
      labels:
        app: worker
    spec:
      containers:
        - name: worker
          image: python:3.12-slim
          env:
            - name: DATABASE_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secret
                  key: DB_PASS
=== tests
expr | Secret db-secret stores DB_USER and DB_PASS | (() => { const s = $k8s.get("Secret", "db-secret"); return !!s && s.type === "Opaque" && s.stringData?.DB_USER === "appuser" && s.stringData?.DB_PASS === "s3cr3t"; })()
expr | Deployment worker-deploy maps DATABASE_PASSWORD via secretKeyRef and runs cleanly | (() => { const d = $k8s.get("Deployment", "worker-deploy"); const e = d?.spec?.template?.spec?.containers?.[0]?.env?.[0]; return !!d && d.status.readyReplicas === 1 && e?.name === "DATABASE_PASSWORD" && e?.valueFrom?.secretKeyRef?.name === "db-secret" && e?.valueFrom?.secretKeyRef?.key === "DB_PASS"; })()

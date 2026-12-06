---
title: Tracing ConfigMap and Secret Wiring
kind: theory_practice
xp: 10
---
=== theory
When a Pod fails with `CreateContainerConfigError`, inspect `config.yaml` and `secret.yaml` and compare every `configMapRef`, `secretRef`, and `key` in `deployment.yaml` against the actual resource names and keys.
=== task
Read `config.yaml`, `secret.yaml`, and `deployment.yaml`. Fix the broken reference names in `deployment.yaml` so `auth-deploy` stops reporting `CreateContainerConfigError` and runs `2` ready Pods. Keep `config.yaml` and `secret.yaml` unchanged.
=== hint
`config.yaml` defines `auth-config`, and `secret.yaml` defines `auth-secrets` with key `JWT_KEY`.
=== starter
==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: auth-config
data:
  TOKEN_TTL: "3600"

==> secret.yaml <==
apiVersion: v1
kind: Secret
metadata:
  name: auth-secrets
type: Opaque
stringData:
  JWT_KEY: "super-secret-jwt"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-deploy
spec:
  replicas: 2
  selector:
    matchLabels:
      app: auth
  template:
    metadata:
      labels:
        app: auth
    spec:
      containers:
        - name: auth
          image: node:20-alpine
          envFrom:
            - configMapRef:
                name: auth-cfg
          env:
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: auth-secret
                  key: JWT_TOKEN
=== solution
==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: auth-config
data:
  TOKEN_TTL: "3600"

==> secret.yaml <==
apiVersion: v1
kind: Secret
metadata:
  name: auth-secrets
type: Opaque
stringData:
  JWT_KEY: "super-secret-jwt"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-deploy
spec:
  replicas: 2
  selector:
    matchLabels:
      app: auth
  template:
    metadata:
      labels:
        app: auth
    spec:
      containers:
        - name: auth
          image: node:20-alpine
          envFrom:
            - configMapRef:
                name: auth-config
          env:
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: auth-secrets
                  key: JWT_KEY
=== tests
expr | Auth Pods transition to Running (readyReplicas === 2) | (() => { const d = $k8s.get("Deployment", "auth-deploy"); return !!d && d.status.readyReplicas === 2 && $k8s.pods("default", { app: "auth" }).every(p => p.status.phase === "Running"); })()
expr | References auth-config and auth-secrets key JWT_KEY | (() => { const c = $k8s.get("Deployment", "auth-deploy")?.spec?.template?.spec?.containers?.[0]; return c?.envFrom?.[0]?.configMapRef?.name === "auth-config" && c?.env?.[0]?.valueFrom?.secretKeyRef?.name === "auth-secrets" && c?.env?.[0]?.valueFrom?.secretKeyRef?.key === "JWT_KEY"; })()
expr | Original ConfigMap and Secret names unchanged | !!$k8s.get("ConfigMap", "auth-config") && !!$k8s.get("Secret", "auth-secrets")

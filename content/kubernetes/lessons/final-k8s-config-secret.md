---
title: Challenge: Zero-Leak Config and Secret Stack
kind: mastery
xp: 25
gems: 5
---
=== theory
Keep sensitive credentials isolated in a `Secret`, non-sensitive settings and templates in a `ConfigMap`, and wire both into a `Deployment` without hardcoding secrets in plaintext env vars.
=== task
Complete `config.yaml` and `deployment.yaml`:
1. `config.yaml` (multi-doc with `---`):
   - `ConfigMap` `mailer-cfg` with `SMTP_HOST: "smtp.internal"`, `SMTP_PORT: "587"`, and `template.txt: "Hello!"`.
   - `Secret` `mailer-creds` (`type: Opaque`) with `stringData` key `SMTP_PASS: "vault-token-42"`.
2. `deployment.yaml`:
   - `Deployment` `mailer` (`replicas: 2`, label `app: mailer`) running container `mailer` (`ghcr.io/codequest/mailer:1.0`).
   - Import `mailer-cfg` via `envFrom`.
   - Map `MAIL_PASS` from Secret `mailer-creds` key `SMTP_PASS` via `valueFrom.secretKeyRef`.
   - Mount `mailer-cfg` via volume `tpl-vol` at `mountPath: /etc/mailer` with `readOnly: true`.
=== hint
Put `SMTP_PASS` inside `Secret` `mailer-creds` (not in `mailer-cfg`), then wire `envFrom`, `env`, `volumeMounts`, and `volumes` in `deployment.yaml`.
=== starter
==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: mailer-cfg
data:
  SMTP_HOST: "smtp.internal"
  # Add SMTP_PORT and template.txt
---
apiVersion: v1
kind: Secret
metadata:
  name: mailer-creds
type: Opaque
stringData:
  # Add SMTP_PASS

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mailer
spec:
  replicas: 2
  selector:
    matchLabels:
      app: mailer
  template:
    metadata:
      labels:
        app: mailer
    spec:
      containers:
        - name: mailer
          image: ghcr.io/codequest/mailer:1.0
          # Add envFrom, env (MAIL_PASS), volumeMounts, and volumes
=== solution
==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: mailer-cfg
data:
  SMTP_HOST: "smtp.internal"
  SMTP_PORT: "587"
  template.txt: "Hello!"
---
apiVersion: v1
kind: Secret
metadata:
  name: mailer-creds
type: Opaque
stringData:
  SMTP_PASS: "vault-token-42"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mailer
spec:
  replicas: 2
  selector:
    matchLabels:
      app: mailer
  template:
    metadata:
      labels:
        app: mailer
    spec:
      containers:
        - name: mailer
          image: ghcr.io/codequest/mailer:1.0
          envFrom:
            - configMapRef:
                name: mailer-cfg
          env:
            - name: MAIL_PASS
              valueFrom:
                secretKeyRef:
                  name: mailer-creds
                  key: SMTP_PASS
          volumeMounts:
            - name: tpl-vol
              mountPath: /etc/mailer
              readOnly: true
      volumes:
        - name: tpl-vol
          configMap:
            name: mailer-cfg
=== tests
expr | ConfigMap mailer-cfg and Secret mailer-creds have expected keys | (() => { const cm = $k8s.get("ConfigMap", "mailer-cfg"); const sec = $k8s.get("Secret", "mailer-creds"); return !!cm && cm.data?.SMTP_HOST === "smtp.internal" && cm.data?.SMTP_PORT === "587" && cm.data?.["template.txt"] === "Hello!" && !cm.data?.SMTP_PASS && !!sec && sec.stringData?.SMTP_PASS === "vault-token-42"; })()
expr | Deployment mailer runs 2 Pods with envFrom, secretKeyRef, and readOnly mount | (() => { const d = $k8s.get("Deployment", "mailer"); const ps = d?.spec?.template?.spec; const c = ps?.containers?.[0]; return !!d && d.status.readyReplicas === 2 && c?.envFrom?.[0]?.configMapRef?.name === "mailer-cfg" && c?.env?.[0]?.name === "MAIL_PASS" && c?.env?.[0]?.valueFrom?.secretKeyRef?.name === "mailer-creds" && c?.env?.[0]?.valueFrom?.secretKeyRef?.key === "SMTP_PASS" && c?.volumeMounts?.[0]?.mountPath === "/etc/mailer" && c?.volumeMounts?.[0]?.readOnly === true && ps?.volumes?.[0]?.configMap?.name === "mailer-cfg"; })()

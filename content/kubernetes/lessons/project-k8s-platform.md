---
title: Final Project: Scalable Web Platform
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Kubernetes Fundamentals** into a production-ready, five-manifest **Scalable Web Platform** stack inside namespace `platform`:
- `namespace.yaml`: isolated `Namespace` `platform`.
- `config.yaml`: `ConfigMap` `web-config` + `Secret` `web-secret` separated by `---`.
- `deployment.yaml`: `Deployment` `web-platform` with rolling update strategy, `envFrom`, `secretKeyRef`, readiness/liveness probes, and CPU/memory resource bounds.
- `service.yaml`: `ClusterIP` Service `web-platform-svc` selecting the platform Pods.
- `ingress.yaml`: `Ingress` `web-platform-ingress` routing external HTTP traffic to `web-platform-svc`.
=== task
Complete all five manifests in namespace `platform`:
1. `namespace.yaml`:
   - `Namespace` named `platform`.
2. `config.yaml` (multi-document YAML with `---`, both in `namespace: platform`):
   - `ConfigMap` `web-config` with `APP_NAME: "CodeQuest Platform"` and `PORT: "8080"`.
   - `Secret` `web-secret` (`type: Opaque`) with `stringData` key `SESSION_KEY: "cq-prod-key"`.
3. `deployment.yaml`:
   - `Deployment` `web-platform` in `namespace: platform` with `replicas: 3`.
   - `strategy.type: RollingUpdate` (`maxSurge: 1`, `maxUnavailable: 0`).
   - Matching labels `app: web-platform` and `tier: frontend` in both `selector.matchLabels` and `template.metadata.labels`.
   - Container `web` running `nginx:1.25` with `containerPort: 8080`.
   - Inject `web-config` via `envFrom` and `SESSION_SECRET` from `web-secret` key `SESSION_KEY` via `valueFrom.secretKeyRef`.
   - Add `readinessProbe` (`httpGet` `/ready` port `8080`) and `livenessProbe` (`httpGet` `/healthz` port `8080`).
   - Set `resources.requests.cpu: "100m"` and `resources.limits.memory: "128Mi"`.
4. `service.yaml`:
   - `ClusterIP` Service `web-platform-svc` in `namespace: platform` selecting `app: web-platform` and `tier: frontend`, exposing `port: 80` → `targetPort: 8080`.
5. `ingress.yaml`:
   - `Ingress` `web-platform-ingress` in `namespace: platform` (`ingressClassName: nginx`) routing `host: platform.codequest.dev` path `/` (`pathType: Prefix`) to `web-platform-svc` port `80`.
=== hint
Keep `namespace: platform` on every namespaced resource (`ConfigMap`, `Secret`, `Deployment`, `Service`, `Ingress`) so `envFrom`, `secretKeyRef`, `Service` endpoints, and `Ingress` backend all resolve in the same namespace.
=== starter
==> namespace.yaml <==
apiVersion: v1
kind: Namespace
metadata:
  # Set name: platform

==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: web-config
  namespace: platform
data:
  # Add APP_NAME and PORT
---
apiVersion: v1
kind: Secret
metadata:
  name: web-secret
  namespace: platform
type: Opaque
stringData:
  # Add SESSION_KEY

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-platform
  namespace: platform
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web-platform
      tier: frontend
  template:
    metadata:
      labels:
        app: web-platform
        tier: frontend
    spec:
      containers:
        - name: web
          image: nginx:1.25
          # Complete ports, envFrom, env, probes, and resources

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: web-platform-svc
  namespace: platform
spec:
  # Complete type, selector, and ports

==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-platform-ingress
  namespace: platform
spec:
  # Complete ingressClassName and rules
=== solution
==> namespace.yaml <==
apiVersion: v1
kind: Namespace
metadata:
  name: platform

==> config.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: web-config
  namespace: platform
data:
  APP_NAME: "CodeQuest Platform"
  PORT: "8080"
---
apiVersion: v1
kind: Secret
metadata:
  name: web-secret
  namespace: platform
type: Opaque
stringData:
  SESSION_KEY: "cq-prod-key"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-platform
  namespace: platform
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: web-platform
      tier: frontend
  template:
    metadata:
      labels:
        app: web-platform
        tier: frontend
    spec:
      containers:
        - name: web
          image: nginx:1.25
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef:
                name: web-config
          env:
            - name: SESSION_SECRET
              valueFrom:
                secretKeyRef:
                  name: web-secret
                  key: SESSION_KEY
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
          resources:
            requests:
              cpu: "100m"
            limits:
              memory: "128Mi"

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: web-platform-svc
  namespace: platform
spec:
  type: ClusterIP
  selector:
    app: web-platform
    tier: frontend
  ports:
    - port: 80
      targetPort: 8080

==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-platform-ingress
  namespace: platform
spec:
  ingressClassName: nginx
  rules:
    - host: platform.codequest.dev
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-platform-svc
                port:
                  number: 80
=== tests
expr | Namespace platform, ConfigMap web-config, and Secret web-secret exist | (() => { const cm = $k8s.get("ConfigMap", "web-config", "platform"); const sec = $k8s.get("Secret", "web-secret", "platform"); return $k8s.namespaces().includes("platform") && !!cm && cm.data?.APP_NAME === "CodeQuest Platform" && cm.data?.PORT === "8080" && !!sec && sec.stringData?.SESSION_KEY === "cq-prod-key"; })()
expr | Deployment web-platform runs 3 ready Pods with RollingUpdate | (() => { const d = $k8s.get("Deployment", "web-platform", "platform"); const s = d?.spec?.strategy; return !!d && d.status.readyReplicas === 3 && s?.type === "RollingUpdate" && s?.rollingUpdate?.maxSurge === 1 && s?.rollingUpdate?.maxUnavailable === 0 && $k8s.pods("platform", { app: "web-platform", tier: "frontend" }).length === 3; })()
expr | Container web wires envFrom, secretKeyRef, probes, and resources | (() => { const c = $k8s.get("Deployment", "web-platform", "platform")?.spec?.template?.spec?.containers?.[0]; return !!c && c.ports?.[0]?.containerPort === 8080 && c.envFrom?.[0]?.configMapRef?.name === "web-config" && c.env?.[0]?.name === "SESSION_SECRET" && c.env?.[0]?.valueFrom?.secretKeyRef?.name === "web-secret" && c.env?.[0]?.valueFrom?.secretKeyRef?.key === "SESSION_KEY" && c.readinessProbe?.httpGet?.path === "/ready" && c.livenessProbe?.httpGet?.path === "/healthz" && c.resources?.requests?.cpu === "100m" && c.resources?.limits?.memory === "128Mi"; })()
expr | Service web-platform-svc resolves 3 endpoints on 80 -> 8080 | (() => { const s = $k8s.get("Service", "web-platform-svc", "platform"); return !!s && (s.spec.type || "ClusterIP") === "ClusterIP" && s.spec.ports?.[0]?.port === 80 && s.spec.ports?.[0]?.targetPort === 8080 && $k8s.endpoints("web-platform-svc", "platform").length === 3; })()
expr | Ingress routes platform.codequest.dev / to web-platform-svc:80 | (() => { const ing = $k8s.get("Ingress", "web-platform-ingress", "platform"); const r = ing?.spec?.rules?.[0]; const p = r?.http?.paths?.[0]; return !!ing && ing.spec.ingressClassName === "nginx" && r?.host === "platform.codequest.dev" && p?.path === "/" && p?.pathType === "Prefix" && p?.backend?.service?.name === "web-platform-svc" && p?.backend?.service?.port?.number === 80; })()

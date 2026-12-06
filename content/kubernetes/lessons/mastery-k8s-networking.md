---
title: Challenge: End-to-End Portal Networking
kind: mastery
xp: 25
gems: 5
---
=== theory
Wire a **Deployment**, **Service**, and **Ingress** across three manifest files so external HTTP requests flow cleanly all the way to running Pods.
=== task
Complete all three manifests:
1. `deployment.yaml`: `Deployment` named `portal` (`replicas: 2`), labels `app: portal` and `tier: web` in both `selector.matchLabels` and `template.metadata.labels`, container `portal` (`nginx:1.25`) on `containerPort: 8080`.
2. `service.yaml`: `ClusterIP` Service `portal-svc` selecting `app: portal` with `port: 80` and `targetPort: 8080`.
3. `ingress.yaml`: `Ingress` `portal-ingress` (`ingressClassName: nginx`) routing `host: portal.codequest.dev` path `/` (`pathType: Prefix`) to `portal-svc` port `80`.
=== hint
Keep `app: portal` consistent across `Deployment` labels and `Service` selector, and match `containerPort: 8080` with `Service.targetPort: 8080`.
=== starter
==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: portal
spec:
  replicas: 1
  selector:
    matchLabels:
      app: portal
  template:
    metadata:
      labels:
        app: portal
    spec:
      containers:
        - name: portal
          image: nginx:1.25

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: portal-svc
spec:
  # Add selector and ports

==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: portal-ingress
spec:
  # Add ingressClassName and rule for portal.codequest.dev
=== solution
==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: portal
spec:
  replicas: 2
  selector:
    matchLabels:
      app: portal
      tier: web
  template:
    metadata:
      labels:
        app: portal
        tier: web
    spec:
      containers:
        - name: portal
          image: nginx:1.25
          ports:
            - containerPort: 8080

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: portal-svc
spec:
  type: ClusterIP
  selector:
    app: portal
  ports:
    - port: 80
      targetPort: 8080

==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: portal-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: portal.codequest.dev
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: portal-svc
                port:
                  number: 80
=== tests
expr | Deployment portal runs 2 ready Pods on port 8080 | (() => { const d = $k8s.get("Deployment", "portal"); const pods = $k8s.pods("default", { app: "portal", tier: "web" }); return !!d && d.status.readyReplicas === 2 && pods.length === 2 && pods[0].spec.containers[0].ports?.[0]?.containerPort === 8080; })()
expr | Service portal-svc exposes 2 Pod endpoints | (() => { const s = $k8s.get("Service", "portal-svc"); return !!s && s.spec.ports?.[0]?.port === 80 && s.spec.ports?.[0]?.targetPort === 8080 && $k8s.endpoints("portal-svc").length === 2; })()
expr | Ingress routes portal.codequest.dev / to portal-svc:80 | (() => { const ing = $k8s.get("Ingress", "portal-ingress"); const rule = ing?.spec?.rules?.[0]; const path = rule?.http?.paths?.[0]; return !!ing && ing.spec.ingressClassName === "nginx" && rule.host === "portal.codequest.dev" && path?.path === "/" && path?.backend?.service?.name === "portal-svc" && path?.backend?.service?.port?.number === 80; })()

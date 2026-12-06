---
title: HTTP Routing With Ingress
kind: theory_practice
xp: 10
---
=== theory
An **Ingress** (`apiVersion: networking.k8s.io/v1`) routes external HTTP/HTTPS requests by hostname and URL path to internal `ClusterIP` Services:
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: shop.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-svc
                port:
                  number: 80
```
=== task
Services `web-svc` (port `80`) and `api-svc` (port `8080`) are already deployed.
Complete `ingress.yaml` to create `Ingress` `app-ingress` with `ingressClassName: nginx` and a rule for `host: shop.local` routing:
1. `/` (`pathType: Prefix`) → `web-svc` port `80`
2. `/api` (`pathType: Prefix`) → `api-svc` port `8080`
=== hint
Add a second list item under `http.paths:` for `path: /api`, `pathType: Prefix`, and `backend.service` pointing to `api-svc` port `8080`.
=== setup
==> .cq-app.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: web-svc
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: api-svc
spec:
  selector:
    app: api
  ports:
    - port: 8080
      targetPort: 8080
=== starter
==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: shop.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-svc
                port:
                  number: 80
          # Add /api Prefix path routing to api-svc port 8080
=== solution
==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: shop.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-svc
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-svc
                port:
                  number: 8080
=== tests
expr | Ingress app-ingress sets ingressClassName nginx and host shop.local | (() => { const ing = $k8s.get("Ingress", "app-ingress"); return !!ing && ing.spec.ingressClassName === "nginx" && ing.spec.rules?.[0]?.host === "shop.local"; })()
expr | Routes / to web-svc:80 and /api to api-svc:8080 | (() => { const paths = $k8s.get("Ingress", "app-ingress")?.spec?.rules?.[0]?.http?.paths || []; const p1 = paths.find(p => p.path === "/"); const p2 = paths.find(p => p.path === "/api"); return !!p1 && p1.pathType === "Prefix" && p1.backend?.service?.name === "web-svc" && p1.backend?.service?.port?.number === 80 && !!p2 && p2.pathType === "Prefix" && p2.backend?.service?.name === "api-svc" && p2.backend?.service?.port?.number === 8080; })()

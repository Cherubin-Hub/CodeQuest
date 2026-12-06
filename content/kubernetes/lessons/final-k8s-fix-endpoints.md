---
title: Challenge: Repair Broken Service Endpoints
kind: mastery
xp: 25
gems: 5
---
=== theory
Diagnose and repair a broken multi-file stack where mismatched namespaces, Deployment selectors, Service selectors, and Ingress ports leave the application unreachable.
=== task
Fix `deployment.yaml`, `service.yaml`, and `ingress.yaml` in namespace `prod`:
1. `deployment.yaml`: `Deployment` `cart-api` in `namespace: prod` with `replicas: 3`, matching labels `app: cart` and `tier: api`, and container `cart` (`ghcr.io/codequest/cart:1.0`) exposing `containerPort: 9000`.
2. `service.yaml`: `ClusterIP` Service `cart-svc` in `namespace: prod` selecting `app: cart` and `tier: api`, mapping `port: 80` to `targetPort: 9000`.
3. `ingress.yaml`: `Ingress` `cart-ingress` in `namespace: prod` (`ingressClassName: nginx`) routing `host: api.store.local` path `/` (`pathType: Prefix`) to `cart-svc` port `80`.
=== hint
Align all three resources in `namespace: prod`, make `Deployment.spec.selector.matchLabels` match `template.metadata.labels`, align `Service.spec.selector` + `targetPort: 9000`, and point Ingress to `cart-svc` port `80`.
=== starter
==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cart-api
  namespace: prod
spec:
  replicas: 1
  selector:
    matchLabels:
      app: cart-wrong
      tier: api
  template:
    metadata:
      labels:
        app: cart
        tier: api
    spec:
      containers:
        - name: cart
          image: ghcr.io/codequest/cart:1.0
          ports:
            - containerPort: 9000

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: cart-svc
spec:
  type: ClusterIP
  selector:
    app: cart
    tier: web
  ports:
    - port: 80
      targetPort: 8080

==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: cart-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: api.store.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: cart-svc
                port:
                  number: 9000
=== solution
==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cart-api
  namespace: prod
spec:
  replicas: 3
  selector:
    matchLabels:
      app: cart
      tier: api
  template:
    metadata:
      labels:
        app: cart
        tier: api
    spec:
      containers:
        - name: cart
          image: ghcr.io/codequest/cart:1.0
          ports:
            - containerPort: 9000

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: cart-svc
  namespace: prod
spec:
  type: ClusterIP
  selector:
    app: cart
    tier: api
  ports:
    - port: 80
      targetPort: 9000

==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: cart-ingress
  namespace: prod
spec:
  ingressClassName: nginx
  rules:
    - host: api.store.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: cart-svc
                port:
                  number: 80
=== tests
expr | Deployment cart-api runs 3 ready Pods in prod | (() => { const d = $k8s.get("Deployment", "cart-api", "prod"); return !!d && d.status.readyReplicas === 3 && $k8s.pods("prod", { app: "cart", tier: "api" }).length === 3; })()
expr | Service cart-svc in prod resolves 3 endpoints on targetPort 9000 | (() => { const s = $k8s.get("Service", "cart-svc", "prod"); return !!s && s.spec.ports?.[0]?.port === 80 && s.spec.ports?.[0]?.targetPort === 9000 && $k8s.endpoints("cart-svc", "prod").length === 3; })()
expr | Ingress cart-ingress in prod routes / to cart-svc:80 | (() => { const ing = $k8s.get("Ingress", "cart-ingress", "prod"); const p = ing?.spec?.rules?.[0]?.http?.paths?.[0]; return !!ing && ing.spec.rules?.[0]?.host === "api.store.local" && p?.path === "/" && p?.backend?.service?.name === "cart-svc" && p?.backend?.service?.port?.number === 80; })()

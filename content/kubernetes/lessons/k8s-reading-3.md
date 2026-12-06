---
title: Auditing Ingress and Namespace Scope
kind: theory_practice
xp: 10
---
=== theory
An `Ingress` can only route to Services in the **same namespace**, and `backend.service.port.number` must match the Service's `port` (not necessarily the Pod's `targetPort`).
=== task
Read `namespace.yaml`, `service.yaml`, and `ingress.yaml`. Fix `ingress.yaml` so `shop-ingress`:
1. Lives in namespace `shop` (matching `service.yaml`).
2. Routes `/checkout` (`pathType: Prefix`) to `checkout-svc` on port `80`.
=== hint
Add `namespace: shop` to `shop-ingress` metadata, and change `backend.service.port.number` from `8080` to `80` (the Service port in `service.yaml`).
=== starter
==> namespace.yaml <==
apiVersion: v1
kind: Namespace
metadata:
  name: shop

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: checkout-svc
  namespace: shop
spec:
  selector:
    app: checkout
  ports:
    - port: 80
      targetPort: 8080

==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /checkout
            pathType: Prefix
            backend:
              service:
                name: checkout-svc
                port:
                  number: 8080
=== solution
==> namespace.yaml <==
apiVersion: v1
kind: Namespace
metadata:
  name: shop

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: checkout-svc
  namespace: shop
spec:
  selector:
    app: checkout
  ports:
    - port: 80
      targetPort: 8080

==> ingress.yaml <==
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop-ingress
  namespace: shop
spec:
  ingressClassName: nginx
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /checkout
            pathType: Prefix
            backend:
              service:
                name: checkout-svc
                port:
                  number: 80
=== tests
expr | Ingress shop-ingress is in namespace shop | !!$k8s.get("Ingress", "shop-ingress", "shop") && !$k8s.get("Ingress", "shop-ingress", "default")
expr | Routes /checkout to checkout-svc port 80 | (() => { const p = $k8s.get("Ingress", "shop-ingress", "shop")?.spec?.rules?.[0]?.http?.paths?.[0]; return !!p && p.path === "/checkout" && p.backend?.service?.name === "checkout-svc" && p.backend?.service?.port?.number === 80; })()

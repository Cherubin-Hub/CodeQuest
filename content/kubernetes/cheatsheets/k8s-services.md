## Services & Cluster Networking
- **Service**: `apiVersion: v1`, `kind: Service` provides a stable DNS name and virtual IP for Pods matching `spec.selector`.
- `ClusterIP` (default) is internal-only; `NodePort` exposes a static node port (`30000`–`32767`); `LoadBalancer` adds a cloud LB.
- `ports[]` maps `port` (Service port) to `targetPort` (container port).
- **Ingress**: `apiVersion: networking.k8s.io/v1` routes HTTP `host` + `path` (`pathType: Prefix`) to backend `service.name` and `service.port.number`.

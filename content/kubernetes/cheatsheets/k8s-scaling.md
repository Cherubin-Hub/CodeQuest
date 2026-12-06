## Autoscaling, Network Policies & Contexts
- **HPA**: `apiVersion: autoscaling/v2`, `kind: HorizontalPodAutoscaler` scales `scaleTargetRef` between `minReplicas` and `maxReplicas` using CPU/memory metrics.
- **NetworkPolicy**: `apiVersion: networking.k8s.io/v1` locks down `podSelector` ingress/egress by `from[].podSelector` and `ports[]`.
- **ServiceAccount**: `apiVersion: v1`, `kind: ServiceAccount` provides Pod identity (`spec.serviceAccountName`).
- **Contexts**: `kubectl config current-context`, `use-context <name>`, and `set-context --current --namespace=<ns>`.

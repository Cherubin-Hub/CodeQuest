## Project Reading Checklist
- Trace **labels** across files: `Deployment.spec.template.metadata.labels` must satisfy both `Deployment.spec.selector.matchLabels` and `Service.spec.selector`.
- Trace **ports**: `containerPort` -> `Service.targetPort` -> `Service.port` -> `Ingress.backend.service.port.number`.
- Trace **names & namespaces**: `ConfigMap`/`Secret` names in `envFrom`/`valueFrom` and `Service`/`Ingress` objects must match in the same `metadata.namespace`.

## Final Project: Scalable Web Platform
- `namespace.yaml`: isolated `platform` namespace.
- `config.yaml`: `ConfigMap` `web-config` + `Secret` `web-secret` separated by `---`.
- `deployment.yaml`: `Deployment` `web-platform` with rolling strategy, `envFrom`, `secretKeyRef`, readiness/liveness probes, and resource limits.
- `service.yaml` + `ingress.yaml`: `ClusterIP` Service `web-platform-svc` and `Ingress` `web-platform-ingress` routing `platform.codequest.dev` `/`.

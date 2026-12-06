---
title: Reading a Multi-File Workload
kind: theory_practice
xp: 10
---
=== theory
When reading an existing Kubernetes repository, always trace two connections across `deployment.yaml` and `service.yaml`:
1. `Deployment.spec.template.metadata.labels` → `Service.spec.selector`
2. `container.ports[].containerPort` → `Service.spec.ports[].targetPort`
=== task
Read `deployment.yaml` carefully, then fix the two mismatched fields in `service.yaml` so `catalog-svc` routes traffic on port `80` to `catalog-deploy` (`2` Pods on port `8080`). Keep `deployment.yaml` unchanged.
=== hint
In `deployment.yaml`, Pods carry label `app: catalog-api` and listen on `containerPort: 8080`. Update `service.yaml` to match both!
=== starter
==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog-deploy
spec:
  replicas: 2
  selector:
    matchLabels:
      app: catalog-api
  template:
    metadata:
      labels:
        app: catalog-api
    spec:
      containers:
        - name: catalog
          image: ghcr.io/codequest/catalog:1.2
          ports:
            - containerPort: 8080

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: catalog-svc
spec:
  type: ClusterIP
  selector:
    app: catalog
  ports:
    - port: 80
      targetPort: 8000
=== solution
==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog-deploy
spec:
  replicas: 2
  selector:
    matchLabels:
      app: catalog-api
  template:
    metadata:
      labels:
        app: catalog-api
    spec:
      containers:
        - name: catalog
          image: ghcr.io/codequest/catalog:1.2
          ports:
            - containerPort: 8080

==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: catalog-svc
spec:
  type: ClusterIP
  selector:
    app: catalog-api
  ports:
    - port: 80
      targetPort: 8080
=== tests
expr | Service catalog-svc resolves 2 endpoints on targetPort 8080 | (() => { const s = $k8s.get("Service", "catalog-svc"); return !!s && s.spec.ports?.[0]?.port === 80 && s.spec.ports?.[0]?.targetPort === 8080 && $k8s.endpoints("catalog-svc").length === 2; })()
expr | Keeps Deployment catalog-deploy intact | $k8s.get("Deployment", "catalog-deploy")?.spec?.template?.metadata?.labels?.app === "catalog-api"

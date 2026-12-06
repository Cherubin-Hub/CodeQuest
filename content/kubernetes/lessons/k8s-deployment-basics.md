---
title: Deployments and Replicas
kind: theory_practice
xp: 10
---
=== theory
Standalone Pods do not restart on another node if a node fails. A **Deployment** (`apiVersion: apps/v1`) declares a desired replica count (`spec.replicas`) and a Pod `template`, automatically creating and replacing Pods to match:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-deploy
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:1.25
```
=== task
Complete `deployment.yaml` to create a `Deployment` named `web-deploy` with `replicas: 3`, matching label `app: web`, and container `web` running `nginx:1.25` on `containerPort: 80`.
=== hint
Notice `apiVersion` for a Deployment is `apps/v1` (not `v1`), and `selector.matchLabels` must match `template.metadata.labels`.
=== starter
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-deploy
spec:
  replicas: 1
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:1.25
          # Set containerPort 80 and update replicas to 3
=== solution
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-deploy
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:1.25
          ports:
            - containerPort: 80
=== tests
includes | Creates deployment.apps/web-deploy | deployment.apps/web-deploy created
expr | Reconciles 3 ready Pods with label app=web | (() => { const d = $k8s.get("Deployment", "web-deploy"); return !!d && d.spec.replicas === 3 && d.status.readyReplicas === 3 && $k8s.pods("default", { app: "web" }).length === 3; })()
expr | Container web exposes port 80 | $k8s.get("Deployment", "web-deploy")?.spec?.template?.spec?.containers?.[0]?.ports?.[0]?.containerPort === 80

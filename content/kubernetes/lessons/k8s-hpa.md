---
title: Horizontal Pod Autoscaling (HPA)
kind: theory_practice
xp: 10
---
=== theory
A **HorizontalPodAutoscaler** (`apiVersion: autoscaling/v2`) automatically adjusts a Deployment's replica count between `minReplicas` and `maxReplicas` based on CPU or memory utilization:
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```
=== task
Deployment `web` is already running with CPU requests configured.
Complete `hpa.yaml` to create `HorizontalPodAutoscaler` `web-hpa` targeting `Deployment` `web`, scaling between `minReplicas: 2` and `maxReplicas: 8` at `averageUtilization: 70` CPU.
=== hint
Set `scaleTargetRef` (`apiVersion: apps/v1`, `kind: Deployment`, `name: web`), `minReplicas: 2`, `maxReplicas: 8`, and the `Resource` CPU metric with `averageUtilization: 70`.
=== setup
==> .cq-init.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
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
          resources:
            requests:
              cpu: "100m"
=== starter
==> hpa.yaml <==
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 1
  maxReplicas: 2
  # Update minReplicas: 2, maxReplicas: 8, and add CPU Utilization 70% metric
=== solution
==> hpa.yaml <==
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
=== tests
expr | HPA web-hpa targets Deployment web with min 2 and max 8 | (() => { const h = $k8s.get("HorizontalPodAutoscaler", "web-hpa"); return !!h && h.spec.scaleTargetRef?.kind === "Deployment" && h.spec.scaleTargetRef?.name === "web" && h.spec.minReplicas === 2 && h.spec.maxReplicas === 8; })()
expr | Targets 70% average CPU utilization | (() => { const m = $k8s.get("HorizontalPodAutoscaler", "web-hpa")?.spec?.metrics?.[0]; return !!m && m.type === "Resource" && m.resource?.name === "cpu" && m.resource?.target?.type === "Utilization" && m.resource?.target?.averageUtilization === 70; })()

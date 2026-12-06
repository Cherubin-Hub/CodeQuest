---
title: Challenge: Multi-Container Sidecar Pod
kind: mastery
xp: 25
gems: 5
---
=== theory
A **sidecar** container runs alongside the main application container inside the same Pod—for example, a log collector tailing files produced by `nginx`.
=== task
In `pod.yaml`, write a multi-document manifest (`---`) containing:
1. `Namespace` named `observability`.
2. `Pod` named `web-with-sidecar` in `namespace: observability` with labels `app: web` and `tier: frontend`, running two containers:
   - `nginx`: image `nginx:1.25`, `containerPort: 80`
   - `log-agent`: image `busybox:1.36`, `args: ["tail", "-f", "/var/log/app.log"]`, and `resources.limits.memory: "64Mi"`.
=== hint
List both `- name: nginx` and `- name: log-agent` under `spec.containers:` at the same indentation level.
=== starter
==> pod.yaml <==
apiVersion: v1
kind: Namespace
metadata:
  name: observability
---
apiVersion: v1
kind: Pod
metadata:
  name: web-with-sidecar
  # Add namespace, labels, and both containers
spec:
  containers: []
=== solution
==> pod.yaml <==
apiVersion: v1
kind: Namespace
metadata:
  name: observability
---
apiVersion: v1
kind: Pod
metadata:
  name: web-with-sidecar
  namespace: observability
  labels:
    app: web
    tier: frontend
spec:
  containers:
    - name: nginx
      image: nginx:1.25
      ports:
        - containerPort: 80
    - name: log-agent
      image: busybox:1.36
      args: ["tail", "-f", "/var/log/app.log"]
      resources:
        limits:
          memory: "64Mi"
=== tests
expr | Creates observability namespace | $k8s.namespaces().includes("observability")
expr | Pod has app=web and tier=frontend labels | (() => { const p = $k8s.get("Pod", "web-with-sidecar", "observability"); return !!p && p.metadata.labels.app === "web" && p.metadata.labels.tier === "frontend"; })()
expr | Runs nginx on port 80 and log-agent sidecar with 64Mi limit | (() => { const cs = $k8s.get("Pod", "web-with-sidecar", "observability")?.spec?.containers || []; const n = cs.find(c => c.name === "nginx"); const a = cs.find(c => c.name === "log-agent"); return !!n && n.image === "nginx:1.25" && n.ports?.[0]?.containerPort === 80 && !!a && a.image === "busybox:1.36" && a.args?.[0] === "tail" && a.resources?.limits?.memory === "64Mi"; })()

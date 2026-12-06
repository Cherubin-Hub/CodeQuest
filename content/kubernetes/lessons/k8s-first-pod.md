---
title: Your First Pod Manifest
kind: theory_practice
xp: 10
---
=== theory
A **Pod** is the smallest deployable unit in Kubernetes—it wraps one or more containers that share networking and storage.

Every Kubernetes YAML manifest uses four top-level fields:
```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-pod
spec:
  containers:
    - name: app
      image: nginx:1.25
```
=== task
Complete `pod.yaml` to define a `Pod` named `hello-pod` with one container named `web` running image `nginx:1.25`.
=== hint
Set `kind: Pod`, `metadata.name: hello-pod`, and under `spec.containers` add `- name: web` and `image: nginx:1.25`.
=== starter
==> pod.yaml <==
apiVersion: v1
kind: # Pod
metadata:
  name: # hello-pod
spec:
  containers:
    - name: web
      # Add image: nginx:1.25
=== solution
==> pod.yaml <==
apiVersion: v1
kind: Pod
metadata:
  name: hello-pod
spec:
  containers:
    - name: web
      image: nginx:1.25
=== tests
includes | Creates pod/hello-pod | pod/hello-pod created
expr | Pod hello-pod runs container web with nginx:1.25 | (() => { const p = $k8s.get("Pod", "hello-pod"); return !!p && p.status.phase === "Running" && p.spec.containers.some(c => c.name === "web" && c.image === "nginx:1.25"); })()

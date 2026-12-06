---
title: Labels and Namespaces
kind: theory_practice
xp: 10
---
=== theory
**Namespaces** divide a cluster into isolated environments (`dev`, `staging`, `prod`), while **labels** attach key-value metadata (`app: api`, `env: staging`) so controllers and Services can group Pods.

You can place multiple manifests in one YAML file by separating them with `---`:
```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: staging
---
apiVersion: v1
kind: Pod
metadata:
  name: api-pod
  namespace: staging
  labels:
    app: api
```
=== task
In `pod.yaml`, write a multi-document YAML manifest (separated by `---`) that creates:
1. A `Namespace` named `staging`.
2. A `Pod` named `api-pod` in `namespace: staging` with labels `app: api` and `env: staging`, running container `api` with image `node:20-alpine`.
=== hint
Put the `Namespace` manifest first, then `---`, then the `Pod` manifest with `metadata.namespace: staging` and `metadata.labels`.
=== starter
==> pod.yaml <==
apiVersion: v1
kind: Namespace
metadata:
  name: staging
---
apiVersion: v1
kind: Pod
metadata:
  name: api-pod
  # Set namespace: staging and labels (app: api, env: staging)
spec:
  containers:
    - name: api
      image: node:20-alpine
=== solution
==> pod.yaml <==
apiVersion: v1
kind: Namespace
metadata:
  name: staging
---
apiVersion: v1
kind: Pod
metadata:
  name: api-pod
  namespace: staging
  labels:
    app: api
    env: staging
spec:
  containers:
    - name: api
      image: node:20-alpine
=== tests
expr | Namespace staging exists | $k8s.namespaces().includes("staging")
expr | Pod api-pod is in staging with app=api and env=staging labels | (() => { const p = $k8s.get("Pod", "api-pod", "staging"); return !!p && p.metadata.labels.app === "api" && p.metadata.labels.env === "staging" && p.spec.containers[0].image === "node:20-alpine"; })()
code | Uses multi-document separator --- | /^---$/m

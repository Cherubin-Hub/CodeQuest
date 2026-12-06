---
title: Exposing Traffic With NodePort
kind: theory_practice
xp: 10
---
=== theory
While `ClusterIP` is reachable only inside the cluster, **`NodePort`** opens a static port (`30000`–`32767`) on every cluster node and forwards traffic to the Service's `port` and `targetPort`:
```yaml
spec:
  type: NodePort
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
      nodePort: 30080
```
(`type: LoadBalancer` builds on `NodePort` by provisioning an external cloud load balancer.)
=== task
An `api-deploy` Deployment (2 Pods with `app: api` listening on `3000`) is running in the cluster.
Complete `service.yaml` to create a `NodePort` Service named `api-public` selecting `app: api` with `port: 80`, `targetPort: 3000`, and `nodePort: 30080`.
=== hint
Set `spec.type: NodePort`, `selector: { app: api }`, and include `port: 80`, `targetPort: 3000`, `nodePort: 30080` in `ports`.
=== setup
==> .cq-app.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-deploy
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: node:20-alpine
          ports:
            - containerPort: 3000
=== starter
==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: api-public
spec:
  type: ClusterIP
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
=== solution
==> service.yaml <==
apiVersion: v1
kind: Service
metadata:
  name: api-public
spec:
  type: NodePort
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
      nodePort: 30080
=== tests
expr | Service api-public uses NodePort 30080 | (() => { const s = $k8s.get("Service", "api-public"); return !!s && s.spec.type === "NodePort" && s.spec.ports?.[0]?.port === 80 && s.spec.ports?.[0]?.targetPort === 3000 && s.spec.ports?.[0]?.nodePort === 30080; })()
expr | Service api-public selects 2 api Pod endpoints | $k8s.endpoints("api-public").length === 2

---
title: Challenge: Imperative Cluster Operations
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine imperative `kubectl` commands (`create`, `apply`, `scale`, `label`, `get`) to provision and verify an isolated workload in a single runbook script.
=== task
The workspace provides `worker.yaml` (Deployment `worker` + Service `worker-svc`).
Complete `commands.sh` to:
1. Create namespace `ops`.
2. Create ConfigMap `worker-cfg` in namespace `ops` with `--from-literal=MODE=fast`.
3. Apply `worker.yaml` into namespace `ops`.
4. Scale `deployment/worker` in `ops` to `3` replicas.
5. Label `deployment/worker` in `ops` with `team=platform`.
6. Run `kubectl get pods -n ops`.
=== hint
Pass `-n ops` on every command after creating the namespace so all resources land in `ops`.
=== starter
==> commands.sh <==
# 1. Create namespace ops
# 2. Create configmap worker-cfg with MODE=fast in ops
# 3. Apply worker.yaml in ops
# 4. Scale deployment/worker to 3 replicas in ops
# 5. Label deployment/worker with team=platform in ops
# 6. List pods in ops

==> worker.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
spec:
  replicas: 1
  selector:
    matchLabels:
      app: worker
  template:
    metadata:
      labels:
        app: worker
    spec:
      containers:
        - name: worker
          image: busybox:1.36
          envFrom:
            - configMapRef:
                name: worker-cfg
---
apiVersion: v1
kind: Service
metadata:
  name: worker-svc
spec:
  selector:
    app: worker
  ports:
    - port: 80
      targetPort: 8080
=== solution
==> commands.sh <==
kubectl create namespace ops
kubectl create configmap worker-cfg --from-literal=MODE=fast -n ops
kubectl apply -f worker.yaml -n ops
kubectl scale deployment/worker --replicas=3 -n ops
kubectl label deployment/worker team=platform -n ops
kubectl get pods -n ops

==> worker.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
spec:
  replicas: 1
  selector:
    matchLabels:
      app: worker
  template:
    metadata:
      labels:
        app: worker
    spec:
      containers:
        - name: worker
          image: busybox:1.36
          envFrom:
            - configMapRef:
                name: worker-cfg
---
apiVersion: v1
kind: Service
metadata:
  name: worker-svc
spec:
  selector:
    app: worker
  ports:
    - port: 80
      targetPort: 8080
=== tests
exitcode | Exits cleanly with 0 | 0
expr | Namespace ops and ConfigMap worker-cfg exist | $k8s.namespaces().includes("ops") && $k8s.get("ConfigMap", "worker-cfg", "ops")?.data?.MODE === "fast"
expr | Worker scaled to 3 Running Pods with label team=platform and 3 endpoints | (() => { const d = $k8s.get("Deployment", "worker", "ops"); return !!d && d.metadata.labels?.team === "platform" && d.status.readyReplicas === 3 && $k8s.endpoints("worker-svc", "ops").length === 3; })()
includes | Prints worker-pod-3 in ops | worker-pod-3

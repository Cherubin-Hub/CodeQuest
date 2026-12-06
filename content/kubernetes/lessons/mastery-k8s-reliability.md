---
title: Challenge: Resilient Media Service
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine durable **storage**, a one-off initialization **Job**, and **health probes** across three manifests to build a resilient media service.
=== task
Complete `pvc.yaml`, `job.yaml`, and `deployment.yaml`:
1. `pvc.yaml`: `PersistentVolumeClaim` `uploads-pvc` (`ReadWriteOnce`, `storage: 10Gi`).
2. `job.yaml`: `Job` `seed-uploads` (`restartPolicy: Never`) with container `seed` (`alpine:3.19`, `command: ["sh", "-c", "echo seeded"]`).
3. `deployment.yaml`: `Deployment` `media-api` (`replicas: 2`, label `app: media`), container `media` (`nginx:1.25`, `containerPort: 8080`):
   - `readinessProbe`: `httpGet` `/ready` on port `8080`
   - `livenessProbe`: `httpGet` `/healthz` on port `8080`
   - Mount `uploads-pvc` via volume `uploads` at `mountPath: /data/uploads`.
=== hint
Use `claimName: uploads-pvc` under `volumes` and match the volume name `uploads` in `volumeMounts`.
=== starter
==> pvc.yaml <==
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: uploads-pvc
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi

==> job.yaml <==
apiVersion: batch/v1
kind: Job
metadata:
  name: seed-uploads
spec:
  # Complete Job template with restartPolicy: Never and alpine:3.19

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: media-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: media
  template:
    metadata:
      labels:
        app: media
    spec:
      containers:
        - name: media
          image: nginx:1.25
          ports:
            - containerPort: 8080
          # Add readinessProbe, livenessProbe, and volumeMounts
      # Add volumes referencing uploads-pvc
=== solution
==> pvc.yaml <==
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: uploads-pvc
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi

==> job.yaml <==
apiVersion: batch/v1
kind: Job
metadata:
  name: seed-uploads
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: seed
          image: alpine:3.19
          command: ["sh", "-c", "echo seeded"]

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: media-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: media
  template:
    metadata:
      labels:
        app: media
    spec:
      containers:
        - name: media
          image: nginx:1.25
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
          volumeMounts:
            - name: uploads
              mountPath: /data/uploads
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: uploads-pvc
=== tests
expr | PVC uploads-pvc requests 10Gi and Job seed-uploads succeeds | (() => { const pvc = $k8s.get("PersistentVolumeClaim", "uploads-pvc"); const job = $k8s.get("Job", "seed-uploads"); return !!pvc && pvc.spec.resources?.requests?.storage === "10Gi" && !!job && job.spec.template?.spec?.restartPolicy === "Never" && job.status?.succeeded === 1; })()
expr | Deployment media-api runs 2 Pods with probes and uploads mount | (() => { const d = $k8s.get("Deployment", "media-api"); const ps = d?.spec?.template?.spec; const c = ps?.containers?.[0]; return !!d && d.status.readyReplicas === 2 && c?.readinessProbe?.httpGet?.path === "/ready" && c?.livenessProbe?.httpGet?.path === "/healthz" && c?.volumeMounts?.[0]?.mountPath === "/data/uploads" && ps?.volumes?.[0]?.persistentVolumeClaim?.claimName === "uploads-pvc"; })()

---
title: PersistentVolumeClaims and Storage
kind: theory_practice
xp: 10
---
=== theory
Container filesystems disappear when a Pod restarts. A **PersistentVolumeClaim** (`PVC`, `apiVersion: v1`) requests durable disk storage that outlives individual Pods:
```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pg-data
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: standard
  resources:
    requests:
      storage: 5Gi
```
Mount the PVC inside a Pod using `volumes[].persistentVolumeClaim.claimName` and `volumeMounts[]`.
=== task
Complete `storage.yaml` and `deployment.yaml`:
1. In `storage.yaml`, define `PersistentVolumeClaim` `pg-data` with `accessModes: ["ReadWriteOnce"]`, `storageClassName: standard`, and `resources.requests.storage: 5Gi`.
2. In `deployment.yaml`, mount `pg-data` via volume `data-vol` into container `postgres` at `mountPath: /var/lib/postgresql/data`.
=== hint
Use `persistentVolumeClaim:` with `claimName: pg-data` under `template.spec.volumes[]`.
=== starter
==> storage.yaml <==
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pg-data
spec:
  accessModes:
    - ReadWriteOnce
  # Add storageClassName: standard and resources.requests.storage: 5Gi

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          # Mount data-vol at /var/lib/postgresql/data
      # Add volumes referencing persistentVolumeClaim claimName pg-data
=== solution
==> storage.yaml <==
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pg-data
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: standard
  resources:
    requests:
      storage: 5Gi

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          volumeMounts:
            - name: data-vol
              mountPath: /var/lib/postgresql/data
      volumes:
        - name: data-vol
          persistentVolumeClaim:
            claimName: pg-data
=== tests
expr | PVC pg-data requests 5Gi ReadWriteOnce on standard | (() => { const pvc = $k8s.get("PersistentVolumeClaim", "pg-data"); return !!pvc && pvc.spec.accessModes?.[0] === "ReadWriteOnce" && pvc.spec.storageClassName === "standard" && pvc.spec.resources?.requests?.storage === "5Gi"; })()
expr | Deployment postgres mounts pg-data at /var/lib/postgresql/data | (() => { const ps = $k8s.get("Deployment", "postgres")?.spec?.template?.spec; const vm = ps?.containers?.[0]?.volumeMounts?.[0]; const vol = ps?.volumes?.[0]; return !!vm && vm.name === "data-vol" && vm.mountPath === "/var/lib/postgresql/data" && vol?.persistentVolumeClaim?.claimName === "pg-data"; })()

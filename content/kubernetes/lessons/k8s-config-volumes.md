---
title: Mounting ConfigMaps as Volumes
kind: theory_practice
xp: 10
---
=== theory
Beyond environment variables, you can mount a `ConfigMap` as files inside a container:
1. Declare a volume under `spec.volumes[]` pointing to `configMap.name`.
2. Mount that volume into a container via `volumeMounts[]` with `name`, `mountPath`, and `readOnly: true`:
```yaml
spec:
  containers:
    - name: proxy
      image: nginx:1.25
      volumeMounts:
        - name: conf-vol
          mountPath: /etc/nginx/conf.d
          readOnly: true
  volumes:
    - name: conf-vol
      configMap:
        name: nginx-conf
```
=== task
Complete `configmap.yaml` and `deployment.yaml`:
1. In `configmap.yaml`, create `ConfigMap` `nginx-conf` with key `default.conf` set to `"server { listen 80; }"`.
2. In `deployment.yaml`, mount `nginx-conf` via volume `conf-vol` into container `proxy` at `mountPath: /etc/nginx/conf.d` with `readOnly: true`.
=== hint
`volumes` sits under Pod `template.spec` (same level as `containers`), while `volumeMounts` sits inside the container item.
=== starter
==> configmap.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: nginx-conf
data:
  default.conf: "server { listen 80; }"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: proxy-deploy
spec:
  replicas: 1
  selector:
    matchLabels:
      app: proxy
  template:
    metadata:
      labels:
        app: proxy
    spec:
      containers:
        - name: proxy
          image: nginx:1.25
          # Add volumeMounts for conf-vol -> /etc/nginx/conf.d (readOnly: true)
      # Add volumes for conf-vol referencing ConfigMap nginx-conf
=== solution
==> configmap.yaml <==
apiVersion: v1
kind: ConfigMap
metadata:
  name: nginx-conf
data:
  default.conf: "server { listen 80; }"

==> deployment.yaml <==
apiVersion: apps/v1
kind: Deployment
metadata:
  name: proxy-deploy
spec:
  replicas: 1
  selector:
    matchLabels:
      app: proxy
  template:
    metadata:
      labels:
        app: proxy
    spec:
      containers:
        - name: proxy
          image: nginx:1.25
          volumeMounts:
            - name: conf-vol
              mountPath: /etc/nginx/conf.d
              readOnly: true
      volumes:
        - name: conf-vol
          configMap:
            name: nginx-conf
=== tests
expr | ConfigMap nginx-conf holds default.conf | $k8s.get("ConfigMap", "nginx-conf")?.data?.["default.conf"] === "server { listen 80; }"
expr | Deployment proxy-deploy mounts conf-vol at /etc/nginx/conf.d readOnly | (() => { const ps = $k8s.get("Deployment", "proxy-deploy")?.spec?.template?.spec; const vm = ps?.containers?.[0]?.volumeMounts?.[0]; const vol = ps?.volumes?.[0]; return !!vm && vm.name === "conf-vol" && vm.mountPath === "/etc/nginx/conf.d" && vm.readOnly === true && !!vol && vol.name === "conf-vol" && vol.configMap?.name === "nginx-conf"; })()

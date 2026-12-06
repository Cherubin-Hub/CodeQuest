---
title: Container Ports, Commands and Resources
kind: theory_practice
xp: 10
---
=== theory
Inside `spec.containers[]`, you can declare listening ports, override the container entrypoint (`command`/`args`), and bound CPU/memory usage (`resources.requests` and `resources.limits`):
```yaml
containers:
  - name: worker
    image: busybox:1.36
    command: ["sh", "-c"]
    args: ["echo started && sleep 3600"]
    ports:
      - containerPort: 8080
    resources:
      requests:
        cpu: "100m"
        memory: "64Mi"
      limits:
        cpu: "200m"
        memory: "128Mi"
```
=== task
Update `pod.yaml` for `Pod` `worker-pod` (container `worker`, image `busybox:1.36`):
1. Expose `containerPort: 8080` under `ports`.
2. Set `command: ["sh", "-c"]` and `args: ["echo ready && sleep 3600"]`.
3. Add `resources.limits` with `cpu: "200m"` and `memory: "128Mi"`.
=== hint
Remember `ports` is a YAML list (`- containerPort: 8080`), while `resources.limits` is a nested map with `cpu` and `memory`.
=== starter
==> pod.yaml <==
apiVersion: v1
kind: Pod
metadata:
  name: worker-pod
spec:
  containers:
    - name: worker
      image: busybox:1.36
      # Add ports, command, args, and resources.limits
=== solution
==> pod.yaml <==
apiVersion: v1
kind: Pod
metadata:
  name: worker-pod
spec:
  containers:
    - name: worker
      image: busybox:1.36
      ports:
        - containerPort: 8080
      command: ["sh", "-c"]
      args: ["echo ready && sleep 3600"]
      resources:
        limits:
          cpu: "200m"
          memory: "128Mi"
=== tests
expr | Exposes containerPort 8080 | (() => { const c = $k8s.get("Pod", "worker-pod")?.spec?.containers?.[0]; return !!c && c.ports?.[0]?.containerPort === 8080; })()
expr | Sets command and args | (() => { const c = $k8s.get("Pod", "worker-pod")?.spec?.containers?.[0]; return !!c && c.command?.[0] === "sh" && c.command?.[1] === "-c" && c.args?.[0] === "echo ready && sleep 3600"; })()
expr | Sets cpu 200m and memory 128Mi limits | (() => { const lim = $k8s.get("Pod", "worker-pod")?.spec?.containers?.[0]?.resources?.limits; return !!lim && lim.cpu === "200m" && lim.memory === "128Mi"; })()

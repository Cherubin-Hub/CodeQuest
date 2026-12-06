---
title: ServiceAccounts and Kubeconfig Contexts
kind: theory_practice
xp: 10
---
=== theory
A **ServiceAccount** (`apiVersion: v1`, `kind: ServiceAccount`) provides an identity for Pods talking to the Kubernetes API.

On your workstation, **kubeconfig contexts** determine which cluster and default namespace `kubectl` targets:
- `kubectl config get-contexts` / `current-context`
- `kubectl config use-context <name>`
- `kubectl config set-context --current --namespace=<ns>`
=== task
Complete `sa.yaml` and `commands.sh`:
1. In `sa.yaml`, define `ServiceAccount` `deployer-sa` (with `apiVersion: v1`).
2. In `commands.sh`:
   - Switch context to `staging-cluster`.
   - Set the default namespace on the current context to `staging`.
   - Apply `sa.yaml` (it will land in `staging` automatically!).
   - Print `kubectl config current-context` and `kubectl get sa`.
=== hint
Use `kubectl config use-context staging-cluster`, then `kubectl config set-context --current --namespace=staging`, then `kubectl apply -f sa.yaml`.
=== starter
==> commands.sh <==
# Switch to staging-cluster, set default namespace to staging, apply sa.yaml, then verify context and sa

==> sa.yaml <==
apiVersion: v1
kind: ServiceAccount
metadata:
  # Set name: deployer-sa
=== solution
==> commands.sh <==
kubectl config use-context staging-cluster
kubectl config set-context --current --namespace=staging
kubectl apply -f sa.yaml
kubectl config current-context
kubectl get sa

==> sa.yaml <==
apiVersion: v1
kind: ServiceAccount
metadata:
  name: deployer-sa
=== tests
exitcode | Exits cleanly with 0 | 0
expr | Switches context to staging-cluster | $k8s.context() === "staging-cluster"
expr | Creates ServiceAccount deployer-sa in staging namespace | !!$k8s.get("ServiceAccount", "deployer-sa", "staging")
includes | Prints staging-cluster context | staging-cluster
includes | Lists deployer-sa in default staging namespace | deployer-sa

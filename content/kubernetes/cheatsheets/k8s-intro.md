## Pods & Manifests
- Every manifest needs four root fields: `apiVersion`, `kind`, `metadata` (`name`, `namespace`, `labels`), and `spec`.
- Separate multiple YAML manifests in one file with `---`.
- **Pod**: `apiVersion: v1`, `kind: Pod`; `spec.containers[]` sets `name`, `image`, `ports` (`containerPort`), `command`, `args`, and `resources` (`requests`/`limits`).
- **Namespace**: `apiVersion: v1`, `kind: Namespace` isolates workloads logically inside the cluster.

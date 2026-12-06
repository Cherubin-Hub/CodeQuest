## Deployments & Replicas
- **Deployment**: `apiVersion: apps/v1`, `kind: Deployment` manages a `ReplicaSet` to maintain `spec.replicas` Pods.
- `spec.selector.matchLabels` must match every key-value pair in `spec.template.metadata.labels`.
- **Rolling updates**: `spec.strategy.type: RollingUpdate` with `rollingUpdate.maxSurge` and `rollingUpdate.maxUnavailable` controls zero-downtime rollouts.
- `spec.revisionHistoryLimit` caps how many old ReplicaSets are retained for rollbacks.

## ConfigMaps & Secrets
- **ConfigMap** (`apiVersion: v1`, `data:`): stores non-sensitive key-value pairs or config files.
- **Secret** (`apiVersion: v1`, `type: Opaque`, `stringData:` or base64 `data:`): stores credentials and tokens.
- Inject all keys with `envFrom: [{ configMapRef: { name } }]` (or `secretRef`), or one key via `env[].valueFrom.configMapKeyRef` / `secretKeyRef`.
- Mount config files with `spec.volumes[].configMap` and `container.volumeMounts[]` (`mountPath`, `readOnly: true`, optional `subPath`).

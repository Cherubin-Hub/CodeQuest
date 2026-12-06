## Probes, Storage & Batch Jobs
- **Probes**: `readinessProbe` gates Service traffic; `livenessProbe` restarts hung containers (`httpGet: { path, port }`, `initialDelaySeconds`, `periodSeconds`).
- **Storage**: `PersistentVolumeClaim` (`ReadWriteOnce`, `resources.requests.storage`) attaches via `volumes[].persistentVolumeClaim.claimName`.
- **Batch**: `Job` (`apiVersion: batch/v1`, `restartPolicy: OnFailure` or `Never`) runs once to completion; `CronJob` schedules Jobs via `spec.schedule`.

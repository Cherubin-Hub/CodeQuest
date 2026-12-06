---
title: Batch Workloads With Job and CronJob
kind: theory_practice
xp: 10
---
=== theory
Deployments keep long-running services alive forever. For tasks that run to completion, Kubernetes provides `apiVersion: batch/v1`:
- **`Job`**: runs a Pod until it exits cleanly (`restartPolicy: OnFailure` or `Never`, plus `backoffLimit`).
- **`CronJob`**: spawns a `Job` on a cron schedule (`spec.schedule: "0 2 * * *"`) using `spec.jobTemplate`.
=== task
Complete `batch.yaml` with two resources separated by `---`:
1. `Job` named `db-migrate` (`backoffLimit: 3`) whose Pod template uses `restartPolicy: OnFailure` and container `migrate` (`alpine:3.19`, `command: ["sh", "-c", "echo migrated"]`).
2. `CronJob` named `nightly-backup` with `schedule: "0 2 * * *"` whose `jobTemplate` runs `restartPolicy: OnFailure` and container `backup` (`alpine:3.19`, `command: ["sh", "-c", "echo backup"]`).
=== hint
Remember to quote `"0 2 * * *"` in `schedule` so YAML parses it as a string. Both `Job` and `CronJob` use `apiVersion: batch/v1`.
=== starter
==> batch.yaml <==
apiVersion: batch/v1
kind: Job
metadata:
  name: db-migrate
spec:
  backoffLimit: 3
  template:
    spec:
      restartPolicy: OnFailure
      containers:
        - name: migrate
          image: alpine:3.19
          command: ["sh", "-c", "echo migrated"]
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-backup
spec:
  # Add schedule: "0 2 * * *" and jobTemplate
=== solution
==> batch.yaml <==
apiVersion: batch/v1
kind: Job
metadata:
  name: db-migrate
spec:
  backoffLimit: 3
  template:
    spec:
      restartPolicy: OnFailure
      containers:
        - name: migrate
          image: alpine:3.19
          command: ["sh", "-c", "echo migrated"]
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-backup
spec:
  schedule: "0 2 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: backup
              image: alpine:3.19
              command: ["sh", "-c", "echo backup"]
=== tests
expr | Job db-migrate succeeds with backoffLimit 3 | (() => { const j = $k8s.get("Job", "db-migrate"); return !!j && j.spec.backoffLimit === 3 && j.spec.template?.spec?.restartPolicy === "OnFailure" && j.status?.succeeded === 1; })()
expr | CronJob nightly-backup schedules backup at 0 2 * * * | (() => { const cj = $k8s.get("CronJob", "nightly-backup"); const ps = cj?.spec?.jobTemplate?.spec?.template?.spec; return !!cj && cj.spec.schedule === "0 2 * * *" && ps?.restartPolicy === "OnFailure" && ps?.containers?.[0]?.name === "backup" && ps?.containers?.[0]?.image === "alpine:3.19"; })()

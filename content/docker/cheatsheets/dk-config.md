## Environment, Args and Ignore Rules
- `ARG NAME=default` defines build-time variables (passed with `--build-arg NAME=val`); `ENV KEY=val` sets runtime environment variables.
- Put `.dockerignore` in your build context root to exclude files (`node_modules`, `.git`, `.env`, `*.log`) from `COPY . .`.
- `USER <name>` switches away from `root` so the container runs with least privilege.
- `HEALTHCHECK --interval=30s --timeout=5s CMD <check>` lets Docker monitor whether the containerized app is actually healthy.

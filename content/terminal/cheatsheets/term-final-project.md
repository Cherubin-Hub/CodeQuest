## Final Project: LogOps Toolkit
- Split responsibilities across focused scripts: `logops.sh` (orchestrator), `bin/collect.sh`, `bin/summarize.sh`, and `bin/package.sh`.
- Pass configuration via `export` and positional parameters (`$1`, `$2`).
- Produce clean artifacts (`dist/errors.log`, `dist/report.txt`, and `logops-bundle.tar` with `600` permissions) while exiting `0`.

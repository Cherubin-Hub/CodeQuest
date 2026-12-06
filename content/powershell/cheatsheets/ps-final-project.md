## Final Project: OpsReporter Suite
- **Config-driven**: Load `config.json` with `ConvertFrom-Json` and set environment context via `$env:OPS_ENV`.
- **Reusable pipeline function**: Classify CSV rows through a `begin / process / end` function and export to `reports/servers_status.csv`.
- **Unified summary**: Remediate stopped services, count `Select-String` log errors, and emit `reports/ops_report.json`.

## Project Reading
- **Trace the pipeline**: Follow data from source (`Get-Content`, `Import-Csv`, `Get-Service`) through each `|` stage to the sink.
- **Watch PowerShell gotchas**: `>` is file redirection (use `-gt` for greater-than); use `"$($obj.Prop)"` inside double quotes.
- **Guard boundaries**: Wrap risky file/JSON reads in `Test-Path` or `try { ... } catch { ... }` and check function `param()` defaults.

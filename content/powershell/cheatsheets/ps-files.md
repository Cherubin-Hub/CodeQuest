## Files, Content and Search
- **Browse & paths**: `Get-ChildItem -Path "src" -Filter "*.ps1" -Recurse`, `Test-Path`, `Join-Path`, `Split-Path`, and `New-Item`.
- **Read & write**: `Get-Content -Path "app.log" -Tail 5` (`-Raw` for a single string), `Set-Content` (overwrite), `Add-Content` (append).
- **Search**: `Select-String -Pattern "ERROR" -Path "logs/app.log"` returns match objects with `.LineNumber`, `.Line`, and `.Filename`.

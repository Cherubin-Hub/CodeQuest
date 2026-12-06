## JSON and CSV Pipelines
- **JSON**: `Get-Content "config.json" -Raw | ConvertFrom-Json` parses JSON into PowerShell objects; `ConvertTo-Json -Compress` serializes back.
- **CSV**: `Import-Csv "inventory.csv"` loads rows as objects (`-Delimiter ";"` supported); `Export-Csv "out.csv" -NoTypeInformation` writes CSV cleanly.
- **Combine**: Pipe `Import-Csv` through `Where-Object`, `Select-Object`, `Group-Object`, and `ConvertTo-Json` for instant ETL pipelines.

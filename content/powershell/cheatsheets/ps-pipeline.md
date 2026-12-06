## The Object Pipeline
- **Filter**: `Where-Object { $_.Status -eq "Running" }` or simplified `Where-Object Status -eq "Running"`.
- **Shape & sort**: `Select-Object -Property Name, @{Name="MB"; Expression={...}} -First 3` and `Sort-Object -Property CPU -Descending`.
- **Transform & aggregate**: `ForEach-Object { ... }`, `Group-Object Status`, and `Measure-Object -Property CPU -Sum -Average -Maximum`.

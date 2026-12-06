## Arrays, Hashtables and Custom Objects
- **Arrays & ranges**: `@(1, 2, 3)`, `1..5`, `$arr[0]`, `$arr[-1]`, `$arr.Count`, `$arr += 4`, and `-contains` / `-in`.
- **Hashtables**: `$cfg = @{ Host = "api.local"; Port = 8443 }` with lookup `$cfg["Port"]`, `$cfg.Host`, and `$cfg.ContainsKey("Port")`.
- **Custom objects**: `[pscustomobject]@{ Name = "web-01"; CPU = 42 }` creates ordered, pipeline-ready records.

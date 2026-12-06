---
title: Hashtables and Lookups
kind: theory_practice
xp: 10
---
=== theory
Hashtables store key-value pairs using `@{ key = value }` syntax (separated by newlines or semicolons):
```powershell
$config = @{ Env = "prod"; Port = 8443 }
$config.Env        # dot access
$config["Port"]    # bracket lookup
$config.ContainsKey("Env")
```
You can also inspect `$config.Count`, `$config.Keys`, and `$config.Values`.
=== task
1. Create a hashtable `$server` with keys `Host = "api.local"`, `Port = 8443`, and `TLS = $true`.
2. Store `$hasTls = $server.ContainsKey("TLS")`.
3. Output `"$($server.Host):$($server['Port']) TLS=$hasTls Keys=$($server.Count)"`.
=== hint
Remember to wrap expressions like `$($server.Host)` and `$($server['Port'])` inside `$(...)` when interpolating inside double quotes.
=== starter
# Create $server hashtable and output connection summary
$server = @{}
=== solution
$server = @{
  Host = "api.local"
  Port = 8443
  TLS = $true
}
$hasTls = $server.ContainsKey("TLS")

Write-Output "$($server.Host):$($server['Port']) TLS=$hasTls Keys=$($server.Count)"
=== tests
output | Prints formatted server summary | api.local:8443 TLS=True Keys=3
expr | $server hashtable has Host, Port, and TLS | $var("server") && $var("server").Host === "api.local" && $var("server").Port === 8443 && $var("hasTls") === true
code | Uses ContainsKey | /\.ContainsKey\b/i

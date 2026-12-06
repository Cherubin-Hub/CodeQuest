---
title: Arrays and Ranges
kind: theory_practice
xp: 10
---
=== theory
Create PowerShell arrays with `@(...)` or comma-separated values, and generate integer sequences with the range operator `..`:
```powershell
$ports = @(80, 443)
$ports += 8080
$nums = 1..5
```
Index from the front with `$ports[0]` or from the end with `$ports[-1]`. Check membership with `-contains` (`$ports -contains 443`) or `-in` (`443 -in $ports`), and read length via `.Count`.
=== task
1. Create `$ports = @(80, 443, 8080)` and append `8443` using `+=`.
2. Create `$nums = 1..5`.
3. Check `$hasHttps = $ports -contains 443`.
4. Output `"Count=$($ports.Count) Last=$($ports[-1]) Range=$($nums.Count) HTTPS=$hasHttps"`.
=== hint
Use `$ports += 8443`, `$nums = 1..5`, and `$($ports[-1])` inside double quotes.
=== starter
$ports = @(80, 443, 8080)
# Append 8443, build $nums = 1..5, check $hasHttps, and output summary
=== solution
$ports = @(80, 443, 8080)
$ports += 8443
$nums = 1..5
$hasHttps = $ports -contains 443

Write-Output "Count=$($ports.Count) Last=$($ports[-1]) Range=$($nums.Count) HTTPS=$hasHttps"
=== tests
output | Prints array count, last element, range length, and HTTPS flag | Count=4 Last=8443 Range=5 HTTPS=True
expr | $ports has 4 items and $nums has 5 | Array.isArray($var("ports")) && $var("ports").length === 4 && $var("nums").length === 5
code | Uses range operator and -contains | /\.\.[\s\S]*-contains/i

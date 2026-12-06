---
title: String Methods, Split, Join and Regex
kind: theory_practice
xp: 10
---
=== theory
PowerShell gives you both .NET string methods and dedicated string operators:
- Methods: `.Trim()`, `.ToUpper()`, `.ToLower()`, `.Replace("old", "new")`, `.Contains("x")`, `.StartsWith("x")`
- Operators: `-split ","`, `-join " | "`, `-match "regex"`, `-replace @("pattern", "replacement")`

```powershell
$clean = ("  a, b ,c  ".Trim() -split "," | ForEach-Object { $_.Trim() }) -join "-"
```
=== task
Given `$raw = "  alpha, beta , gamma  "`:
1. Trim `$raw`, split on `","`, trim each item via `ForEach-Object { $_.Trim() }`, and join with `" | "` into `$joined`.
2. Replace `"beta"` with `"BETA"` using `.Replace("beta", "BETA")` into `$final`.
3. Check `$hasBeta = $final -match "BETA"`.
4. Output `$final` and `"HasBeta=$hasBeta"`.
=== hint
Wrap the split/trim pipeline in parentheses `(...) -join " | "` so `-join` receives the full array of trimmed strings.
=== starter
$raw = "  alpha, beta , gamma  "
# Normalize $raw into $joined, replace beta with BETA into $final, check -match, and output
=== solution
$raw = "  alpha, beta , gamma  "
$joined = ($raw.Trim() -split "," | ForEach-Object { $_.Trim() }) -join " | "
$final = $joined.Replace("beta", "BETA")
$hasBeta = $final -match "BETA"

Write-Output $final
Write-Output "HasBeta=$hasBeta"
=== tests
output | Prints normalized string and match result | alpha | BETA | gamma\nHasBeta=True
expr | Computes $final and $hasBeta | $var("final") === "alpha | BETA | gamma" && $var("hasBeta") === true
code | Uses -split, -join, and -match | /-split[\s\S]*-join[\s\S]*-match/i

---
title: Recap: Release Tag Normalizer
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine string normalization, `-match`, `ForEach-Object`, `-f`, and `-join` to sanitize deployment tags.
=== task
Given `$tags = @("  v1.2.0-rc1 ", " v1.2.0-prod ", " v1.3.0-dev ", " v2.0.0-prod ")`:
1. Trim and uppercase every tag using `.Trim().ToUpper()`.
2. Keep only tags matching `"PROD|RC"` via `Where-Object { $_ -match "PROD|RC" }`.
3. Store the filtered tags in `$valid`, and format each with `"[{0}]" -f $_`.
4. Join them with `", "` into `$summary` and output `"Count=$($valid.Count) Tags=$summary"`.
=== hint
Notice inside `Where-Object { $_ -match "PROD|RC" }`, `$_` already holds the trimmed uppercase string from the previous `ForEach-Object` stage!
=== starter
$tags = @("  v1.2.0-rc1 ", " v1.2.0-prod ", " v1.3.0-dev ", " v2.0.0-prod ")
# Normalize, filter PROD|RC, format, join, and output
=== solution
$tags = @("  v1.2.0-rc1 ", " v1.2.0-prod ", " v1.3.0-dev ", " v2.0.0-prod ")
$valid = $tags |
  ForEach-Object { $_.Trim().ToUpper() } |
  Where-Object { $_ -match "PROD|RC" }

$formatted = $valid | ForEach-Object { "[{0}]" -f $_ }
$summary = $formatted -join ", "
Write-Output "Count=$($valid.Count) Tags=$summary"
=== tests
output | Prints Count=3 and formatted release tags | Count=3 Tags=[V1.2.0-RC1], [V1.2.0-PROD], [V2.0.0-PROD]
expr | $valid holds 3 normalized tags | $var("valid").length === 3 && $var("valid")[1] === "V1.2.0-PROD"
code | Uses -match, -f, and -join | /-match[\s\S]*-f[\s\S]*-join/i

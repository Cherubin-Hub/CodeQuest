---
title: Challenge: Cluster Inventory Snapshot
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine arrays, hashtables, and `[pscustomobject]` records to model structured infrastructure data cleanly.
=== task
1. Create `$cluster` as an array of 3 `[pscustomobject]` servers:
   - `Name = "api-01"`, `Region = "us-east"`, `Cores = 4`, `Active = $true`
   - `Name = "api-02"`, `Region = "us-west"`, `Cores = 8`, `Active = $true`
   - `Name = "job-01"`, `Region = "eu-central"`, `Cores = 4`, `Active = $false`
2. Create `$meta = @{ Env = "staging"; NodeCount = $cluster.Count }`.
3. Compute `$totalCores` across the 3 nodes (`16`).
4. Print `"Env=$($meta.Env) Nodes=$($meta.NodeCount) Cores=$totalCores"`, then output `$cluster`.
=== hint
You can compute `$totalCores` with a `foreach ($n in $cluster)` loop or by summing `$cluster[0].Cores + $cluster[1].Cores + $cluster[2].Cores`.
=== starter
# Build $cluster, $meta, $totalCores and print the snapshot
=== solution
$cluster = @(
  [pscustomobject]@{ Name = "api-01"; Region = "us-east"; Cores = 4; Active = $true }
  [pscustomobject]@{ Name = "api-02"; Region = "us-west"; Cores = 8; Active = $true }
  [pscustomobject]@{ Name = "job-01"; Region = "eu-central"; Cores = 4; Active = $false }
)
$meta = @{
  Env       = "staging"
  NodeCount = $cluster.Count
}
$totalCores = 0
foreach ($node in $cluster) {
  $totalCores += $node.Cores
}

Write-Output "Env=$($meta.Env) Nodes=$($meta.NodeCount) Cores=$totalCores"
$cluster
=== tests
includes | Prints metadata summary line | Env=staging Nodes=3 Cores=16
includes | Renders cluster table with job-01 | job-01
expr | Verifies $cluster, $meta, and $totalCores | $var("cluster").length === 3 && $var("meta").Env === "staging" && $var("totalCores") === 16
code | Uses [pscustomobject] | /\[pscustomobject\]/i

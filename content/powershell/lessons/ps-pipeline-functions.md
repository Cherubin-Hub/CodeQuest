---
title: Pipeline Functions with begin, process, end
kind: theory_practice
xp: 10
---
=== theory
To accept piped input, mark a parameter with `[Parameter(ValueFromPipeline=$true)]` and split the body into `begin`, `process`, and `end` blocks:
```powershell
function ConvertTo-Slug {
  param([Parameter(ValueFromPipeline=$true)]$Text)
  begin { }
  process {
    $_.Trim().ToLower().Replace(" ", "-")
  }
  end { }
}
```
`begin` runs once before the stream starts, `process` runs for every piped object (accessible via `$_`), and `end` runs once after all items finish.
=== task
1. Define `ConvertTo-Slug` with `param([Parameter(ValueFromPipeline=$true)]$Text)`, `begin {}`, `process { $_.Trim().ToLower().Replace(" ", "-") }`, and `end {}`.
2. Pipe `@(" Hello World ", " PowerShell 7 ", " Ops Tooling ")` into `ConvertTo-Slug`, save into `$slugs`, and output `$slugs`.
=== hint
Place `begin { }`, `process { ... }`, and `end { }` inside `function ConvertTo-Slug { ... }` after `param(...)`, using `$_` inside `process`.
=== starter
# Implement pipeline function ConvertTo-Slug and pipe 3 strings into it
$slugs = @()
$slugs
=== solution
function ConvertTo-Slug {
  param(
    [Parameter(ValueFromPipeline=$true)]$Text
  )
  begin { }
  process {
    $_.Trim().ToLower().Replace(" ", "-")
  }
  end { }
}

$slugs = @(" Hello World ", " PowerShell 7 ", " Ops Tooling ") | ConvertTo-Slug
$slugs
=== tests
output | Prints 3 kebab-case slugs | hello-world\npowershell-7\nops-tooling
code | Uses ValueFromPipeline and process block | /ValueFromPipeline[\s\S]*\bprocess\b/i

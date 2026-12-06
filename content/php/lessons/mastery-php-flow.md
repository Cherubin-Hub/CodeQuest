---
title: Challenge: Access Policy Evaluator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `match`, `??`, `foreach`, and strict comparisons into a clean **Access Policy Evaluator**.
=== task
Implement `describeAccess(?string $role, bool $suspended = false): string`:
1. If `$suspended` is `true`, return `"Blocked"` immediately.
2. Otherwise `match ($role ?? "guest")`:
   - `"admin"` → `"Full Access"`
   - `"editor"`, `"author"` → `"Write Access"`
   - `"viewer"` → `"Read Only"`
   - `default` → `"Guest Preview"`
3. Print results for `("admin")`, `("editor", true)`, and `(null)` on separate lines.
=== hint
Handle `if ($suspended) return "Blocked";` before `return match ($role ?? "guest") { ... };`.
=== starter
<?php
function describeAccess(?string $role, bool $suspended = false): string {
  // Implement suspended check + match($role ?? "guest")
  return "";
}

echo describeAccess("admin") . "\n";
echo describeAccess("editor", true) . "\n";
echo describeAccess(null);
=== solution
<?php
function describeAccess(?string $role, bool $suspended = false): string {
  if ($suspended) {
    return "Blocked";
  }
  return match ($role ?? "guest") {
    "admin" => "Full Access",
    "editor", "author" => "Write Access",
    "viewer" => "Read Only",
    default => "Guest Preview",
  };
}

echo describeAccess("admin") . "\n";
echo describeAccess("editor", true) . "\n";
echo describeAccess(null);
=== tests
output | Prints expected roles | Full Access\nBlocked\nGuest Preview
expr | Handles all role branches cleanly | $call("describeAccess", "author") === "Write Access" && $call("describeAccess", "viewer") === "Read Only" && $call("describeAccess", "admin", true) === "Blocked" && $call("describeAccess", null) === "Guest Preview"

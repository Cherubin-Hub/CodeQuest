---
title: Challenge: Access Gate Evaluator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine nullable strings, `?.`, `??`, `switch` expressions, and loops into a security **Access Gate Evaluator**.
=== task
Write `string EvaluateBadge(string? badge, int clearance)`:
1. Normalize `badge` safely: `var code = badge?.Trim().ToUpper() ?? "NONE";`.
2. If `code == "NONE"` or `clearance < 1`, return `"DENY"`.
3. Use a `switch` expression on `(code, clearance)` (or nested `switch` on `code` and `clearance`):
   - `"ADMIN"` with `clearance >= 3` -> `"FULL"`
   - `"ADMIN"` with `clearance < 3` -> `"LIMITED"`
   - `"STAFF"` with `clearance >= 2` -> `"STANDARD"`
   - `_` -> `"GUEST"`
4. Loop over `new string?[] { " admin ", null, "staff", "visitor" }` with `clearance = 3` (except pass `1` for `"visitor"` or test `EvaluateBadge(" admin ", 3)`, `EvaluateBadge(null, 3)`, `EvaluateBadge("staff", 2)`, `EvaluateBadge("visitor", 1)`). Store the 4 results and print them joined by `" | "`.
=== hint
A tuple `switch` expression `(code, clearance) switch { ("ADMIN", >= 3) => "FULL", ... }` makes multi-value rules crystal clear.
=== starter
string EvaluateBadge(string? badge, int clearance)
{
    // Normalize badge with ?. and ?? and evaluate access via switch expression
    return "";
}

// Evaluate the 4 sample badges and print them joined by " | "
=== solution
string EvaluateBadge(string? badge, int clearance)
{
    var code = badge?.Trim().ToUpper() ?? "NONE";
    if (code == "NONE" || clearance < 1) return "DENY";

    return (code, clearance) switch
    {
        ("ADMIN", >= 3) => "FULL",
        ("ADMIN", _) => "LIMITED",
        ("STAFF", >= 2) => "STANDARD",
        _ => "GUEST"
    };
}

var results = new[]
{
    EvaluateBadge(" admin ", 3),
    EvaluateBadge(null, 3),
    EvaluateBadge("staff", 2),
    EvaluateBadge("visitor", 1)
};
Console.WriteLine(string.Join(" | ", results));
=== tests
output | Evaluates all 4 badge cases | FULL | DENY | STANDARD | GUEST
expr | Handles edge cases correctly | $call("EvaluateBadge", "admin", 1) === "LIMITED" && $call("EvaluateBadge", "staff", 0) === "DENY"
code | Uses null-conditional, null-coalescing, and switch expression | /\?\.[\s\S]*\?\?[\s\S]*\bswitch\s*\{/

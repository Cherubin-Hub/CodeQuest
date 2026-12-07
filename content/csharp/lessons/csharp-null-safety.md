---
title: Nullable Types and Null Safety
kind: theory_practice
xp: 10
---
=== theory
Modern C# makes nullability explicit with `?` and gives you concise operators to handle `null` safely:
- `string? nickname = null;` and `int? retries = null;` allow `null` values.
- **Null-conditional** `?.` skips the member/method if the receiver is `null` and evaluates to `null`: `nickname?.Trim()?.Length`.
- **Null-coalescing** `??` supplies a fallback value: `nickname ?? "Guest"`.
- **Null-coalescing assignment** `??=` assigns only if the target is currently `null`: `nickname ??= "Guest";`.
=== task
1. Declare `string? rawTag = "  devops  ";`, `string? emptyTag = null;`, and `int? maxRetries = null;`.
2. Compute `int? len1 = rawTag?.Trim().Length;` and `int len2 = emptyTag?.Trim().Length ?? 0;`.
3. Use `??=` to set `maxRetries ??= 3;` and `emptyTag ??= "default";`.
4. Print `$"len1={len1} len2={len2} retries={maxRetries} tag={emptyTag}"`.
=== hint
Combine `?.` and `??` in one expression for `len2`: `emptyTag?.Trim().Length ?? 0`.
=== starter
string? rawTag = "  devops  ";
string? emptyTag = null;
int? maxRetries = null;

// Compute len1, len2, apply ??=, and print the summary
=== solution
string? rawTag = "  devops  ";
string? emptyTag = null;
int? maxRetries = null;

int? len1 = rawTag?.Trim().Length;
int len2 = emptyTag?.Trim().Length ?? 0;
maxRetries ??= 3;
emptyTag ??= "default";

Console.WriteLine($"len1={len1} len2={len2} retries={maxRetries} tag={emptyTag}");
=== tests
output | Prints null-safe values | len1=6 len2=0 retries=3 tag=default
expr | Applies null-conditional and coalescing operators | $var("len1") === 6 && $var("len2") === 0 && $var("maxRetries") === 3 && $var("emptyTag") === "default"
code | Uses ?., ??, and ??= | /\?\.[\s\S]*\?\?[\s\S]*\?\?=/

---
title: Strings, Interpolation, and Parsing
kind: theory_practice
xp: 10
---
=== theory
C# gives you expressive string literals and rich built-in text utilities:
- **Interpolated strings** `$"..."` embed expressions like `$"Hi {name.ToUpper()}"`.
- **Verbatim strings** `@"..."` treat backslashes literally: `@"C:\data\logs.txt"`.
- Instance helpers: `.Length`, `.Trim()`, `.ToUpper()`, `.ToLower()`, `.Contains(...)`, `.Replace(...)`, `.Split(...)`, `.Substring(...)`.
- Static helpers: `string.IsNullOrWhiteSpace(s)` checks null/empty/whitespace, and `string.Join(", ", parts)` joins sequences.
- Safe number parsing: `int.TryParse(text, out var num)` returns `true` on success without throwing, whereas `int.Parse(text)` throws `FormatException` on invalid input.
=== task
1. Given `string raw = "  alpha, beta, 42  ";` and `string path = @"C:\app\data";`:
2. Trim `raw`, split on `","`, and extract the first item uppercased (`"ALPHA"`), the second item trimmed (`"beta"`), and parse the third item trimmed with `int.TryParse(..., out var count)`.
3. Check `bool hasBlank = string.IsNullOrWhiteSpace("   ");`.
4. Join `first`, `second`, and `count` with `" | "` using `string.Join` into `var joined`, then print `$"{joined} ({path}) blank={hasBlank} len={path.Length}"`.
=== hint
Call `var parts = raw.Trim().Split(',');`, then `.Trim()` each part before calling `ToUpper()` and `int.TryParse(parts[2].Trim(), out var count)`.
=== starter
string raw = "  alpha, beta, 42  ";
string path = @"C:\app\data";

// Trim, split, parse, join, and print the formatted line
=== solution
string raw = "  alpha, beta, 42  ";
string path = @"C:\app\data";

var parts = raw.Trim().Split(',');
var first = parts[0].Trim().ToUpper();
var second = parts[1].Trim();
int.TryParse(parts[2].Trim(), out var count);
bool hasBlank = string.IsNullOrWhiteSpace("   ");
var joined = string.Join(" | ", first, second, count);

Console.WriteLine($"{joined} ({path}) blank={hasBlank} len={path.Length}");
=== tests
output | Prints parsed and joined string summary | ALPHA | beta | 42 (C:\app\data) blank=True len=11
expr | Parses count and detects blank string | $var("count") === 42 && $var("hasBlank") === true
code | Uses verbatim string, int.TryParse, and string.Join | /@"[\s\S]*int\.TryParse[\s\S]*string\.Join/

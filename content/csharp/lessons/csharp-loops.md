---
title: Loops: for, foreach, while, and do-while
kind: theory_practice
xp: 10
---
=== theory
C# supports four core loop constructs, plus `break` (exit loop) and `continue` (skip to next iteration):
- `for (int i = 1; i <= 5; i++)` for index/counter loops.
- `foreach (var item in items)` for iterating over collections or strings.
- `while (cond)` for pre-checked condition loops.
- `do { ... } while (cond);` when the body must run at least once.
=== task
1. Use a `for` loop from `1` to `10`, skipping even numbers with `continue` and stopping if `i > 7` with `break`, summing the remaining odd numbers (`1 + 3 + 5 + 7 = 16`) into `int oddSum`.
2. Use a `foreach` loop over `new[] { "go", "c#", "rust" }` to count total characters into `int charTotal`.
3. Use a `do-while` loop starting at `int runs = 0;` that increments `runs++` while `runs < 3`.
4. Print `$"odd={oddSum} chars={charTotal} runs={runs}"`.
=== hint
Inside the `for` loop: `if (i % 2 == 0) continue; if (i > 7) break; oddSum += i;`.
=== starter
int oddSum = 0;
int charTotal = 0;
int runs = 0;

// Write the for, foreach, and do-while loops

Console.WriteLine($"odd={oddSum} chars={charTotal} runs={runs}");
=== solution
int oddSum = 0;
for (int i = 1; i <= 10; i++)
{
    if (i % 2 == 0) continue;
    if (i > 7) break;
    oddSum += i;
}

int charTotal = 0;
foreach (var lang in new[] { "go", "c#", "rust" })
{
    charTotal += lang.Length;
}

int runs = 0;
do
{
    runs++;
} while (runs < 3);

Console.WriteLine($"odd={oddSum} chars={charTotal} runs={runs}");
=== tests
output | Prints loop results | odd=16 chars=8 runs=3
expr | Computes expected totals | $var("oddSum") === 16 && $var("charTotal") === 8 && $var("runs") === 3
code | Uses for, foreach, do-while, continue, and break | /\bfor\s*\([\s\S]*\bcontinue\b[\s\S]*\bbreak\b[\s\S]*\bforeach\b[\s\S]*\bdo\b/

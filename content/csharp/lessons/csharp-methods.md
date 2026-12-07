---
title: Methods, Expression Bodies, and params
kind: theory_practice
xp: 10
---
=== theory
C# methods support:
- **Expression bodies** (`=>`) for concise single-expression functions: `int Square(int x) => x * x;`
- **Default parameters** (`int step = 1`) and **named arguments** (`FormatTag("api", upper: true)`)
- **`params` arrays** to accept a variable number of arguments: `int SumAll(params int[] nums)`
=== task
1. Write an expression-bodied method `int Multiply(int a, int b = 2) => a * b;`.
2. Write `string FormatBadge(string name, string prefix = "USR", bool upper = false)` that returns `$"{prefix}:{text}"` where `text` is `upper ? name.ToUpper() : name`.
3. Write `int SumAll(params int[] numbers)` that returns the sum of all passed numbers.
4. Print `$"{Multiply(5)}|{Multiply(a: 3, b: 4)}|{FormatBadge("ada", upper: true)}|{SumAll(2, 4, 6, 8)}"`.
=== hint
Call `FormatBadge("ada", upper: true)` using the named argument `upper:` so `prefix` stays `"USR"`.
=== starter
// Define Multiply, FormatBadge, and SumAll

// Print the formatted output line
=== solution
int Multiply(int a, int b = 2) => a * b;

string FormatBadge(string name, string prefix = "USR", bool upper = false)
{
    var text = upper ? name.ToUpper() : name;
    return $"{prefix}:{text}";
}

int SumAll(params int[] numbers)
{
    int total = 0;
    foreach (var n in numbers) total += n;
    return total;
}

Console.WriteLine($"{Multiply(5)}|{Multiply(a: 3, b: 4)}|{FormatBadge("ada", upper: true)}|{SumAll(2, 4, 6, 8)}");
=== tests
output | Prints results of default, named, and params calls | 10|12|USR:ADA|20
expr | Evaluates methods with various arguments | $call("Multiply", 7) === 14 && $call("SumAll", 1, 2, 3) === 6
code | Uses expression body, named argument, and params | /=>[\s\S]*\bparams\s+int\[\][\s\S]*upper:/

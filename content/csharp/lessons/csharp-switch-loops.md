---
title: Switch Statements and Switch Expressions
kind: theory_practice
xp: 10
---
=== theory
C# provides both classic `switch` statements and modern **switch expressions** with relational patterns:
```csharp
string Grade(int score) => score switch
{
    >= 90 => "A",
    >= 80 => "B",
    >= 70 => "C",
    _ => "F"
};
```
- `switch` statements use `case ...:`, `break;`, and `default:`.
- `switch` expressions use `=>` arms, relational patterns (`>= 90`, `< 0`), combinators (`and`, `or`, `not`), and the discard `_` as the catch-all arm.
=== task
1. Write `string DayType(int day)` using a `switch` statement (`case 6: case 7:` -> `"Weekend"`, `case 1:` through `case 5:` -> `"Workday"`, `default:` -> `"Unknown"`).
2. Write `string TierLabel(int points)` using a `switch` expression:
   - `>= 1000 => "Gold"`
   - `>= 500 and < 1000 => "Silver"`
   - `>= 0 => "Bronze"`
   - `_ => "Invalid"`
3. Print `$"{DayType(6)} | {DayType(2)} | {TierLabel(1200)} | {TierLabel(750)}"`.
=== hint
Stack multiple `case` labels before a single `return` or `break;` in a `switch` statement, and use `switch { ... }` for the expression.
=== starter
string DayType(int day)
{
    // Use a switch statement
    return "";
}

string TierLabel(int points) => points switch
{
    // Complete switch expression arms
    _ => "Invalid"
};

Console.WriteLine($"{DayType(6)} | {DayType(2)} | {TierLabel(1200)} | {TierLabel(750)}");
=== solution
string DayType(int day)
{
    switch (day)
    {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
            return "Workday";
        case 6:
        case 7:
            return "Weekend";
        default:
            return "Unknown";
    }
}

string TierLabel(int points) => points switch
{
    >= 1000 => "Gold",
    >= 500 and < 1000 => "Silver",
    >= 0 => "Bronze",
    _ => "Invalid"
};

Console.WriteLine($"{DayType(6)} | {DayType(2)} | {TierLabel(1200)} | {TierLabel(750)}");
=== tests
output | Prints day types and tiers | Weekend | Workday | Gold | Silver
expr | Evaluates DayType and TierLabel correctly | $call("DayType", 8) === "Unknown" && $call("TierLabel", 100) === "Bronze" && $call("TierLabel", -5) === "Invalid"
code | Uses both switch statement and switch expression | /\bswitch\s*\([\s\S]*\bswitch\s*\{/

---
title: Enums and Numeric Values
kind: theory_practice
xp: 10
---
=== theory
An `enum` defines a closed set of named constants backed by integers:
```csharp
enum Severity
{
    Low = 1,
    Medium = 2,
    High = 3
}
```
- Cast to `int` with `(int)Severity.High` (`3`).
- Use `enum` values in `switch` expressions for exhaustive, readable branching.
=== task
1. Define `enum OrderState { Pending = 1, Shipped = 2, Delivered = 3 }`.
2. Write `string NextAction(OrderState state)` using a `switch` expression:
   - `OrderState.Pending => "Pack"`
   - `OrderState.Shipped => "Track"`
   - `OrderState.Delivered => "Archive"`
   - `_ => "Unknown"`
3. Declare `var current = OrderState.Shipped;` and `int code = (int)current;`.
4. Print `$"{current}({code})->{NextAction(current)}"`.
=== hint
Cast an enum to its underlying integer with `(int)current`.
=== starter
// Define enum OrderState and method NextAction

var current = OrderState.Shipped;
// Compute code and print summary
=== solution
enum OrderState
{
    Pending = 1,
    Shipped = 2,
    Delivered = 3
}

string NextAction(OrderState state) => state switch
{
    OrderState.Pending => "Pack",
    OrderState.Shipped => "Track",
    OrderState.Delivered => "Archive",
    _ => "Unknown"
};

var current = OrderState.Shipped;
int code = (int)current;
Console.WriteLine($"{current}({code})->{NextAction(current)}");
=== tests
output | Prints enum name, integer code, and next action | Shipped(2)->Track
expr | Casts enum and maps states | $var("code") === 2 && $call("NextAction", $var("current")) === "Track"
code | Uses enum with switch expression and (int) cast | /\benum\s+OrderState\b[\s\S]*\bswitch\s*\{[\s\S]*\(int\)/

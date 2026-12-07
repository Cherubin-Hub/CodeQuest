---
title: Types, var, const, and Division
kind: theory_practice
xp: 10
---
=== theory
C# is statically typed with rich primitive types and clean `var` type inference:
- `int` (whole numbers), `double` (floating-point), `decimal` (`m` suffix, exact base-10 for money), `bool` (`true`/`false`), `char` (`'A'`), `string` (`"text"`).
- `var` lets the compiler infer the static type from the initializer (`var count = 5;`).
- `const` declares a compile-time constant (`const double TaxRate = 0.08;`).
- Watch out for **integer division**: when both operands are `int`, `7 / 2` evaluates to `3`. Use `7.0 / 2` or `(double)a / b` when you want `3.5`.
=== task
1. Declare `const int MaxSeats = 20;` and `var booked = 7;`.
2. Declare `decimal ticketPrice = 12.50m;`, `char tier = 'A';`, and `bool isOpen = true;`.
3. Compute integer division `int wholeRatio = MaxSeats / booked;` and floating-point division `double exactRatio = (double)MaxSeats / booked;`.
4. Print `$"{tier}:{isOpen} whole={wholeRatio} exact={exactRatio:F2} total={booked * ticketPrice}"`.
=== hint
Remember `bool` prints as `True` or `False` in C#, and `{exactRatio:F2}` formats `exactRatio` to 2 decimal places (`2.86`).
=== starter
const int MaxSeats = 20;
var booked = 7;

// Declare ticketPrice (decimal), tier (char), isOpen (bool), wholeRatio, exactRatio, and print summary
=== solution
const int MaxSeats = 20;
var booked = 7;
decimal ticketPrice = 12.50m;
char tier = 'A';
bool isOpen = true;
int wholeRatio = MaxSeats / booked;
double exactRatio = (double)MaxSeats / booked;

Console.WriteLine($"{tier}:{isOpen} whole={wholeRatio} exact={exactRatio:F2} total={booked * ticketPrice}");
=== tests
output | Prints formatted types and division | A:True whole=2 exact=2.86 total=87.5
expr | Computes integer and double division accurately | $var("wholeRatio") === 2 && Math.abs($var("exactRatio") - 20 / 7) < 0.0001
code | Uses const, decimal m suffix, and cast | /\bconst\s+int\b[\s\S]*12\.50m[\s\S]*\(double\)/

---
title: Pattern Matching with is and switch
kind: theory_practice
xp: 10
---
=== theory
C# **pattern matching** checks types, nullability, and properties cleanly while binding typed variables inline:
- Null check: `if (input is not null)`
- Type pattern: `if (shape is Circle c)` binds `c` as `Circle`
- Switch expression over types & properties:
  ```csharp
  double Area(IShape shape) => shape switch
  {
      Circle c => 3.14 * c.Radius * c.Radius,
      Rect { Width: > 0, Height: > 0 } r => r.Width * r.Height,
      _ => 0
  };
  ```
=== task
1. Define `interface IShape { }` and two records: `record Circle(double Radius) : IShape;` and `record Rect(double Width, double Height) : IShape;`.
2. Write `double CalcArea(IShape? shape)` using a `switch` expression:
   - `Circle c => Math.Round(3.14 * c.Radius * c.Radius, 2)`
   - `Rect r => r.Width * r.Height`
   - `null => 0`
   - `_ => 0`
3. Also write `string Describe(object obj)`: if `obj is Circle c`, return `$"Circle r={c.Radius}"`; else if `obj is string s`, return `$"Text({s.Length})"`; else return `"Other"`.
4. Print `$"{CalcArea(new Circle(2))}|{CalcArea(new Rect(3, 5))}|{CalcArea(null)}|{Describe("hi")}"`.
=== hint
Use `is` type patterns inside `Describe` and type patterns inside the `switch` expression in `CalcArea`.
=== starter
using System;

interface IShape { }
record Circle(double Radius) : IShape;
record Rect(double Width, double Height) : IShape;

// Implement CalcArea and Describe using pattern matching

Console.WriteLine($"{CalcArea(new Circle(2))}|{CalcArea(new Rect(3, 5))}|{CalcArea(null)}|{Describe("hi")}");
=== solution
using System;

interface IShape { }
record Circle(double Radius) : IShape;
record Rect(double Width, double Height) : IShape;

double CalcArea(IShape? shape) => shape switch
{
    Circle c => Math.Round(3.14 * c.Radius * c.Radius, 2),
    Rect r => r.Width * r.Height,
    null => 0,
    _ => 0
};

string Describe(object obj)
{
    if (obj is Circle c) return $"Circle r={c.Radius}";
    if (obj is string s) return $"Text({s.Length})";
    return "Other";
}

Console.WriteLine($"{CalcArea(new Circle(2))}|{CalcArea(new Rect(3, 5))}|{CalcArea(null)}|{Describe("hi")}");
=== tests
output | Prints pattern-matched areas and description | 12.56|15|0|Text(2)
expr | Matches Circle, Rect, null, and string | $call("CalcArea", null) === 0 && $call("Describe", "code") === "Text(4)"
code | Uses type switch expression and is pattern | /\bswitch\s*\{[\s\S]*Circle\s+c\s*=>[\s\S]*\bis\s+Circle\s+c/

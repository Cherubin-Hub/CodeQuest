---
title: Records, with Expressions, and Structs
kind: theory_practice
xp: 10
---
=== theory
C# offers two specialized types for data modeling:
- **`record`**: reference type with **value-based equality** (`==`), readable `ToString()`, and non-destructive `with` copies:
  ```csharp
  record User(string Name, int Age);
  var u1 = new User("Alice", 30);
  var u2 = u1 with { Age = 31 };
  ```
- **`struct`**: lightweight **value type** that copies its fields when assigned to another variable:
  ```csharp
  struct Point
  {
      public int X;
      public int Y;
      public Point(int x, int y) { X = x; Y = y; }
  }
  ```
=== task
1. Define positional `record User(string Name, int Age);`.
2. Create `var u1 = new User("Alice", 30);`, `var u2 = u1 with { Age = 31 };`, and `var u3 = new User("Alice", 30);`.
3. Check `bool sameValue = u1 == u3;`.
4. Define `struct GridPoint` with `public int X;`, `public int Y;`, and constructor `public GridPoint(int x, int y)`.
5. Create `var p1 = new GridPoint(2, 5);`, assign `var p2 = p1;`, set `p2.X = 99;`.
6. Print `$"{u1} | {u2} | eq={sameValue} | p1={p1.X},{p1.Y} p2={p2.X},{p2.Y}"`.
=== hint
Because `GridPoint` is a `struct`, mutating `p2.X = 99` leaves `p1.X` as `2`.
=== starter
// Define record User and struct GridPoint

// Create u1, u2 (using with), u3, p1, p2, and print the formatted line
=== solution
record User(string Name, int Age);

struct GridPoint
{
    public int X;
    public int Y;

    public GridPoint(int x, int y)
    {
        X = x;
        Y = y;
    }
}

var u1 = new User("Alice", 30);
var u2 = u1 with { Age = 31 };
var u3 = new User("Alice", 30);
bool sameValue = u1 == u3;

var p1 = new GridPoint(2, 5);
var p2 = p1;
p2.X = 99;

Console.WriteLine($"{u1} | {u2} | eq={sameValue} | p1={p1.X},{p1.Y} p2={p2.X},{p2.Y}");
=== tests
output | Prints record ToString, equality, and struct copy semantics | User { Name = Alice, Age = 30 } | User { Name = Alice, Age = 31 } | eq=True | p1=2,5 p2=99,5
expr | Preserves value equality on records and value copy on structs | $var("sameValue") === true && $var("p1").X === 2 && $var("p2").X === 99 && $var("u2").Age === 31
code | Uses record, struct, and with expression | /\brecord\s+User\b[\s\S]*\bstruct\s+GridPoint\b[\s\S]*\bwith\s*\{/

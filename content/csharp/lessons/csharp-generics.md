---
title: Generics: Classes and Methods
kind: theory_practice
xp: 10
---
=== theory
**Generics** (`<T>`) let you write reusable, type-safe classes and methods without duplicating code for every type:
```csharp
class Box<T>
{
    public T Value { get; }
    public Box(T value) { Value = value; }
}

T PickFirst<T>(List<T> items, T fallback) => items.Count > 0 ? items[0] : fallback;
```
You can also constrain type parameters with `where T : class` or `where T : IEntity`.
=== task
1. Define `class ResultBox<T>`:
   - `public bool Ok { get; }`
   - `public T? Value { get; }`
   - `public ResultBox(bool ok, T? value)`
   - `public T OrElse(T fallback) => Ok && Value != null ? Value : fallback;`
2. Write a generic method `T FirstOrFallback<T>(List<T> items, T fallback)` returning `items.Count > 0 ? items[0] : fallback`.
3. Create `var numBox = new ResultBox<int>(true, 42);` and `var emptyBox = new ResultBox<string>(false, null);`.
4. Call `var pick = FirstOrFallback(new List<string>(), "none");`.
5. Print `$"{numBox.OrElse(0)}|{emptyBox.OrElse("fallback")}|{pick}"`.
=== hint
Notice `ResultBox<T>` works identically for `int` (`numBox`) and `string` (`emptyBox`)!
=== starter
using System.Collections.Generic;

// Define generic ResultBox<T> and FirstOrFallback<T>

// Test with int and string, then print the formatted result
=== solution
using System.Collections.Generic;

class ResultBox<T>
{
    public bool Ok { get; }
    public T? Value { get; }

    public ResultBox(bool ok, T? value)
    {
        Ok = ok;
        Value = value;
    }

    public T OrElse(T fallback) => Ok && Value != null ? Value : fallback;
}

T FirstOrFallback<T>(List<T> items, T fallback) => items.Count > 0 ? items[0] : fallback;

var numBox = new ResultBox<int>(true, 42);
var emptyBox = new ResultBox<string>(false, null);
var pick = FirstOrFallback(new List<string>(), "none");

Console.WriteLine($"{numBox.OrElse(0)}|{emptyBox.OrElse("fallback")}|{pick}");
=== tests
output | Prints generic box and method results | 42|fallback|none
expr | Evaluates generic class and method | $var("pick") === "none" && $var("numBox").Value === 42
code | Uses generic <T> on both class and method | /\bclass\s+ResultBox<T>[\s\S]*FirstOrFallback<T>/

---
title: LINQ: Where, Select & FirstOrDefault
kind: theory_practice
xp: 10
---
=== theory
**LINQ** gives C# expressive, SQL-like query methods on every `List<T>` or `DbSet<T>`:
- `.Where(x => x.Active)` filters matching items
- `.Select(x => x.Title)` maps/projects fields
- `.FirstOrDefault(x => x.Id == 2)` returns the first match or `null`
=== task
Given `users` of `record Person(int Id, string Name, bool Active)`:
1. Filter active names into `var activeNames = users.Where(u => u.Active).Select(u => u.Name).ToList();`.
2. Find `var lin = users.FirstOrDefault(u => u.Name == "Lin");`.
3. Print `string.Join(", ", activeNames)` on line 1 and `lin?.Name ?? "none"` on line 2.
=== hint
Remember to call `.ToList()` at the end of `.Where(...).Select(...)` when building a concrete `List<string>`.
=== starter
public record Person(int Id, string Name, bool Active);

var users = new List<Person> {
  new Person(1, "Ada", true),
  new Person(2, "Lin", false),
  new Person(3, "Sam", true),
};

// Compute activeNames and lin, then print
=== solution
public record Person(int Id, string Name, bool Active);

var users = new List<Person> {
  new Person(1, "Ada", true),
  new Person(2, "Lin", false),
  new Person(3, "Sam", true),
};

var activeNames = users.Where(u => u.Active).Select(u => u.Name).ToList();
var lin = users.FirstOrDefault(u => u.Name == "Lin");

Console.WriteLine(string.Join(", ", activeNames));
Console.WriteLine(lin?.Name ?? "none");
=== tests
output | Prints Ada, Sam and Lin | Ada, Sam\nLin
expr | activeNames contains only Ada and Sam | JSON.stringify($var("activeNames")) === '["Ada","Sam"]'

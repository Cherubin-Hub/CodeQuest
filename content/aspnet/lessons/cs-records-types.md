---
title: Records, Enums & with Expressions
kind: theory_practice
xp: 10
---
=== theory
ASP.NET Core uses C# `record` types heavily for concise DTOs and models, paired with `with` expressions for non-destructive updates:
```csharp
public record TodoItem(int Id, string Title, bool Done = false);
var doneItem = item with { Done = true };
```
=== task
1. Define `enum Role { Viewer, Editor, Admin }` and `public record UserDto(int Id, string Name, Role Role = Role.Viewer);`.
2. Create `var u = new UserDto(1, "Ada");` and `var promoted = u with { Role = Role.Admin };`.
3. Print `$"{u.Name}: {u.Role}"` on line 1 and `$"{promoted.Name}: {promoted.Role}"` on line 2.
=== hint
Notice `u` remains `Viewer` while `promoted` has `Role = Role.Admin`!
=== starter
enum Role { Viewer, Editor, Admin }
// Define UserDto record, create u and promoted with Role.Admin, then print both
=== solution
enum Role { Viewer, Editor, Admin }
public record UserDto(int Id, string Name, Role Role = Role.Viewer);

var u = new UserDto(1, "Ada");
var promoted = u with { Role = Role.Admin };

Console.WriteLine($"{u.Name}: {u.Role}");
Console.WriteLine($"{promoted.Name}: {promoted.Role}");
=== tests
output | Prints original Viewer and promoted Admin | Ada: Viewer\nAda: Admin
code | Uses record and with expression | /\brecord\s+UserDto[\s\S]*\bwith\s*\{/
expr | Original u stays immutable with Viewer role | $var("u").Role === "Viewer" && $var("promoted").Role === "Admin"

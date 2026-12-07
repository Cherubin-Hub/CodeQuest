---
title: Static Members and Static Classes
kind: theory_practice
xp: 10
---
=== theory
Members marked `static` belong to the **type itself**, shared across all instances:
- `public static int CreatedCount { get; private set; }` tracks instances across calls.
- A `static class` (like `Math` or a custom `IdGenerator`) holds only `static` members and cannot be instantiated.
=== task
1. Define `static class SlugHelper` with `public static string Normalize(string text) => text.Trim().ToLower().Replace(" ", "-");`.
2. Define `class Ticket`:
   - `public static int TotalCreated = 0;`
   - `public int Id { get; }` and `public string Slug { get; }`
   - Constructor `public Ticket(string title)` that increments `TotalCreated++`, assigns `Id = TotalCreated`, and sets `Slug = SlugHelper.Normalize(title)`.
3. Create `var t1 = new Ticket("  Fix Bug ");` and `var t2 = new Ticket("Add Tests");`.
4. Print `$"count={Ticket.TotalCreated} t1={t1.Id}:{t1.Slug} t2={t2.Id}:{t2.Slug}"`.
=== hint
Access `TotalCreated` via `Ticket.TotalCreated` and call `SlugHelper.Normalize(title)` inside the `Ticket` constructor.
=== starter
// Define static class SlugHelper and class Ticket

// Create t1 and t2, then print Ticket.TotalCreated and both tickets
=== solution
static class SlugHelper
{
    public static string Normalize(string text) => text.Trim().ToLower().Replace(" ", "-");
}

class Ticket
{
    public static int TotalCreated = 0;
    public int Id { get; }
    public string Slug { get; }

    public Ticket(string title)
    {
        TotalCreated++;
        Id = TotalCreated;
        Slug = SlugHelper.Normalize(title);
    }
}

var t1 = new Ticket("  Fix Bug ");
var t2 = new Ticket("Add Tests");

Console.WriteLine($"count={Ticket.TotalCreated} t1={t1.Id}:{t1.Slug} t2={t2.Id}:{t2.Slug}");
=== tests
output | Prints static counter and normalized slugs | count=2 t1=1:fix-bug t2=2:add-tests
expr | Increments static counter across instances | $var("t1").Id === 1 && $var("t2").Id === 2 && $var("t1").Slug === "fix-bug"
code | Uses static class and static counter | /\bstatic\s+class\s+SlugHelper\b[\s\S]*\bstatic\s+int\s+TotalCreated\b/

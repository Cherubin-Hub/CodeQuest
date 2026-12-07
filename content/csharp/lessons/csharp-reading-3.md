---
title: Reading a Generic Repository
kind: theory_practice
xp: 10
---
=== theory
Larger C# apps combine an interface constraint (`IEntity`), a generic `Repository<T>`, and a `Program.cs` entry point across three files.
=== task
Read `Entities.cs` and `Repository.cs`, then complete `Program.cs`:
1. Create `var repo = new Repository<Member>();`.
2. Add `new Member(1, "Ada", true)`, `new Member(2, "Bob", false)`, and `new Member(3, "Cleo", true)` via `repo.Save(...)`.
3. Find `var found = repo.FindById(2);` and `var activeNames = repo.All().Where(m => m.Active).Select(m => m.Name).ToList();`.
4. Print `$"Found={found?.Name} Active={string.Join(",", activeNames)}"`.
=== hint
`Repository<T>` exposes `.Save(T item)`, `.FindById(int id)`, and `.All()`.
=== starter
==> Entities.cs <==
public interface IEntity
{
    int Id { get; }
}

public record Member(int Id, string Name, bool Active) : IEntity;

==> Repository.cs <==
using System.Collections.Generic;
using System.Linq;

public class Repository<T> where T : IEntity
{
    private readonly List<T> _items = new();

    public void Save(T item) => _items.Add(item);

    public T? FindById(int id) => _items.FirstOrDefault(x => x.Id == id);

    public List<T> All() => _items.ToList();
}

==> Program.cs <==
using System;
using System.Linq;

var repo = new Repository<Member>();
// Save 3 members, find id 2, filter Active names, and print
=== solution
==> Entities.cs <==
public interface IEntity
{
    int Id { get; }
}

public record Member(int Id, string Name, bool Active) : IEntity;

==> Repository.cs <==
using System.Collections.Generic;
using System.Linq;

public class Repository<T> where T : IEntity
{
    private readonly List<T> _items = new();

    public void Save(T item) => _items.Add(item);

    public T? FindById(int id) => _items.FirstOrDefault(x => x.Id == id);

    public List<T> All() => _items.ToList();
}

==> Program.cs <==
using System;
using System.Linq;

var repo = new Repository<Member>();
repo.Save(new Member(1, "Ada", true));
repo.Save(new Member(2, "Bob", false));
repo.Save(new Member(3, "Cleo", true));

var found = repo.FindById(2);
var activeNames = repo.All().Where(m => m.Active).Select(m => m.Name).ToList();
Console.WriteLine($"Found={found?.Name} Active={string.Join(",", activeNames)}");
=== tests
output | Prints found member and active names | Found=Bob Active=Ada,Cleo
expr | Queries Repository<Member> accurately | $var("found").Name === "Bob" && $var("activeNames").join(",") === "Ada,Cleo"
code | Uses Repository<Member>, FindById, and LINQ | /Repository<Member>[\s\S]*\.FindById\([\s\S]*\.Where\(/

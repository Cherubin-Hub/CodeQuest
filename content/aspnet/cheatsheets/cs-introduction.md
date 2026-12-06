## C# Essentials for .NET
- Top-level statements run directly inside `Program.cs`.
- Print with `Console.WriteLine($"Hello {name}");` using string interpolation (`$"..."`).
- Modern C# models immutable DTOs concisely with `record`:
  ```csharp
  public record Todo(int Id, string Title, bool Done = false);
  ```
- Copy a record with changes using `with`: `var updated = todo with { Done = true };`.

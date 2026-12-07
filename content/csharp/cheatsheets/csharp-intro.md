## Introduction to C#
- Top-level statements in `Program.cs` execute directly, or wrap code inside `class Program { static void Main(string[] args) { ... } }`.
- Print lines with `Console.WriteLine(...)` and inline text with `Console.Write(...)`; statements end with `;`.
- Types: `int`, `double`, `decimal` (`19.99m`), `bool` (`True`/`False` when printed), `char` (`'A'`), `string`, `var` (type inference), and `const`.
- Integer division (`5 / 2 == 2`) truncates when both operands are integers; use `5.0 / 2` or `(double)a / b` for decimal division.
- Interpolate strings with `$"Hello {name}"` and keep backslashes literal with verbatim strings `@"C:\logs\app.log"`.
- Common string helpers: `.Length`, `.Trim()`, `.ToUpper()`, `.ToLower()`, `.Contains(...)`, `.Replace(...)`, `.Split(...)`, `.Substring(...)`, `string.IsNullOrWhiteSpace(...)`, `string.Join(...)`, `int.TryParse(...)`.

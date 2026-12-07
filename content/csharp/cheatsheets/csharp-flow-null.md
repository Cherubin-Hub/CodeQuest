## Control Flow and Null Safety
- Branch with `if` / `else if` / `else`, or inline with the ternary operator `cond ? a : b`.
- `switch` statements use `case ...:` with `break;` and `default:`.
- `switch` expressions map patterns directly: `score switch { >= 90 => "A", >= 80 => "B", _ => "C" }`.
- Loops: `for (int i = 0; i < n; i++)`, `foreach (var item in items)`, `while (cond)`, and `do { ... } while (cond);` with `break` and `continue`.
- Nullable types (`string?`, `int?`) work safely with `?.` (null-conditional), `??` (null-coalescing), and `??=` (assign if null).

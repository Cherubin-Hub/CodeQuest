## Interfaces, Enums, Generics, and Patterns
- `interface ISummarizable { string Summary(); }` defines a contract that any `class`, `record`, or `struct` can implement.
- `enum Priority { Low = 1, Medium = 2, High = 3 }` models fixed named constants cleanly.
- Generic classes (`class Box<T>`) and generic methods (`T FirstOrNew<T>(...)`) reuse logic across types safely.
- Pattern matching checks types and binds variables inline: `if (shape is Circle c)` or `shape switch { Circle c => ..., _ => ... }`.

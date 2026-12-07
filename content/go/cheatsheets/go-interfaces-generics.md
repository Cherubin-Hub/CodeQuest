## Interfaces, Type Assertions, and Generics
- Interfaces define behavior (`type Summarizer interface { Summary() string }`) and are satisfied **implicitly** — no `implements` keyword.
- Use `any` (alias for `interface{}`) to accept values of any type.
- Safely inspect an `any` / interface value with comma-ok type assertion `v, ok := x.(User)` or a type switch `switch v := x.(type) { case int: ... }`.
- Write reusable Go 1.18+ generic functions (`func FirstOr[T any](items []T, fallback T) T`) and generic structs (`type Stack[T any] struct`).

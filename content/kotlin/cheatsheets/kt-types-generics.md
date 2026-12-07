## Interfaces, Enums, Sealed Classes, and Generics
- `interface` defines contracts and can include default method implementations.
- `enum class` models a fixed set of constants with optional properties, methods, and `.entries` / `.valueOf(...)`.
- `sealed class` restricts subclasses to a closed hierarchy so `when` can cover every state cleanly.
- Generics (`class Box<T>`, `fun <T> firstOrDefault(...)`) write reusable, type-safe code across any type.

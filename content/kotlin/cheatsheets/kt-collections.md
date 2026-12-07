## Collections and Pairs
- Lists: `listOf(1, 2, 3)` (read-only) and `mutableListOf(...)` (`.add`, `.removeAt`, `.getOrNull`).
- Sets: `setOf(...)` and `mutableSetOf(...)` store unique values.
- Maps: `mapOf("a" to 1, "b" to 2)` and `mutableMapOf(...)` using the infix `to` helper; read safely with `map["a"]` or `map.getOrDefault("a", 0)`.
- `Pair(a, b)` and `Triple(a, b, c)` group values without defining a new class.
- Destructuring unpacks pairs, map entries, and `.withIndex()`: `for ((k, v) in map)`.

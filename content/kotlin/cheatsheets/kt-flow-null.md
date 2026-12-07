## Control Flow and Null Safety
- `if (cond) a else b` is an expression that returns a value.
- Ranges: `1..5` (inclusive), `1 until 5` / `1..<5` (half-open), `5 downTo 1 step 2`.
- `when` replaces `switch` and supports values, comma lists (`1, 2 ->`), `in` ranges, `is` type checks, and subjectless conditions.
- Nullable types end with `?` (e.g. `String?`).
- Safe call `name?.length` returns `null` if `name` is `null`; Elvis `name ?: "Guest"` supplies a fallback.
- Use `is` / `!is` for type checks with smart casts, and `as?` for safe casts.

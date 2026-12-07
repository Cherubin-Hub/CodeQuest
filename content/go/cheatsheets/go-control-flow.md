## Control Flow in Go
- `if` conditions have no parentheses and can include an init statement: `if n := len(s); n > 0 { ... }`.
- `switch` breaks automatically after each matched `case` — no `break` needed!
- Combine multiple cases with commas (`case "sat", "sun":`) or omit the tag (`switch { case x > 0: ... }`) for clean multi-branch logic.
- Go has only one loop keyword, `for`:
  - 3-clause: `for i := 0; i < n; i++ { ... }`
  - Condition-only: `for count < 5 { ... }`
  - Infinite: `for { ... break ... }`
- Use `break` to exit early and `continue` to skip to the next iteration.

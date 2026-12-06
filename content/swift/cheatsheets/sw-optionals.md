## Control Flow and Optionals
- Conditions do not need parentheses: `if score >= 90 { ... } else { ... }`.
- Closed ranges `1...5` include the upper bound; half-open ranges `1..<5` stop just before it.
- `switch` matches values, ranges (`case 80..<90:`), and multiple patterns (`case "a", "b":`) without needing `break`.
- Optionals (`String?`) hold either a value or `nil`. Unwrap safely with `if let x = opt`, `guard let x = opt else { return ... }`, `??` (nil coalescing), and `?.` (optional chaining).
- Avoid force-unwrapping (`!`) unless you are certain the value is not `nil`.

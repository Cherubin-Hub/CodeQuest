## Control Flow and Loops
- **Truthiness**: ONLY `nil` and `false` are falsy — `0` and `""` are **truthy** in Ruby!
- Conditionals: `if ... elsif ... else ... end`, `unless ... else ... end`, ternary `cond ? a : b`.
- Postfix modifiers keep guards concise: `return x if cond`, `next if skip?`.
- Ranges: `1..5` includes `5`; `1...5` excludes `5`. Convert with `.to_a` or check `.include?(3)`.
- `case` / `when` / `else` / `end` matches values, comma lists (`when 1, 2`), and ranges (`when 90..100`).
- Loops: `while`, `until`, `for x in iter`, `n.times { |i| ... }`, plus `break` and `next`.

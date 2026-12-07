## Introduction to Ruby
- Print a line with `puts`, inline text with `print`, and debug-inspect with `p`.
- Local variables use `snake_case`; constants use `UPPER_CASE`.
- `nil`, `true`, and `false` are built-in literals.
- Integer division truncates: `5 / 2 == 2`, while `5.0 / 2 == 2.5`; use `**` for exponents (`2 ** 3 == 8`).
- Double-quoted strings `"..."` support `#{expr}` interpolation; single-quoted `'...'` strings are literal.
- Common string methods: `.length`/`.size`, `.strip`, `.upcase`, `.downcase`, `.capitalize`, `.split`, `.include?`, `.gsub`, `.empty?`, `.start_with?`, `.end_with?`.
- Symbols like `:active` are lightweight, immutable identifiers; convert with `.to_sym`, `.to_s`, `.to_i`, `.to_f`.

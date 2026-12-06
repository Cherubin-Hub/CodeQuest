## Project Reading
- In multi-file Swift codebases, inspect model files (`Models.swift`) before tracing `main.swift`.
- Check whether types are `struct` (value copies) or `class` (shared references) before mutating state.
- Follow `guard let`, `throws`, and `protocol` contracts to spot missing validations or edge cases quickly.

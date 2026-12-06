## Functions and Closures
- Parameters can have external labels and internal names: `func move(from start: String, to end: String)`.
- Use `_` to omit an external label (`func add(_ a: Int, _ b: Int)`), and `= value` for defaults.
- Closures are inline functions `{ x in x * 2 }` or shorthand `{ $0 * 2 }`.
- When a closure is the last argument, write it as a trailing closure: `nums.filter { $0 > 10 }`.
- Combine `.filter`, `.map`, `.compactMap`, `.reduce`, `.sorted`, and `.forEach` for expressive data pipelines.

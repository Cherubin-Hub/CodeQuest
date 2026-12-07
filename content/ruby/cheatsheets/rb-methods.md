## Methods, Yield, and Lambdas
- Define methods with `def name(a, b = 1, key: "v") ... end` — the last evaluated expression is implicitly returned.
- Predicate methods end in `?` (return boolean); bang methods end in `!` (mutate or raise).
- `yield` invokes a passed block; check `block_given?` first to make blocks optional.
- Create lambdas with `->(x) { x * 2 }` and invoke them via `.call(5)`.
- Pass a lambda as a block to any method using `&my_lambda`.

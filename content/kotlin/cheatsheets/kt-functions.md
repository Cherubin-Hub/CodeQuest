## Functions and Lambdas
- Declare functions with `fun name(param: Type = default): ReturnType` or single-expression `fun add(a: Int, b: Int) = a + b`.
- Call arguments by name in any order: `formatTag(label = "API", urgent = true)`.
- Lambdas use `{ a, b -> a + b }`; single-parameter lambdas can use implicit `it`, and trailing lambdas sit outside `()`: `nums.filter { it > 0 }`.
- Core collection pipelines: `.filter`, `.map`, `.fold`, `.reduce`, `.groupBy`, `.sortedBy`, `.joinToString`.
- Extension functions add methods to existing types: `fun String.shout() = this.uppercase() + "!"`.
- Scope functions: `.let` (`it` -> result), `.also` (`it` -> object), `.apply` (`this` -> object), `.run` (`this` -> result).

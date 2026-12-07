## Methods, Lambdas, Streams & Optional
- Declare helper methods as `static ReturnType name(Params)` inside `Main` (or another class).
- **Overloading**: multiple methods with the same name and different parameter counts or types.
- **Lambdas**: `x -> x * 2` or `(a, b) -> a + b`; method references like `String::toUpperCase` or `System.out::println`.
- **Streams**: `list.stream().filter(...).map(...).sorted(...).toList()`, `.count()`, `.reduce(...)`, `.collect(Collectors.joining(", "))`.
- **Optional**: `Optional.of(val)`, `Optional.ofNullable(val)`, `Optional.empty()`, `.isPresent()`, `.orElse(fallback)`, `.map(fn)`.
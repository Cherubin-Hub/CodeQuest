## Functions & Closures
- **Arrow syntax**: Single-expression functions use `=>`: `int square(int x) => x * x;`.
- **Optional positional**: `String greet(String name, [String prefix = 'Hi'])`.
- **Named parameters**: `{required String host, int port = 8080}` — clear and order-independent at call sites.
- **First-class functions & closures**: Pass `(n) => n * 2` or `(acc, n) => acc + n` directly to collection methods.
- **Iterable transforms**:
  - `.where((x) => ...)` filters elements.
  - `.map((x) => ...)` transforms elements.
  - `.fold(init, (acc, x) => ...)` reduces with an initial value; `.any(...)` / `.every(...)` test predicates.

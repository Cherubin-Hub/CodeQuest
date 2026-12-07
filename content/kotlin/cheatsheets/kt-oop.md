## Classes, Data Classes, and Objects
- Primary constructors declare properties directly: `class User(val name: String, var role: String = "member")`.
- Use `init { ... }` for setup and validation when an instance is created.
- `data class` auto-generates structural `equals()` (`==`), `toString()`, `.copy(...)`, and destructuring (`component1()`, `component2()`...).
- Classes are `final` by default — mark a parent `open class` and overridable members `open fun` / `override fun`.
- Define computed properties with `val summary: String get() = ...`.
- `object` declares a singleton; `companion object` holds class-level constants and factory methods.

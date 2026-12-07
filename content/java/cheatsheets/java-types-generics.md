## Interfaces, Enums, Records & Generics
- `interface` defines a contract (`implements I1, I2`) and can provide `default` method implementations.
- `enum` constants can carry constructor fields & methods, plus `.values()`, `.valueOf("NAME")`, `.name()`, `.ordinal()`.
- Java 16+ `record Point(int x, int y)` auto-generates `final` fields, canonical constructor, `x()`/`y()` accessors, `equals`, and `toString`.
- **Generics**: `class Box<T>` and `static <T> T first(List<T> list)` keep containers and algorithms type-safe.
## Classes, Structs, and Records
- Classes combine state and behavior with constructors (`this(...)`), auto-properties (`{ get; set; }`, `{ get; private set; }`), and computed properties (`=>`).
- `struct` defines a lightweight value type that copies on assignment.
- `record User(string Name, int Age);` gives value-based `==` equality, clean `ToString()`, and non-destructive `with` copies: `u with { Age = 31 }`.
- Inheritance uses `virtual` on base methods, `override` on subclasses, `base(...)` for constructors, and `abstract class` for shared contracts.
- `static` members belong to the type itself (`Counter.Total`), not individual instances.

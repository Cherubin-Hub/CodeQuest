## Structs, Classes and Properties
- `struct` is a **value type** (copied on assignment) with an automatic memberwise initializer.
- Methods that modify a struct's stored properties must be marked `mutating func`.
- `class` is a **reference type** (variables share the same instance) supporting `init`, inheritance (`class Child: Parent`), and `override func`.
- Computed properties (`var area: Double { return width * height }`) compute values on read; `static` defines type-level members.

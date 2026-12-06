## Object-Oriented Dart
- **Classes & initializing formals**:
  ```dart
  class User {
    final String name;
    User(this.name);
  }
  ```
- **Named constructors & initializer lists**: `Point.origin() : x = 0, y = 0;`
- **Getters & setters**: `double get area => width * height;` and `set width(double v) { ... }`.
- **Inheritance & Mixins**: `class Admin extends User with Auditable { ... }`; override methods with `@override` and call `super.method()`.
- **Enums & Extensions**:
  - `enum Status { open, closed }` (supports fields on enhanced enums).
  - `extension StringX on String { String shout() => this.toUpperCase(); }`.

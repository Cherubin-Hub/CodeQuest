## Classes, Inheritance, and Structs
- Define classes with `class Name ... end` and `def initialize(...)` setting `@ivar` instance variables.
- Generate getters/setters with `attr_reader`, `attr_writer`, and `attr_accessor`.
- Inherit with `class Child < Parent` and call `super` to delegate to the parent method.
- Define class methods with `def self.create(...)`, share state via `@@cvar`, and store constants with `UPPER_NAME`.
- Use `Struct.new(:a, :b)` for quick data models with built-in accessors and `==` equality.

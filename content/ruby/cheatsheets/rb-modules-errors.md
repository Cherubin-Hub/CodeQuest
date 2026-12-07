## Modules and Exception Handling
- Group reusable behavior in `module Mixin ... end` and mix it into classes with `include Mixin`.
- Namespace classes inside modules and reference them with `Mod::ClassName`.
- Handle errors with `begin ... rescue SomeError => e ... ensure ... end` and inspect `e.message`.
- Raise exceptions with `raise "message"` or `raise CustomError, "message"`.
- Define domain errors by subclassing `StandardError`: `class MyError < StandardError; end`.

## Project Reading Tips
- **Start at `main.dart`**: Trace imports to `lib/*.dart` helper models and services.
- **Inspect types & constructors**: Check required named parameters (`{required ...}`), `final` fields, and default values.
- **Follow data transformations**: Look for `.where`, `.map`, `.fold`, `switch` expressions, and `jsonDecode` boundaries where raw data becomes typed objects.
- **Check edge cases**: Empty lists, `null` lookups (`??`), and `try / catch` validation paths.

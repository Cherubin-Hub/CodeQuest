## Controls, Inputs and Bindings
- Prefix an `@State` property with `$` to pass a two-way binding (`$name`, `$isOn`).
- Text inputs: `TextField("Placeholder", text: $name)` and `SecureField("Password", text: $password)`.
- Controls: `Toggle("Label", isOn: $flag)`, `Slider(value: $val, in: 0...100)`, and `Stepper("Label", value: $count)`.
- Group controls cleanly inside `Form { Section("Header") { ... } }`, and pass action closures (`let onTap: () -> Void`) into reusable child views.

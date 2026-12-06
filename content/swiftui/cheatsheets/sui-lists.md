## Lists, ForEach and Sections
- Repeat views over ranges (`ForEach(1...3, id: \.self) { n in ... }`) or arrays (`ForEach(items, id: \.self) { item in ... }`).
- `List(items, id: \.self) { item in ... }` renders scrollable rows automatically.
- Organize static or dynamic rows into titled groups with `Section("Header") { ... }`.
- Mutate `@State` arrays inside button actions (`items.append(x)`, `items.remove(at: idx)`) to update lists live.

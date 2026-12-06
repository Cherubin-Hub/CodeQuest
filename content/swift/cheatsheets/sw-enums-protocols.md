## Enums, Protocols and Generics
- `enum` defines fixed cases; raw-value enums (`enum Priority: Int` or `: String`) expose `.rawValue`, and `CaseIterable` provides `.allCases`.
- Enums pair naturally with `switch` for exhaustive state handling and associated payloads.
- `protocol` declares required methods/properties; structs and classes adopt protocols with `: ProtocolName`.
- `extension` adds methods or computed properties to existing types (`extension Int { ... }`).
- Generics (`<T>`) let functions (`func swapPair<T>`) and types (`struct Stack<T>`) stay type-safe across any element type.

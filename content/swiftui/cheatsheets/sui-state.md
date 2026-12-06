## State and Interactivity
- Store mutable view state with `@State private var count = 0`. When `@State` changes, SwiftUI automatically re-renders `body`.
- Create buttons with `Button("Label") { count += 1 }` or custom labels via `Button { action() } label: { Label("Like", systemImage: "heart.fill") }`.
- Style buttons using `.buttonStyle(.borderedProminent)` or `.buttonStyle(.bordered)`.
- Use `if / else` inside a `VStack` or `Group` to conditionally render views based on `@State`.

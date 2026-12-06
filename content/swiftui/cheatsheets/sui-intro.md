## Introduction to SwiftUI
- Every screen is a `struct` conforming to `View` with a computed `var body: some View`.
- Display strings with `Text("Hello, SwiftUI!")`.
- Chain modifiers to style views: `.font(.title)`, `.bold()`, `.italic()`, `.foregroundStyle(.blue)`.
- Modifier order matters: put `.padding(16)` *before* `.background(.blue)` so the background wraps the padded area, then `.cornerRadius(12)`.
- Size and decorate with `.frame(width: 200, height: 60)`, `.border(.indigo, width: 2)`, `.opacity(0.9)`, and `.shadow()`.

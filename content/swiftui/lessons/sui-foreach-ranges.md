---
title: ForEach with Ranges and Arrays
kind: theory_practice
xp: 10
gems: 2
---
=== theory
`ForEach` generates views dynamically from a range or an array:

```swift
VStack {
    ForEach(1...3, id: \.self) { number in
        Text("Item \(number)")
    }
}
```

Use `id: \.self` when iterating simple hashable values like `Int` ranges or `String` arrays.
=== task
Inside `ContentView`, given `let levels = ["Basics", "State", "Lists"]`:
1. Use a `VStack(spacing: 8)`.
2. Render `ForEach(1...3, id: \.self) { step in Text("Step \(step)") }`.
3. Render `ForEach(levels, id: \.self) { level in Text(level) }`.
=== hint
Put both `ForEach` blocks inside the `VStack(spacing: 8)`.
=== starter
import SwiftUI

struct ContentView: View {
    let levels = ["Basics", "State", "Lists"]

    var body: some View {
        VStack(spacing: 8) {
            // Add ForEach over 1...3 and ForEach over levels
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    let levels = ["Basics", "State", "Lists"]

    var body: some View {
        VStack(spacing: 8) {
            ForEach(1...3, id: \.self) { step in
                Text("Step \(step)")
            }
            ForEach(levels, id: \.self) { level in
                Text(level)
            }
        }
    }
}
=== tests
expr | Renders Step 1..3 and all three level names | ["Step 1", "Step 2", "Step 3", "Basics", "State", "Lists"].every(s => $text().includes(s))
code | Uses two ForEach loops | /ForEach[\s\S]*ForEach/

---
title: "@State and Button Actions"
kind: theory_practice
xp: 10
gems: 2
---
=== theory
SwiftUI views are structs, so properties cannot be mutated unless marked with `@State`:

```swift
struct CounterView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 10) {
            Text("Count: \(count)")
            Button("Add") {
                count += 1
            }
        }
    }
}
```

Whenever `@State` changes inside a `Button` action, SwiftUI automatically re-evaluates `body` and updates the screen.
=== task
Build a counter inside `VStack(spacing: 12)`:
1. Declare `@State private var count = 0`.
2. Display `Text("Count: \(count)")`.
3. Add `Button("Add") { count += 1 }` and `Button("Reset") { count = 0 }`.
=== hint
Use `@State private var count = 0` at the top of `ContentView` and mutate `count` inside each `Button` closure.
=== starter
import SwiftUI

struct ContentView: View {
    // Add @State private var count = 0

    var body: some View {
        VStack(spacing: 12) {
            Text("Count: 0")
            // Add the Add and Reset buttons
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 12) {
            Text("Count: \(count)")
            Button("Add") {
                count += 1
            }
            Button("Reset") {
                count = 0
            }
        }
    }
}
=== tests
expr | Starts at Count: 0 | $text().includes("Count: 0")
expr | Clicking Add twice updates to Count: 2 | (await $click("Add"), await $click("Add"), $text().includes("Count: 2"))
expr | Clicking Reset returns to Count: 0 | (await $click("Add"), await $click("Reset"), $text().includes("Count: 0"))
code | Declares @State property | /@State\s+(?:private\s+)?var\s+count/

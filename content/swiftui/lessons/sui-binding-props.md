---
title: Reusable Input Rows and Callbacks
kind: theory_practice
xp: 10
gems: 2
---
=== theory
While `@State` lives on the parent view, child views stay clean and reusable by accepting read-only `let` values and action closures (`() -> Void`):

```swift
struct ScoreRow: View {
    let label: String
    let value: Int
    let onIncrement: () -> Void

    var body: some View {
        HStack {
            Text("\(label): \(value)")
            Spacer()
            Button("+1") { onIncrement() }
        }
    }
}
```
=== task
1. Define `struct CounterRow: View` with `let label: String`, `let value: Int`, and `let onIncrement: () -> Void`. Its `body` renders an `HStack` containing `Text("\(label): \(value)")`, `Spacer()`, and `Button("+1") { onIncrement() }.buttonStyle(.bordered)`.
2. In `ContentView`, keep `@State private var apples = 1` and `@State private var oranges = 2`, and inside `VStack(spacing: 12)` render:
   - `CounterRow(label: "Apples", value: apples, onIncrement: { apples += 1 })`
   - `CounterRow(label: "Oranges", value: oranges, onIncrement: { oranges += 1 })`
   - `Text("Total: \(apples + oranges)")`
=== hint
Pass `{ apples += 1 }` and `{ oranges += 1 }` as `onIncrement` closures from `ContentView`.
=== starter
import SwiftUI

struct CounterRow: View {
    let label: String
    let value: Int
    let onIncrement: () -> Void

    var body: some View {
        HStack {
            // Render label/value, Spacer, and +1 Button
        }
    }
}

struct ContentView: View {
    @State private var apples = 1
    @State private var oranges = 2

    var body: some View {
        VStack(spacing: 12) {
            // Render two CounterRows and Total Text
        }
    }
}
=== solution
import SwiftUI

struct CounterRow: View {
    let label: String
    let value: Int
    let onIncrement: () -> Void

    var body: some View {
        HStack {
            Text("\(label): \(value)")
            Spacer()
            Button("+1") {
                onIncrement()
            }
            .buttonStyle(.bordered)
        }
    }
}

struct ContentView: View {
    @State private var apples = 1
    @State private var oranges = 2

    var body: some View {
        VStack(spacing: 12) {
            CounterRow(label: "Apples", value: apples, onIncrement: { apples += 1 })
            CounterRow(label: "Oranges", value: oranges, onIncrement: { oranges += 1 })
            Text("Total: \(apples + oranges)")
        }
    }
}
=== tests
expr | Shows initial counts and Total: 3 | $text().includes("Apples: 1") && $text().includes("Oranges: 2") && $text().includes("Total: 3")
expr | Clicking Apples +1 updates Apples and Total | (await $click($els('button')[0] ? 'button' : '+1'), $text().includes("Apples: 2") && $text().includes("Total: 4"))
expr | Clicking Oranges +1 updates Oranges and Total | (await $els('button')[1].onclick(), $text().includes("Oranges: 3") && $text().includes("Total: 4"))
code | Defines CounterRow subview with onIncrement callback | /struct\s+CounterRow\s*:\s*View[\s\S]*onIncrement/

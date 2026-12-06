---
title: Conditional Views in body
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Inside stack containers like `VStack`, SwiftUI's ViewBuilder lets you use standard `if / else` statements to show different views based on `@State`:

```swift
VStack(spacing: 10) {
    if isExpanded {
        Text("Details are visible")
    } else {
        Text("Tap to expand")
    }
}
```

You can also use ternary expressions (`isOnline ? "Disconnect" : "Connect"`) for dynamic button labels.
=== task
Build a connection toggle in `ContentView`:
1. Declare `@State private var isOnline = false`.
2. Inside `VStack(spacing: 12)`, use `if isOnline` to render `Text("Connected").foregroundStyle(.green)`, `else` render `Text("Offline").foregroundStyle(.red)`.
3. Add `Button(isOnline ? "Disconnect" : "Connect") { isOnline = !isOnline }`.
=== hint
Use `if isOnline { Text("Connected").foregroundStyle(.green) } else { Text("Offline").foregroundStyle(.red) }` inside `VStack`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var isOnline = false

    var body: some View {
        VStack(spacing: 12) {
            // Add conditional status Text and toggle Button
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var isOnline = false

    var body: some View {
        VStack(spacing: 12) {
            if isOnline {
                Text("Connected")
                    .foregroundStyle(.green)
            } else {
                Text("Offline")
                    .foregroundStyle(.red)
            }
            Button(isOnline ? "Disconnect" : "Connect") {
                isOnline = !isOnline
            }
        }
    }
}
=== tests
expr | Starts Offline with Connect button | $text().includes("Offline") && !$text().includes("Connected") && $text().includes("Connect")
expr | Toggles to Connected and back to Offline | (await $click("Connect"), $text().includes("Connected") && $text().includes("Disconnect") && (await $click("Disconnect"), $text().includes("Offline")))
code | Uses if/else conditional view rendering | /\bif\s+isOnline\b[\s\S]*\belse\b/

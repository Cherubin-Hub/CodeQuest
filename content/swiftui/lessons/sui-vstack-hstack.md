---
title: VStack, HStack and Spacer
kind: theory_practice
xp: 10
gems: 2
---
=== theory
SwiftUI arranges multiple views using stack containers:
- `VStack(spacing: 12) { ... }` stacks children **vertically**.
- `HStack(spacing: 8) { ... }` arranges children **horizontally**.
- `Spacer()` expands to push siblings apart, and `Divider()` draws a thin line.

```swift
VStack(spacing: 8) {
    HStack {
        Text("Plan")
        Spacer()
        Text("Pro")
    }
    Divider()
    Text("Active")
}
```
=== task
Build a profile header inside a `VStack(spacing: 12)`:
1. An `HStack` containing `Text("Ada Lovelace")`, `Spacer()`, and `Text("Pro")`.
2. A `Divider()`.
3. `Text("iOS Developer")`.
=== hint
Put the `HStack`, `Divider()`, and `Text("iOS Developer")` inside `VStack(spacing: 12) { ... }`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 12) {
            // Add HStack, Divider(), and Text("iOS Developer")
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 12) {
            HStack {
                Text("Ada Lovelace")
                Spacer()
                Text("Pro")
            }
            Divider()
            Text("iOS Developer")
        }
    }
}
=== tests
expr | Renders VStack containing HStack and Divider | $exists('[data-view="VStack"] [data-view="HStack"]') && $exists('[data-view="VStack"] hr')
expr | Displays Ada Lovelace, Pro, and iOS Developer | $text().includes("Ada Lovelace") && $text().includes("Pro") && $text().includes("iOS Developer")
code | Uses Spacer inside HStack | /HStack[\s\S]*Spacer\s*\(\)/

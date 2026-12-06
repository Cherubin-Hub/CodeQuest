---
title: NavigationStack and navigationTitle
kind: theory_practice
xp: 10
gems: 2
---
=== theory
`NavigationStack` provides a navigation bar at the top of your screen and manages a stack of pushed screens. Attach `.navigationTitle("Title")` to the root view *inside* the `NavigationStack`:

```swift
NavigationStack {
    VStack {
        Text("Hello")
    }
    .navigationTitle("Home")
}
```
=== task
Wrap a `VStack(spacing: 10)` inside `NavigationStack`:
1. Put `Text("Welcome Home")` and `Text("Choose an option below")` inside the `VStack`.
2. Attach `.navigationTitle("Dashboard")` to the `VStack`.
=== hint
Put `.navigationTitle("Dashboard")` on the `VStack`, inside `NavigationStack { ... }`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        NavigationStack {
            // Add VStack with texts and .navigationTitle("Dashboard")
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        NavigationStack {
            VStack(spacing: 10) {
                Text("Welcome Home")
                Text("Choose an option below")
            }
            .navigationTitle("Dashboard")
        }
    }
}
=== tests
expr | Renders NavigationStack with Dashboard title and content | $exists('[data-view="NavigationStack"]') && $text().includes("Dashboard") && $text().includes("Welcome Home") && $text().includes("Choose an option below") && $navDepth() === 1
code | Uses NavigationStack and .navigationTitle | /NavigationStack[\s\S]*\.navigationTitle\s*\(\s*"Dashboard"\s*\)/

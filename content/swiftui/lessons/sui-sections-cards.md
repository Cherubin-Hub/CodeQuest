---
title: Grouped Sections and List Rows
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Inside a `List`, `Section("Title") { ... }` groups related rows under a clear uppercase header:

```swift
List {
    Section("General") {
        Label("Profile", systemImage: "person.fill")
        Label("Notifications", systemImage: "bell")
    }
}
```
=== task
Create a `List` in `ContentView` with two sections:
1. `Section("Account")` containing `Label("Profile", systemImage: "person.fill")` and `Label("Alerts", systemImage: "bell")`.
2. `Section("Support")` containing `Label("Settings", systemImage: "gear")` and `Text("Version 1.0")`.
=== hint
Place both `Section("...") { ... }` blocks directly inside `List { ... }`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        List {
            // Add Account and Support sections
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        List {
            Section("Account") {
                Label("Profile", systemImage: "person.fill")
                Label("Alerts", systemImage: "bell")
            }
            Section("Support") {
                Label("Settings", systemImage: "gear")
                Text("Version 1.0")
            }
        }
    }
}
=== tests
expr | Renders List with two Sections | $exists('[data-view="List"]') && $els('[data-view="Section"]').length === 2
expr | Displays section headers and row labels | ["Account", "Profile", "Alerts", "Support", "Settings", "Version 1.0"].every(s => $text().includes(s))
code | Uses Section inside List | /List[\s\S]*Section\s*\(\s*"Account"[\s\S]*Section\s*\(\s*"Support"/

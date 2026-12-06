---
title: NavigationLink and Destination Views
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Use `NavigationLink` inside a `NavigationStack` to push a new screen onto the stack when tapped. SwiftUI automatically adds a Back button on the destination screen:

```swift
NavigationStack {
    List {
        NavigationLink("About") {
            Text("About this app")
                .navigationTitle("About")
        }
    }
    .navigationTitle("Menu")
}
```
=== task
Build a `NavigationStack` containing a `List` with `.navigationTitle("Menu")` and two `NavigationLink` rows:
1. `NavigationLink("Profile") { Text("User Profile Page").navigationTitle("Profile") }`
2. `NavigationLink("Settings") { Text("App Settings Page").navigationTitle("Settings") }`
=== hint
Place both `NavigationLink`s inside `List { ... }` and set `.navigationTitle("Menu")` on the `List`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        NavigationStack {
            List {
                // Add Profile and Settings NavigationLinks
            }
            .navigationTitle("Menu")
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        NavigationStack {
            List {
                NavigationLink("Profile") {
                    Text("User Profile Page")
                        .navigationTitle("Profile")
                }
                NavigationLink("Settings") {
                    Text("App Settings Page")
                        .navigationTitle("Settings")
                }
            }
            .navigationTitle("Menu")
        }
    }
}
=== tests
expr | Starts at depth 1 on Menu | $navDepth() === 1 && $text().includes("Menu") && $els('[data-view="NavigationLink"]').length === 2
expr | Clicking Profile pushes to depth 2 and Back returns to Menu | (await $click("Profile"), $navDepth() === 2 && $text().includes("User Profile Page") && (await $click("Back"), $navDepth() === 1 && $text().includes("Menu")))
expr | Clicking Settings opens App Settings Page | (await $click("Settings"), $navDepth() === 2 && $text().includes("App Settings Page"))
code | Uses NavigationLink | /NavigationLink\s*\(/

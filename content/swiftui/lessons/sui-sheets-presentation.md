---
title: Modal Sheets with .sheet(isPresented:)
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Present temporary modal screens using `.sheet(isPresented: $showSheet) { ... }`. When the bound `@State` boolean becomes `true`, SwiftUI slides up the sheet; setting it back to `false` dismisses it:

```swift
Button("Help") { showHelp = true }
    .sheet(isPresented: $showHelp) {
        VStack {
            Text("Need a hand?")
            Button("Close") { showHelp = false }
        }
    }
```
=== task
In `ContentView`:
1. Declare `@State private var showInfo = false`.
2. Inside `VStack(spacing: 12)`, render `Text("Main Screen")` and `Button("Open Sheet") { showInfo = true }.buttonStyle(.borderedProminent)`.
3. Attach `.sheet(isPresented: $showInfo)` to the `VStack` containing a `VStack(spacing: 10)` with `Text("Quick Help")` and `Button("Dismiss") { showInfo = false }`.
=== hint
Pass `$showInfo` to `.sheet(isPresented: $showInfo)` and set `showInfo = false` inside the `Dismiss` button.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var showInfo = false

    var body: some View {
        VStack(spacing: 12) {
            Text("Main Screen")
            Button("Open Sheet") {
                showInfo = true
            }
            .buttonStyle(.borderedProminent)
        }
        // Attach .sheet(isPresented: $showInfo) here
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var showInfo = false

    var body: some View {
        VStack(spacing: 12) {
            Text("Main Screen")
            Button("Open Sheet") {
                showInfo = true
            }
            .buttonStyle(.borderedProminent)
        }
        .sheet(isPresented: $showInfo) {
            VStack(spacing: 10) {
                Text("Quick Help")
                Button("Dismiss") {
                    showInfo = false
                }
            }
        }
    }
}
=== tests
expr | Sheet is hidden initially | !$exists('[data-view="Sheet"]') && $text().includes("Main Screen")
expr | Clicking Open Sheet presents Sheet with Quick Help | (await $click("Open Sheet"), $exists('[data-view="Sheet"]') && $text().includes("Quick Help"))
expr | Clicking Dismiss closes the Sheet | (await $click("Open Sheet"), await $click("Dismiss"), !$exists('[data-view="Sheet"]'))
code | Uses .sheet(isPresented:) | /\.sheet\s*\(\s*isPresented:\s*\$showInfo/

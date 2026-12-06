---
title: Fix the Broken State & Binding Bugs
kind: theory_practice
xp: 15
gems: 2
---
=== theory
Two classic SwiftUI mistakes silently break interactivity:
1. Forgetting `@State` on a mutable view property — the button changes nothing on screen.
2. Passing a read-only `name` instead of `$name` to `TextField` — typing cannot update the bound state.
=== task
Inspect `ContentView.swift` and fix both bugs:
1. Mark `clicks` with `@State` so tapping `"Tap"` updates `Clicks: ...`.
2. Fix `TextField("Your name", text: ...)` to pass `$name` so typing updates `Hello, ...`.
=== hint
Change `var clicks = 0` to `@State private var clicks = 0`, and change `text: name` to `text: $name`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var name = ""
    var clicks = 0

    var body: some View {
        VStack(spacing: 10) {
            TextField("Your name", text: name)
            Text("Hello, \(name)")
            Text("Clicks: \(clicks)")
            Button("Tap") {
                clicks += 1
            }
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var name = ""
    @State private var clicks = 0

    var body: some View {
        VStack(spacing: 10) {
            TextField("Your name", text: $name)
            Text("Hello, \(name)")
            Text("Clicks: \(clicks)")
            Button("Tap") {
                clicks += 1
            }
        }
    }
}
=== tests
expr | Typing name updates greeting | (await $type("Your name", "Maya"), $text().includes("Hello, Maya"))
expr | Clicking Tap twice updates Clicks: 2 | (await $click("Tap"), await $click("Tap"), $text().includes("Clicks: 2"))
code | Marks clicks with @State | /@State\s+(?:private\s+)?var\s+clicks/

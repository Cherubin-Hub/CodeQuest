---
title: Custom Button Labels and Styles
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Beyond plain string buttons, SwiftUI supports custom `label:` closures and built-in `.buttonStyle(...)` modifiers:

```swift
Button {
    likes += 1
} label: {
    Label("Like", systemImage: "heart.fill")
}
.buttonStyle(.borderedProminent)
```

Use `.buttonStyle(.borderedProminent)` for primary actions and `.buttonStyle(.bordered)` for secondary actions.
=== task
In `ContentView` with `@State private var likes = 0`:
1. Display `Text("Likes: \(likes)")`.
2. Add a `Button` using `label:` containing `Label("Like", systemImage: "heart.fill")` that increments `likes`, styled with `.buttonStyle(.borderedProminent)`.
3. Add `Button("Clear") { likes = 0 }` styled with `.buttonStyle(.bordered)`.
=== hint
Write `Button { likes += 1 } label: { Label("Like", systemImage: "heart.fill") }.buttonStyle(.borderedProminent)`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var likes = 0

    var body: some View {
        VStack(spacing: 12) {
            Text("Likes: \(likes)")
            // Add Like and Clear buttons
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var likes = 0

    var body: some View {
        VStack(spacing: 12) {
            Text("Likes: \(likes)")
            Button {
                likes += 1
            } label: {
                Label("Like", systemImage: "heart.fill")
            }
            .buttonStyle(.borderedProminent)
            Button("Clear") {
                likes = 0
            }
            .buttonStyle(.bordered)
        }
    }
}
=== tests
expr | Starts at Likes: 0 with Label inside Button | $text().includes("Likes: 0") && $exists('button [data-view="Label"]')
expr | Clicking Like increments and Clear resets | (await $click("Like"), $text().includes("Likes: 1") && (await $click("Clear"), $text().includes("Likes: 0")))
code | Uses .buttonStyle(.borderedProminent) and .buttonStyle(.bordered) | /\.buttonStyle\s*\(\s*\.borderedProminent\s*\)[\s\S]*\.buttonStyle\s*\(\s*\.bordered\s*\)/

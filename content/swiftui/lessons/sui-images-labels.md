---
title: SF Symbols: Image and Label
kind: theory_practice
xp: 10
gems: 2
---
=== theory
SwiftUI integrates Apple's **SF Symbols** directly into `Image` and `Label`:
- `Image(systemName: "star.fill")` renders a standalone symbol icon that you can style with `.font(...)` and `.foregroundStyle(...)`.
- `Label("Favorites", systemImage: "heart.fill")` pairs an icon with descriptive text in a single aligned view.

Popular symbol names include `"star.fill"`, `"heart.fill"`, `"flame.fill"`, `"gear"`, `"bell"`, `"person.fill"`, and `"checkmark.circle.fill"`.
=== task
Inside a `VStack(spacing: 10)`:
1. Add `Image(systemName: "flame.fill")` with `.font(.largeTitle)` and `.foregroundStyle(.orange)`.
2. Add `Label("Daily Streak", systemImage: "checkmark.circle.fill")`.
=== hint
Use `Image(systemName: "flame.fill")` first, then `Label("Daily Streak", systemImage: "checkmark.circle.fill")` below it in the `VStack`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 10) {
            // Add Image and Label here
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 10) {
            Image(systemName: "flame.fill")
                .font(.largeTitle)
                .foregroundStyle(.orange)
            Label("Daily Streak", systemImage: "checkmark.circle.fill")
        }
    }
}
=== tests
expr | Renders Image and Label inside VStack | $exists('[data-view="VStack"] [data-view="Image"]') && $exists('[data-view="VStack"] [data-view="Label"]')
expr | Shows flame icon and Daily Streak label | $text().includes("🔥") && $text().includes("Daily Streak")
code | Uses Image(systemName:) and Label(_:systemImage:) | /Image\s*\(\s*systemName:\s*"flame\.fill"[\s\S]*Label\s*\(\s*"Daily Streak"\s*,\s*systemImage:/

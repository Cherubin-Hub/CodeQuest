---
title: Extracting Reusable Subviews
kind: theory_practice
xp: 10
gems: 2
---
=== theory
When a `body` grows large, extract repeated cards or rows into small `View` structs with stored `let` properties:

```swift
struct TagBadge: View {
    let text: String
    let color: Color

    var body: some View {
        Text(text)
            .foregroundStyle(color)
            .padding(8)
            .border(color, width: 1)
    }
}
```
=== task
1. Define `struct StatCard: View` with `let title: String`, `let value: String`, and `let accent: Color`.
   Its `body` renders a `VStack(spacing: 4)` containing:
   - `Text(title).font(.caption).foregroundStyle(.secondary)`
   - `Text(value).font(.title2).bold().foregroundStyle(accent)`
   Styled with `.padding(12)`, `.background(.white)`, `.cornerRadius(10)`, and `.border(accent, width: 1)`.
2. In `ContentView`, render an `HStack(spacing: 12)` containing:
   - `StatCard(title: "XP", value: "120", accent: .blue)`
   - `StatCard(title: "Streak", value: "7d", accent: .orange)`
=== hint
Place `.padding(12)`, `.background(.white)`, `.cornerRadius(10)`, and `.border(accent, width: 1)` on the `VStack` inside `StatCard.body`.
=== starter
import SwiftUI

// Define struct StatCard: View

struct ContentView: View {
    var body: some View {
        HStack(spacing: 12) {
            // Render two StatCard views
        }
    }
}
=== solution
import SwiftUI

struct StatCard: View {
    let title: String
    let value: String
    let accent: Color

    var body: some View {
        VStack(spacing: 4) {
            Text(title)
                .font(.caption)
                .foregroundStyle(.secondary)
            Text(value)
                .font(.title2)
                .bold()
                .foregroundStyle(accent)
        }
        .padding(12)
        .background(.white)
        .cornerRadius(10)
        .border(accent, width: 1)
    }
}

struct ContentView: View {
    var body: some View {
        HStack(spacing: 12) {
            StatCard(title: "XP", value: "120", accent: .blue)
            StatCard(title: "Streak", value: "7d", accent: .orange)
        }
    }
}
=== tests
expr | Renders two StatCard blocks inside HStack | $els('[data-view="HStack"] > [data-view="VStack"]').length === 2
expr | Displays XP 120 and Streak 7d | $text().includes("XP") && $text().includes("120") && $text().includes("Streak") && $text().includes("7d")
code | Defines StatCard subview | /struct\s+StatCard\s*:\s*View/

---
title: ScrollView and Card Feeds
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Unlike `List`, `ScrollView` gives you full control over card spacing and custom styling without default list row borders:

```swift
ScrollView {
    VStack(spacing: 12) {
        ForEach(items, id: \.self) { item in
            Text(item)
                .padding(12)
                .background(.white)
                .cornerRadius(10)
        }
    }
}
```
=== task
Given `let articles = ["Swift Basics", "View Modifiers", "State Flow", "Navigation"]` in `ContentView`:
1. Wrap a `VStack(spacing: 10)` inside a `ScrollView`.
2. Inside the `VStack`, use `ForEach(articles, id: \.self) { title in ... }` to render each item as an `HStack(spacing: 8)` with `Image(systemName: "bolt.fill").foregroundStyle(.blue)` and `Text(title).bold()`, styled with `.padding(10)`, `.background(.white)`, and `.cornerRadius(8)`.
=== hint
Put `VStack(spacing: 10)` inside `ScrollView { ... }` and place `ForEach(articles, id: \.self)` inside the `VStack`.
=== starter
import SwiftUI

struct ContentView: View {
    let articles = ["Swift Basics", "View Modifiers", "State Flow", "Navigation"]

    var body: some View {
        ScrollView {
            // Add VStack and ForEach over articles
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    let articles = ["Swift Basics", "View Modifiers", "State Flow", "Navigation"]

    var body: some View {
        ScrollView {
            VStack(spacing: 10) {
                ForEach(articles, id: \.self) { title in
                    HStack(spacing: 8) {
                        Image(systemName: "bolt.fill")
                            .foregroundStyle(.blue)
                        Text(title)
                            .bold()
                    }
                    .padding(10)
                    .background(.white)
                    .cornerRadius(8)
                }
            }
        }
    }
}
=== tests
expr | Renders ScrollView containing 4 article rows | $exists('[data-view="ScrollView"]') && $els('[data-view="ScrollView"] [data-view="HStack"]').length === 4
expr | Displays all four article titles | ["Swift Basics", "View Modifiers", "State Flow", "Navigation"].every(a => $text().includes(a))
code | Uses ScrollView and ForEach | /ScrollView[\s\S]*ForEach/

---
title: Computed Properties for Filtering
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Instead of storing a second `@State` array for search results, derive filtered data with a **computed property**:

```swift
@State private var query = ""
let items = ["Swift", "SwiftUI", "UIKit"]

var filteredItems: [String] {
    if query.isEmpty { return items }
    return items.filter { $0.lowercased().contains(query.lowercased()) }
}
```

Whenever `query` changes, `body` reads `filteredItems` and updates automatically with zero sync bugs.
=== task
In `ContentView` with `@State private var query = ""` and `let courses = ["SwiftUI", "Swift Core", "UIKit", "Combine"]`:
1. Add a computed property `var matchingCourses: [String]` that returns `courses` when `query.isEmpty`, or `courses.filter { $0.lowercased().contains(query.lowercased()) }` otherwise.
2. Inside `VStack(spacing: 10)`, render `TextField("Search courses", text: $query)` and `List(self.matchingCourses) { name in Text(name) }`.
=== hint
Define `var matchingCourses: [String] { ... }` above `var body: some View`, then pass `self.matchingCourses` to `List`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var query = ""
    let courses = ["SwiftUI", "Swift Core", "UIKit", "Combine"]

    // Add computed property matchingCourses

    var body: some View {
        VStack(spacing: 10) {
            TextField("Search courses", text: $query)
            // Render List of self.matchingCourses
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var query = ""
    let courses = ["SwiftUI", "Swift Core", "UIKit", "Combine"]

    var matchingCourses: [String] {
        if query.isEmpty {
            return courses
        }
        return courses.filter { $0.lowercased().contains(query.lowercased()) }
    }

    var body: some View {
        VStack(spacing: 10) {
            TextField("Search courses", text: $query)
            List(self.matchingCourses) { name in
                Text(name)
            }
        }
    }
}
=== tests
expr | Shows all four courses initially | ["SwiftUI", "Swift Core", "UIKit", "Combine"].every(c => $text().includes(c))
expr | Typing swift filters to SwiftUI and Swift Core | (await $type("Search courses", "swift"), $text().includes("SwiftUI") && $text().includes("Swift Core") && !$text().includes("UIKit") && !$text().includes("Combine"))
code | Defines computed property matchingCourses | /var\s+matchingCourses\s*:\s*\[String\]/

---
title: Extract Duplicated Rows Into a Subview
kind: theory_practice
xp: 15
gems: 2
---
=== theory
Duplicating identical `HStack` row layouts makes screens hard to maintain. Extracting a shared `MetricRow` subview keeps formatting consistent across every row.
=== task
Refactor `ContentView.swift`:
1. Define `struct MetricRow: View` with `let icon: String`, `let title: String`, and `let value: String` rendering the shared `HStack` (`Image(systemName: icon)`, `Text(title)`, `Spacer()`, `Text(value).bold()`).
2. Replace the three duplicated `HStack` blocks in `ContentView` with `MetricRow` calls for `"Steps"` (`"8,400"`), `"Calories"` (`"420"`), and `"Minutes"` (`"45"`).
=== hint
Keep the exact same `icon`, `title`, and `value` strings while moving the `HStack` layout into `MetricRow`.
=== starter
import SwiftUI

// Extract struct MetricRow: View here

struct ContentView: View {
    var body: some View {
        VStack(spacing: 10) {
            HStack {
                Image(systemName: "flame.fill")
                Text("Steps")
                Spacer()
                Text("8,400").bold()
            }
            HStack {
                Image(systemName: "bolt.fill")
                Text("Calories")
                Spacer()
                Text("420").bold()
            }
            HStack {
                Image(systemName: "star.fill")
                Text("Minutes")
                Spacer()
                Text("45").bold()
            }
        }
    }
}
=== solution
import SwiftUI

struct MetricRow: View {
    let icon: String
    let title: String
    let value: String

    var body: some View {
        HStack {
            Image(systemName: icon)
            Text(title)
            Spacer()
            Text(value).bold()
        }
    }
}

struct ContentView: View {
    var body: some View {
        VStack(spacing: 10) {
            MetricRow(icon: "flame.fill", title: "Steps", value: "8,400")
            MetricRow(icon: "bolt.fill", title: "Calories", value: "420")
            MetricRow(icon: "star.fill", title: "Minutes", value: "45")
        }
    }
}
=== tests
expr | Renders all three metric rows with icons and values | $els('[data-view="HStack"]').length === 3 && $text().includes("Steps") && $text().includes("8,400") && $text().includes("Calories") && $text().includes("420") && $text().includes("Minutes") && $text().includes("45")
code | Defines MetricRow and uses it three times | /struct\s+MetricRow\s*:\s*View[\s\S]*MetricRow\s*\([\s\S]*MetricRow\s*\([\s\S]*MetricRow\s*\(/

---
title: Challenge: App Settings Form
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `NavigationStack`, `Form`, `Section`, `TextField`, `Toggle`, `Stepper`, and a `NavigationLink` summary screen.
=== task
Build `ContentView`:
1. `@State private var displayName = "Guest"`, `@State private var darkMode = false`, `@State private var dailyGoal = 3`.
2. Wrap a `Form` inside `NavigationStack` with `.navigationTitle("Settings")`:
   - `Section("Profile")`: `TextField("Display Name", text: $displayName)`
   - `Section("Preferences")`: `Toggle("Dark Mode", isOn: $darkMode)` and `Stepper("Daily Goal: \(dailyGoal)", value: $dailyGoal)`
   - `Section("About")`: `NavigationLink("Summary")` pushing a `VStack(spacing: 8)` with:
     - `Text("User: \(displayName)")`
     - `Text("Theme: \(darkMode ? "Dark" : "Light")")`
     - `Text("Goal: \(dailyGoal)/day")`
     and `.navigationTitle("Summary")`.
=== hint
Put `.navigationTitle("Summary")` on the destination `VStack` inside `NavigationLink("Summary") { ... }`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var displayName = "Guest"
    @State private var darkMode = false
    @State private var dailyGoal = 3

    var body: some View {
        NavigationStack {
            Form {
                // Add Profile, Preferences, and About sections
            }
            .navigationTitle("Settings")
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var displayName = "Guest"
    @State private var darkMode = false
    @State private var dailyGoal = 3

    var body: some View {
        NavigationStack {
            Form {
                Section("Profile") {
                    TextField("Display Name", text: $displayName)
                }
                Section("Preferences") {
                    Toggle("Dark Mode", isOn: $darkMode)
                    Stepper("Daily Goal: \(dailyGoal)", value: $dailyGoal)
                }
                Section("About") {
                    NavigationLink("Summary") {
                        VStack(spacing: 8) {
                            Text("User: \(displayName)")
                            Text("Theme: \(darkMode ? "Dark" : "Light")")
                            Text("Goal: \(dailyGoal)/day")
                        }
                        .navigationTitle("Summary")
                    }
                }
            }
            .navigationTitle("Settings")
        }
    }
}
=== tests
expr | Renders Settings form with Profile, Preferences, and About sections | $text().includes("Settings") && $els('[data-view="Section"]').length === 3
expr | Updating settings reflects on Summary destination view | (await $type("Display Name", "Sam"), await $click("Dark Mode"), await $click('[data-view="Stepper"] button:last-child'), await $click("Summary"), $navDepth() === 2 && $text().includes("User: Sam") && $text().includes("Theme: Dark") && $text().includes("Goal: 4/day"))

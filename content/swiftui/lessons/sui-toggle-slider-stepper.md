---
title: Toggle, Slider and Stepper
kind: theory_practice
xp: 10
gems: 2
---
=== theory
SwiftUI provides native controls that bind directly to `@State` booleans and numbers:
- `Toggle("Dark Mode", isOn: $isDark)`
- `Slider(value: $volume)` (ranges from `0` to `100` by default)
- `Stepper("Seats: \(seats)", value: $seats)`

Every interaction updates the bound `@State` property and refreshes `body` immediately.
=== task
Inside `ContentView`:
1. Declare `@State private var alertsOn = true`, `@State private var volume = 50`, and `@State private var seats = 2`.
2. Inside `VStack(spacing: 12)`:
   - `Toggle("Notifications", isOn: $alertsOn)`
   - `Slider(value: $volume)`
   - `Stepper("Seats: \(seats)", value: $seats)`
   - `Text("Summary: \(alertsOn ? "On" : "Off") | Vol \(Int(volume)) | \(seats) seats")`
=== hint
Bind each control with `$alertsOn`, `$volume`, and `$seats`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var alertsOn = true
    @State private var volume = 50
    @State private var seats = 2

    var body: some View {
        VStack(spacing: 12) {
            // Add Toggle, Slider, Stepper, and Summary Text
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var alertsOn = true
    @State private var volume = 50
    @State private var seats = 2

    var body: some View {
        VStack(spacing: 12) {
            Toggle("Notifications", isOn: $alertsOn)
            Slider(value: $volume)
            Stepper("Seats: \(seats)", value: $seats)
            Text("Summary: \(alertsOn ? "On" : "Off") | Vol \(Int(volume)) | \(seats) seats")
        }
    }
}
=== tests
expr | Shows initial summary | $text().includes("Summary: On | Vol 50 | 2 seats")
expr | Toggling Notifications updates summary to Off | (await $click("Notifications"), $text().includes("Summary: Off | Vol 50 | 2 seats"))
expr | Adjusting Slider updates volume | (await $type('[data-view="Slider"]', 80), $text().includes("Vol 80"))
expr | Clicking Stepper + increments seats | (await $click('[data-view="Stepper"] button:last-child'), $text().includes("3 seats"))
code | Uses Toggle, Slider, and Stepper | /Toggle[\s\S]*Slider[\s\S]*Stepper/

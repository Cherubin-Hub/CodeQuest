---
title: Recap: Energy Tracker
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine multiple `@State` properties, multi-branch `if / else if / else` status badges, and interactive buttons into a reactive tracker.
=== task
Build an Energy Tracker in `ContentView`:
1. Declare `@State private var energy = 50` and `@State private var boosted = false`.
2. Inside `VStack(spacing: 12)`:
   - Display `Text("Energy: \(energy)%")`.
   - Conditional status: if `energy >= 80`, show `Text("Charged").foregroundStyle(.green)`; else if `energy >= 40`, show `Text("Steady").foregroundStyle(.orange)`; else show `Text("Low").foregroundStyle(.red)`.
   - If `boosted` is `true`, show `Label("Boost Active", systemImage: "bolt.fill")`.
   - Add `HStack(spacing: 10)` with `Button("Boost") { energy += 30; boosted = true }` and `Button("Drain") { energy -= 20 }`.
=== hint
Remember to check `if energy >= 80` before `else if energy >= 40` so 80+ matches `"Charged"`!
=== starter
import SwiftUI

struct ContentView: View {
    @State private var energy = 50
    @State private var boosted = false

    var body: some View {
        VStack(spacing: 12) {
            Text("Energy: \(energy)%")
            // Add status badge, optional Boost Active label, and Boost/Drain buttons
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var energy = 50
    @State private var boosted = false

    var body: some View {
        VStack(spacing: 12) {
            Text("Energy: \(energy)%")
            if energy >= 80 {
                Text("Charged")
                    .foregroundStyle(.green)
            } else if energy >= 40 {
                Text("Steady")
                    .foregroundStyle(.orange)
            } else {
                Text("Low")
                    .foregroundStyle(.red)
            }
            if boosted {
                Label("Boost Active", systemImage: "bolt.fill")
            }
            HStack(spacing: 10) {
                Button("Boost") {
                    energy += 30
                    boosted = true
                }
                .buttonStyle(.borderedProminent)
                Button("Drain") {
                    energy -= 20
                }
                .buttonStyle(.bordered)
            }
        }
    }
}
=== tests
expr | Starts at Energy: 50% and Steady without Boost Active | $text().includes("Energy: 50%") && $text().includes("Steady") && !$text().includes("Boost Active")
expr | Clicking Boost updates to 80%, Charged, and Boost Active | (await $click("Boost"), $text().includes("Energy: 80%") && $text().includes("Charged") && $text().includes("Boost Active"))
expr | Clicking Drain drops to 30% and Low | (await $click("Drain"), $text().includes("Energy: 30%") && $text().includes("Low"))

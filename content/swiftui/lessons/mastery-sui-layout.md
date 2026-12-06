---
title: Challenge: Profile Card
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite stacks, SF Symbols, typography, padding, rounded corners, and `.shadow()` to build a clean **Profile Card**.
=== task
Create a card in `ContentView` using a root `VStack(spacing: 12)`:
1. Top row `HStack(spacing: 10)`:
   - `Image(systemName: "person.fill").font(.title).foregroundStyle(.blue)`
   - Nested `VStack(spacing: 2)` containing `Text("Alex Rivera").bold()` and `Text("SwiftUI Learner").font(.caption).foregroundStyle(.secondary)`.
2. A `Divider()`.
3. `Label("12 Projects", systemImage: "star.fill")`.
4. Style the outer `VStack` with `.padding(16)`, `.background(.white)`, `.cornerRadius(14)`, and `.shadow()`.
=== hint
Apply `.padding(16)`, `.background(.white)`, `.cornerRadius(14)`, and `.shadow()` to the outer `VStack(spacing: 12) { ... }`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 12) {
            // Build HStack header, Divider, and Label
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 12) {
            HStack(spacing: 10) {
                Image(systemName: "person.fill")
                    .font(.title)
                    .foregroundStyle(.blue)
                VStack(spacing: 2) {
                    Text("Alex Rivera")
                        .bold()
                    Text("SwiftUI Learner")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
            Divider()
            Label("12 Projects", systemImage: "star.fill")
        }
        .padding(16)
        .background(.white)
        .cornerRadius(14)
        .shadow()
    }
}
=== tests
expr | Renders Profile Card texts, icon, label, and divider | $text().includes("Alex Rivera") && $text().includes("SwiftUI Learner") && $text().includes("12 Projects") && $exists('[data-view="Image"]') && $exists('[data-view="Label"]') && $exists('hr')
expr | Applies card padding, cornerRadius, and shadow on outer VStack | (() => { const el = $el('[data-view="VStack"]'); return !!el && el.style.padding === "16px" && el.style.borderRadius === "14px" && !!el.style.boxShadow; })()
code | Uses HStack inside VStack | /VStack[\s\S]*HStack/

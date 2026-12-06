---
title: Layering with ZStack
kind: theory_practice
xp: 10
gems: 2
---
=== theory
`ZStack` layers child views on top of each other along the depth (Z) axis. The **first** child sits at the back, and later children render on top:

```swift
ZStack {
    Text("")
        .frame(width: 160, height: 70)
        .background(.blue)
        .cornerRadius(12)
    Text("Badge")
        .foregroundStyle(.white)
        .bold()
}
```
=== task
Create a `ZStack` with two layered `Text` views:
1. Background layer: `Text("")` with `.frame(width: 180, height: 80)`, `.background(.indigo)`, and `.cornerRadius(14)`.
2. Foreground layer: `Text("VIP Pass")` with `.foregroundStyle(.white)` and `.bold()`.
=== hint
Place the styled `Text("")` box first inside `ZStack { ... }`, followed by `Text("VIP Pass")`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        ZStack {
            // Layer background box and VIP Pass text
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        ZStack {
            Text("")
                .frame(width: 180, height: 80)
                .background(.indigo)
                .cornerRadius(14)
            Text("VIP Pass")
                .foregroundStyle(.white)
                .bold()
        }
    }
}
=== tests
expr | Uses ZStack with two Text layers | $els('[data-view="ZStack"] [data-view="Text"]').length >= 2
expr | Displays VIP Pass | $text().includes("VIP Pass")
code | Uses ZStack | /ZStack\s*\{/

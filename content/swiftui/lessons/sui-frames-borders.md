---
title: Frames, Borders and Opacity
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Control exact dimensions with `.frame(width:height:)`, draw an outline with `.border(_:width:)`, and adjust transparency with `.opacity(_:)`:

```swift
Text("Locked")
    .frame(width: 180, height: 48)
    .border(.gray, width: 1)
    .opacity(0.6)
```

You can also clip views into shapes using `.clipShape(RoundedRectangle(cornerRadius: 10))` or `.clipShape(Circle())`.
=== task
Display `Text("Status: Online")` styled with:
1. `.frame(width: 220, height: 60)`
2. `.border(.indigo, width: 2)`
3. `.opacity(0.9)`
=== hint
Chain `.frame(width: 220, height: 60)`, `.border(.indigo, width: 2)`, and `.opacity(0.9)` on the `Text`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("Status: Online")
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("Status: Online")
            .frame(width: 220, height: 60)
            .border(.indigo, width: 2)
            .opacity(0.9)
    }
}
=== tests
expr | Displays Status: Online | $text() === "Status: Online"
expr | Sets frame 220x60, 2px border, and 0.9 opacity | (() => { const el = $el('[data-view="Text"]'); return !!el && el.style.width === "220px" && el.style.height === "60px" && el.style.opacity === "0.9" && el.style.border.includes("2px"); })()
code | Uses frame, border, and opacity | /\.frame\s*\([\s\S]*\.border\s*\([\s\S]*\.opacity\s*\(/

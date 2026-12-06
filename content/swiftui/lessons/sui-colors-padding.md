---
title: Colors, Backgrounds and Padding
kind: theory_practice
xp: 10
gems: 2
---
=== theory
You can color text with `.foregroundStyle(.white)`, add breathing room with `.padding(16)`, fill behind a view with `.background(.blue)`, and round corners with `.cornerRadius(12)`:

```swift
Text("Featured")
    .foregroundStyle(.white)
    .padding(12)
    .background(.indigo)
    .cornerRadius(10)
```

Notice **modifier order matters**: `.padding(16)` *before* `.background(.blue)` creates space around the text inside the blue pill.
=== task
Style `Text("SwiftUI Pro")` with:
1. `.foregroundStyle(.white)`
2. `.padding(16)`
3. `.background(.blue)`
4. `.cornerRadius(12)`
=== hint
Put `.padding(16)` before `.background(.blue)` and `.cornerRadius(12)` at the end.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("SwiftUI Pro")
            // Add foregroundStyle, padding, background, cornerRadius
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("SwiftUI Pro")
            .foregroundStyle(.white)
            .padding(16)
            .background(.blue)
            .cornerRadius(12)
    }
}
=== tests
expr | Displays SwiftUI Pro | $text() === "SwiftUI Pro"
expr | Applies 16px padding, background, text color, and 12px radius | (() => { const el = $el('[data-view="Text"]'); return !!el && el.style.padding === "16px" && el.style.borderRadius === "12px" && !!el.style.background && !!el.style.color; })()
code | Uses padding before background | /\.padding[\s\S]*\.background/
code | Sets cornerRadius(12) | /\.cornerRadius\s*\(\s*12\s*\)/

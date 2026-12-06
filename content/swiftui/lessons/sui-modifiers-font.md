---
title: Fonts, Bold and Italic
kind: theory_practice
xp: 10
gems: 2
---
=== theory
SwiftUI styles views by chaining **modifiers** directly onto a view. Each modifier wraps the view and returns a modified version:

```swift
Text("Breaking News")
    .font(.headline)
    .italic()
```

Common built-in font styles include `.largeTitle`, `.title`, `.title2`, `.headline`, `.subheadline`, and `.caption`, plus `.bold()` and `.italic()`.
=== task
Update `ContentView` so `Text("CodeQuest SwiftUI")` uses `.font(.title)` and `.bold()`.
=== hint
Chain `.font(.title)` and `.bold()` directly onto `Text("CodeQuest SwiftUI")`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("CodeQuest SwiftUI")
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("CodeQuest SwiftUI")
            .font(.title)
            .bold()
    }
}
=== tests
expr | Displays CodeQuest SwiftUI | $text() === "CodeQuest SwiftUI"
expr | Applies title font and bold weight | (() => { const el = $el('[data-view="Text"]'); return !!el && el.style.fontSize === "21px" && el.style.fontWeight === "700"; })()
code | Chains .font(.title) and .bold() | /\.font\s*\(\s*\.title\s*\)[\s\S]*\.bold\s*\(/

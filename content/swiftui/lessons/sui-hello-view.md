---
title: Hello, SwiftUI
kind: theory_practice
xp: 10
gems: 2
---
=== theory
In SwiftUI, every screen or component is a `struct` that conforms to the `View` protocol and defines a `body` property:

```swift
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("Welcome!")
    }
}
```

`some View` tells Swift that `body` returns a specific view type without you writing out the full type name.
=== task
Define `ContentView: View` with a `body` that renders a `Text` displaying `"Hello, SwiftUI!"`.
=== hint
Replace `"..."` inside `Text("...")` with `"Hello, SwiftUI!"`.
=== starter
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("...")
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("Hello, SwiftUI!")
    }
}
=== tests
expr | Renders Hello, SwiftUI! | $text() === "Hello, SwiftUI!"
code | Defines ContentView conforming to View | /struct\s+ContentView\s*:\s*View/
code | Uses Text view | /Text\s*\(/

---
title: Dynamic Lists: Adding and Removing
kind: theory_practice
xp: 10
gems: 2
---
=== theory
Combine `@State` arrays with `List` to display data that grows and shrinks as the user interacts:

```swift
List(tasks) { task in
    Text(task)
}
```

Inside button actions, call `tasks.append(newTask)` to add items or `tasks.remove(at: index)` to delete items.
=== task
Build an interactive task list in `ContentView`:
1. Declare `@State private var taskText = ""` and `@State private var tasks = ["Read docs", "Build view"]`.
2. Inside `VStack(spacing: 10)`:
   - `HStack` with `TextField("New task", text: $taskText)` and `Button("Add") { if !taskText.isEmpty { tasks.append(taskText); taskText = "" } }.buttonStyle(.borderedProminent)`
   - `List(tasks) { item in Text(item) }`
   - `Button("Clear Last") { if !tasks.isEmpty { tasks.remove(at: tasks.count - 1) } }`
=== hint
Remember to clear `taskText = ""` right after `tasks.append(taskText)`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var taskText = ""
    @State private var tasks = ["Read docs", "Build view"]

    var body: some View {
        VStack(spacing: 10) {
            // Add input HStack, List, and Clear Last button
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var taskText = ""
    @State private var tasks = ["Read docs", "Build view"]

    var body: some View {
        VStack(spacing: 10) {
            HStack {
                TextField("New task", text: $taskText)
                Button("Add") {
                    if !taskText.isEmpty {
                        tasks.append(taskText)
                        taskText = ""
                    }
                }
                .buttonStyle(.borderedProminent)
            }
            List(tasks) { item in
                Text(item)
            }
            Button("Clear Last") {
                if !tasks.isEmpty {
                    tasks.remove(at: tasks.count - 1)
                }
            }
        }
    }
}
=== tests
expr | Displays initial tasks | $text().includes("Read docs") && $text().includes("Build view") && $exists('[data-view="List"]')
expr | Adding a task appends it to the list and clears input | (await $type("New task", "Ship app"), await $click("Add"), $text().includes("Ship app") && $el('[data-view="TextField"]').value === "")
expr | Clicking Clear Last removes the last item | (await $click("Clear Last"), $text().includes("Read docs") && !$text().includes("Build view"))
code | Uses List with tasks | /List\s*\(\s*tasks/

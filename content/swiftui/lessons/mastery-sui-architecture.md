---
title: Challenge: Task Filter Dashboard
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine a model `struct`, an extracted row subview, a computed filter property, and `@State` toggling into a clean task dashboard.
=== task
1. Define `struct TaskItem { let id: Int; let title: String; var completed: Bool }`.
2. Define `struct TaskRow: View` with `let item: TaskItem` and `let onToggle: () -> Void` rendering an `HStack` with:
   - `Image(systemName: item.completed ? "checkmark.circle.fill" : "plus.circle")`
   - `Text(item.title)`
   - `Spacer()`
   - `Button(item.completed ? "Reopen" : "Complete") { onToggle() }`
3. In `ContentView`:
   - `@State private var tasks = [TaskItem(id: 1, title: "Design UI", completed: false), TaskItem(id: 2, title: "Write Tests", completed: true)]`
   - `@State private var hideCompleted = false`
   - Computed `var visibleTasks: [TaskItem]` returning `hideCompleted ? tasks.filter { !$0.completed } : tasks`
   - Helper `func toggleTask(_ id: Int)` that flips `completed` for the matching task in `tasks`
   - `VStack(spacing: 10)` containing `Toggle("Hide Completed", isOn: $hideCompleted)` and `List` with `ForEach(visibleTasks, id: \.id) { item in TaskRow(item: item, onToggle: { toggleTask(item.id) }) }`.
=== hint
Toggle by `item.id` inside `toggleTask(_ id: Int)` so filtering doesn't shift array indices!
=== starter
import SwiftUI

struct TaskItem {
    let id: Int
    let title: String
    var completed: Bool
}

// Define struct TaskRow: View

struct ContentView: View {
    @State private var tasks = [
        TaskItem(id: 1, title: "Design UI", completed: false),
        TaskItem(id: 2, title: "Write Tests", completed: true)
    ]
    @State private var hideCompleted = false

    // Add visibleTasks and toggleTask

    var body: some View {
        VStack(spacing: 10) {
            Toggle("Hide Completed", isOn: $hideCompleted)
            // Render List of TaskRows
        }
    }
}
=== solution
import SwiftUI

struct TaskItem {
    let id: Int
    let title: String
    var completed: Bool
}

struct TaskRow: View {
    let item: TaskItem
    let onToggle: () -> Void

    var body: some View {
        HStack {
            Image(systemName: item.completed ? "checkmark.circle.fill" : "plus.circle")
            Text(item.title)
            Spacer()
            Button(item.completed ? "Reopen" : "Complete") {
                onToggle()
            }
        }
    }
}

struct ContentView: View {
    @State private var tasks = [
        TaskItem(id: 1, title: "Design UI", completed: false),
        TaskItem(id: 2, title: "Write Tests", completed: true)
    ]
    @State private var hideCompleted = false

    var visibleTasks: [TaskItem] {
        hideCompleted ? tasks.filter { !$0.completed } : tasks
    }

    func toggleTask(_ id: Int) {
        for i in 0..<tasks.count {
            if tasks[i].id == id {
                tasks[i].completed = !tasks[i].completed
            }
        }
    }

    var body: some View {
        VStack(spacing: 10) {
            Toggle("Hide Completed", isOn: $hideCompleted)
            List {
                ForEach(self.visibleTasks, id: \.id) { item in
                    TaskRow(item: item, onToggle: { toggleTask(item.id) })
                }
            }
        }
    }
}
=== tests
expr | Shows both tasks initially | $text().includes("Design UI") && $text().includes("Write Tests")
expr | Toggling Hide Completed hides Write Tests | (await $click("Hide Completed"), $text().includes("Design UI") && !$text().includes("Write Tests"))
expr | Clicking Complete marks Design UI as Reopen | (await $click('button'), !$els('button').some(b => b.textContent.trim() === "Complete") && $els('button').filter(b => b.textContent.trim() === "Reopen").length === 2)
code | Extracts TaskRow subview | /struct\s+TaskRow\s*:\s*View/

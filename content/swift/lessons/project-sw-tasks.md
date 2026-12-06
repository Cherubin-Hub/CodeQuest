---
title: Final Project: Task Engine Package
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Swift Fundamentals** into a multi-file **Task Engine Package**:
- `Models.swift`: `Priority` (`Int` raw enum), `TaskStatus` (`String` raw enum), `Summarizable` protocol, and `TaskItem` struct with computed `isDone` and `summary()`.
- `TaskStore.swift`: `TaskStore` class managing stateful tasks with `guard`, `throws`, `filter`, and index-based struct updates.
- `main.swift`: Orchestrates task creation, `do`/`catch` error handling, status transitions, and final reporting.
=== task
Complete the three Swift files:
1. `Models.swift`:
   - `enum Priority: Int { case low = 1, medium = 2, high = 3 }`
   - `enum TaskStatus: String { case todo = "todo", inProgress = "in_progress", done = "done" }`
   - `protocol Summarizable { func summary() -> String }`
   - `struct TaskItem: Summarizable` with `var id: Int`, `var title: String`, `var priority: Priority`, `var status: TaskStatus`, computed `var isDone: Bool { return status == TaskStatus.done }`, and `func summary() -> String` returning `"[#\(id)] \(title) (P\(priority.rawValue)) - \(status.rawValue)"`.
2. `TaskStore.swift`:
   - `class TaskStore` with `var tasks: [TaskItem]` and `var nextId: Int` (`init()` sets `tasks = []`, `nextId = 1`).
   - `func add(title: String, priority: Priority = Priority.medium) throws -> TaskItem`:
     - Reject blank titles (`guard !title.replacingOccurrences(of: " ", with: "").isEmpty else { throw "Title cannot be empty" }`).
     - Create `TaskItem(id: nextId, title: title, priority: priority, status: TaskStatus.todo)`, increment `nextId`, append to `tasks`, and return it.
   - `func start(id: Int) throws -> TaskItem` and `func complete(id: Int) throws -> TaskItem`:
     - Update `tasks[i].status` to `TaskStatus.inProgress` / `TaskStatus.done` and return the updated `TaskItem`, or `throw "Task not found"`.
   - `func pending() -> [TaskItem]` returning tasks where `!$0.isDone`.
   - `func report() -> String` returning `"Total: \(tasks.count), Pending: \(self.pending().count)"`.
3. `main.swift`:
   - Instantiate `let store = TaskStore()`.
   - Add `"Design schema"` (`Priority.high`), `"Write parser"` (`Priority.medium`), and `"Polish docs"` (`Priority.low`).
   - Test `try store.add(title: "   ")` inside a `do/catch` and print `"Caught: \(error)"`.
   - Start task `2` and complete task `1`.
   - Print `store.report()`, then print `task.summary()` for every task in `store.tasks`.
=== hint
Remember `TaskItem` is a `struct` (value type), so mutate it directly inside `tasks` via index (`tasks[i].status = ...`) rather than mutating a loop copy.
=== starter
==> main.swift <==
let store = TaskStore()

// Add 3 tasks, catch empty title error, start task 2, complete task 1, and print report + summaries

==> Models.swift <==
enum Priority: Int {
  case low = 1, medium = 2, high = 3
}

enum TaskStatus: String {
  case todo = "todo", inProgress = "in_progress", done = "done"
}

protocol Summarizable {
  func summary() -> String
}

// Implement struct TaskItem: Summarizable

==> TaskStore.swift <==
class TaskStore {
  var tasks: [TaskItem]
  var nextId: Int

  init() {
    self.tasks = []
    self.nextId = 1
  }

  // Implement add, start, complete, pending, and report
}
=== solution
==> main.swift <==
let store = TaskStore()

do {
  let _ = try store.add(title: "Design schema", priority: Priority.high)
  let _ = try store.add(title: "Write parser", priority: Priority.medium)
  let _ = try store.add(title: "Polish docs", priority: Priority.low)
  let _ = try store.start(id: 2)
  let _ = try store.complete(id: 1)
} catch {
  print("Caught: \(error)")
}

do {
  let _ = try store.add(title: "   ")
} catch {
  print("Caught: \(error)")
}

print(store.report())
for task in store.tasks {
  print(task.summary())
}

==> Models.swift <==
enum Priority: Int {
  case low = 1, medium = 2, high = 3
}

enum TaskStatus: String {
  case todo = "todo", inProgress = "in_progress", done = "done"
}

protocol Summarizable {
  func summary() -> String
}

struct TaskItem: Summarizable {
  var id: Int
  var title: String
  var priority: Priority
  var status: TaskStatus

  var isDone: Bool {
    return status == TaskStatus.done
  }

  func summary() -> String {
    return "[#\(id)] \(title) (P\(priority.rawValue)) - \(status.rawValue)"
  }
}

==> TaskStore.swift <==
class TaskStore {
  var tasks: [TaskItem]
  var nextId: Int

  init() {
    self.tasks = []
    self.nextId = 1
  }

  func add(title: String, priority: Priority = Priority.medium) throws -> TaskItem {
    guard !title.replacingOccurrences(of: " ", with: "").isEmpty else {
      throw "Title cannot be empty"
    }
    let item = TaskItem(id: nextId, title: title, priority: priority, status: TaskStatus.todo)
    nextId += 1
    tasks.append(item)
    return item
  }

  func start(id: Int) throws -> TaskItem {
    for i in 0..<tasks.count {
      if tasks[i].id == id {
        tasks[i].status = TaskStatus.inProgress
        return tasks[i]
      }
    }
    throw "Task not found"
  }

  func complete(id: Int) throws -> TaskItem {
    for i in 0..<tasks.count {
      if tasks[i].id == id {
        tasks[i].status = TaskStatus.done
        return tasks[i]
      }
    }
    throw "Task not found"
  }

  func pending() -> [TaskItem] {
    return tasks.filter { !$0.isDone }
  }

  func report() -> String {
    return "Total: \(tasks.count), Pending: \(self.pending().count)"
  }
}
=== tests
output | Catches empty title, updates statuses, and prints full report | Caught: Title cannot be empty\nTotal: 3, Pending: 2\n[#1] Design schema (P3) - done\n[#2] Write parser (P2) - in_progress\n[#3] Polish docs (P1) - todo
expr | Stores 3 tasks with 2 pending | $var("store").tasks.length === 3 && $var("store").tasks[0].status === "done" && $var("store").tasks[1].status === "inProgress"
code | Defines protocol Summarizable | /\bprotocol\s+Summarizable\b/
code | Defines class TaskStore | /\bclass\s+TaskStore\b/
code | Uses throws validation | /\bthrows\b/

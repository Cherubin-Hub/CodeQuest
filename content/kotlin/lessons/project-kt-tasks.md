---
title: Final Project: Task Engine Package
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Kotlin Fundamentals** into a multi-file **Task Engine Package**:
- `Models.kt`: `Priority` enum (`LOW`, `MEDIUM`, `HIGH`), `TaskStatus` enum (`TODO`, `IN_PROGRESS`, `DONE`), `Summarizable` interface, and `TaskItem` data class with computed `isDone` and `summary()`.
- `TaskStore.kt`: `TaskStore` class managing stateful tasks using `require` validation, `.copy(...)` updates, `.filter`, and reporting.
- `main.kt`: Orchestrates task creation, `try/catch` error handling, status transitions, and final reporting.
=== task
Complete the three Kotlin files:
1. `Models.kt`:
   - `enum class Priority(val level: Int)` with `LOW(1)`, `MEDIUM(2)`, `HIGH(3)`.
   - `enum class TaskStatus(val code: String)` with `TODO("todo")`, `IN_PROGRESS("in_progress")`, `DONE("done")`.
   - `interface Summarizable { fun summary(): String }`.
   - `data class TaskItem(val id: Int, val title: String, val priority: Priority, val status: TaskStatus) : Summarizable`:
     - Computed property `val isDone: Boolean get() = status == TaskStatus.DONE`
     - `override fun summary(): String = "[#$id] $title (P${priority.level}) - ${status.code}"`
2. `TaskStore.kt`:
   - `class TaskStore`:
     - `val tasks = mutableListOf<TaskItem>()`
     - `private var nextId = 1`
     - `fun add(title: String, priority: Priority = Priority.MEDIUM): TaskItem`:
       - Call `require(title.isNotBlank()) { "Title cannot be empty" }`.
       - Create `TaskItem(nextId++, title, priority, TaskStatus.TODO)`, append to `tasks`, and return it.
     - `fun start(id: Int): TaskItem` and `fun complete(id: Int): TaskItem`:
       - Find task index where `tasks[i].id == id`; if missing, `throw NoSuchElementException("Task not found")`.
       - Replace `tasks[i]` using `.copy(status = TaskStatus.IN_PROGRESS)` or `.copy(status = TaskStatus.DONE)` and return the updated `TaskItem`.
     - `fun pending(): List<TaskItem>` returning `tasks.filter { !it.isDone }`.
     - `fun report(): String = "Total: ${tasks.size}, Pending: ${pending().size}"`.
3. `main.kt`:
   - Use the top-level `val store = TaskStore()`.
   - Inside `fun main()`:
     - Add `"Design schema"` (`Priority.HIGH`), `"Write parser"` (`Priority.MEDIUM`), and `"Polish docs"` (`Priority.LOW`).
     - Test `store.add("   ")` inside `try / catch (e: IllegalArgumentException)` and print `"Caught: ${e.message}"`.
     - Call `store.start(2)` and `store.complete(1)`.
     - Print `store.report()`, then print `task.summary()` for every task in `store.tasks`.
=== hint
Because `TaskItem` is an immutable `data class`, update an item in `tasks` by replacing the slot with `tasks[i] = tasks[i].copy(status = ...)`.
=== starter
==> main.kt <==
val store = TaskStore()

fun main() {
  // Add 3 tasks, catch empty title error, start task 2, complete task 1, and print report + summaries
}

==> Models.kt <==
enum class Priority(val level: Int) {
  LOW(1), MEDIUM(2), HIGH(3)
}

enum class TaskStatus(val code: String) {
  TODO("todo"), IN_PROGRESS("in_progress"), DONE("done")
}

interface Summarizable {
  fun summary(): String
}

// Implement data class TaskItem(...) : Summarizable

==> TaskStore.kt <==
class TaskStore {
  val tasks = mutableListOf<TaskItem>()
  private var nextId = 1

  // Implement add, start, complete, pending, and report
}
=== solution
==> main.kt <==
val store = TaskStore()

fun main() {
  store.add("Design schema", Priority.HIGH)
  store.add("Write parser", Priority.MEDIUM)
  store.add("Polish docs", Priority.LOW)

  try {
    store.add("   ")
  } catch (e: IllegalArgumentException) {
    println("Caught: ${e.message}")
  }

  store.start(2)
  store.complete(1)

  println(store.report())
  for (task in store.tasks) {
    println(task.summary())
  }
}

==> Models.kt <==
enum class Priority(val level: Int) {
  LOW(1), MEDIUM(2), HIGH(3)
}

enum class TaskStatus(val code: String) {
  TODO("todo"), IN_PROGRESS("in_progress"), DONE("done")
}

interface Summarizable {
  fun summary(): String
}

data class TaskItem(
  val id: Int,
  val title: String,
  val priority: Priority,
  val status: TaskStatus
) : Summarizable {
  val isDone: Boolean
    get() = status == TaskStatus.DONE

  override fun summary(): String = "[#$id] $title (P${priority.level}) - ${status.code}"
}

==> TaskStore.kt <==
class TaskStore {
  val tasks = mutableListOf<TaskItem>()
  private var nextId = 1

  fun add(title: String, priority: Priority = Priority.MEDIUM): TaskItem {
    require(title.isNotBlank()) { "Title cannot be empty" }
    val item = TaskItem(nextId++, title, priority, TaskStatus.TODO)
    tasks.add(item)
    return item
  }

  fun start(id: Int): TaskItem {
    for (i in tasks.indices) {
      if (tasks[i].id == id) {
        val updated = tasks[i].copy(status = TaskStatus.IN_PROGRESS)
        tasks[i] = updated
        return updated
      }
    }
    throw NoSuchElementException("Task not found")
  }

  fun complete(id: Int): TaskItem {
    for (i in tasks.indices) {
      if (tasks[i].id == id) {
        val updated = tasks[i].copy(status = TaskStatus.DONE)
        tasks[i] = updated
        return updated
      }
    }
    throw NoSuchElementException("Task not found")
  }

  fun pending(): List<TaskItem> = tasks.filter { !it.isDone }

  fun report(): String = "Total: ${tasks.size}, Pending: ${pending().size}"
}
=== tests
output | Catches empty title, updates statuses, and prints full report | Caught: Title cannot be empty\nTotal: 3, Pending: 2\n[#1] Design schema (P3) - done\n[#2] Write parser (P2) - in_progress\n[#3] Polish docs (P1) - todo
expr | Stores 3 tasks with 2 pending | $var("store").tasks.length === 3 && $var("store").tasks[0].status === "TaskStatus.DONE" && $var("store").tasks[1].status === "TaskStatus.IN_PROGRESS"
code | Defines interface Summarizable | /\binterface\s+Summarizable\b/
code | Defines data class TaskItem | /\bdata\s+class\s+TaskItem\b/
code | Validates blank title with require | /\brequire\s*\(/

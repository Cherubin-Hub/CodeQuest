---
title: Final Project: Task Engine Package
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Java Fundamentals** into a multi-file **Task Engine Package**:
- `Models.java`: `Priority` enum (`LOW`, `MEDIUM`, `HIGH`), `TaskStatus` enum (`TODO`, `IN_PROGRESS`, `DONE`), `Summarizable` interface, and `TaskItem` record with `isDone()`, `withStatus(...)`, and `summary()`.
- `TaskStore.java`: `TaskStore` class managing an `ArrayList<TaskItem>` with `IllegalArgumentException` / `IllegalStateException` validation, `Optional` lookup, `Stream` filtering, and reporting.
- `Main.java`: Orchestrates task creation, `try/catch` error handling, status transitions, and final reporting.
=== task
Complete the three Java files:
1. `Models.java`:
   - `public enum Priority` with `LOW(1)`, `MEDIUM(2)`, `HIGH(3);` and `public int level()`.
   - `public enum TaskStatus` with `TODO("todo")`, `IN_PROGRESS("in_progress")`, `DONE("done");` and `public String code()`.
   - `public interface Summarizable { String summary(); }`.
   - `public record TaskItem(int id, String title, Priority priority, TaskStatus status) implements Summarizable`:
     - `public boolean isDone()` returning `status == TaskStatus.DONE`
     - `public TaskItem withStatus(TaskStatus next)` returning `new TaskItem(id, title, priority, next)`
     - `@Override public String summary()` returning `String.format("[#%d] %s (P%d) - %s", id, title, priority.level(), status.code())`
2. `TaskStore.java`:
   - `public class TaskStore`:
     - `public final List<TaskItem> tasks = new ArrayList<>();`
     - `private int nextId = 1;`
     - `public TaskItem add(String title, Priority priority)`:
       - If `title == null || title.isBlank()`, `throw new IllegalArgumentException("Title cannot be empty");`.
       - Create `new TaskItem(nextId++, title.trim(), priority, TaskStatus.TODO)`, add to `tasks`, and return it.
     - `public Optional<TaskItem> findById(int id)` using `.stream().filter(t -> t.id() == id).findFirst()`.
     - `public TaskItem start(int id)` and `public TaskItem complete(int id)`:
       - Find index `i` where `tasks.get(i).id() == id`; if missing, `throw new IllegalStateException("Task not found: " + id);`.
       - Replace slot with `tasks.set(i, tasks.get(i).withStatus(TaskStatus.IN_PROGRESS))` (or `DONE`) and return the updated `TaskItem`.
     - `public List<TaskItem> pending()` returning `tasks.stream().filter(t -> !t.isDone()).toList()`.
     - `public String report()` returning `"Total: " + tasks.size() + ", Pending: " + pending().size()`.
3. `Main.java`:
   - Keep `static TaskStore store = new TaskStore();`.
   - Inside `main`:
     - Add `"Design schema"` (`Priority.HIGH`), `"Write parser"` (`Priority.MEDIUM`), and `"Polish docs"` (`Priority.LOW`).
     - Test `store.add("   ", Priority.LOW)` inside `try / catch (IllegalArgumentException e)` and print `"Caught: " + e.getMessage()`.
     - Call `store.start(2)` and `store.complete(1)`.
     - Print `store.report()`, then print `task.summary()` for every task in `store.tasks`.
=== hint
Because `TaskItem` is an immutable `record`, update an entry in `tasks` by calling `tasks.set(i, tasks.get(i).withStatus(...))`.
=== starter
==> Main.java <==
public class Main {
  static TaskStore store = new TaskStore();

  public static void main(String[] args) {
    // Add 3 tasks, catch empty title error, start task 2, complete task 1, and print report + summaries
  }
}

==> Models.java <==
public enum Priority {
  LOW(1), MEDIUM(2), HIGH(3);
  private final int level;
  Priority(int level) { this.level = level; }
  public int level() { return level; }
}

public enum TaskStatus {
  TODO("todo"), IN_PROGRESS("in_progress"), DONE("done");
  private final String code;
  TaskStatus(String code) { this.code = code; }
  public String code() { return code; }
}

public interface Summarizable {
  String summary();
}

// Implement public record TaskItem(int id, String title, Priority priority, TaskStatus status) implements Summarizable

==> TaskStore.java <==
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class TaskStore {
  public final List<TaskItem> tasks = new ArrayList<>();
  private int nextId = 1;

  // Implement add, findById, start, complete, pending, and report
}
=== solution
==> Main.java <==
public class Main {
  static TaskStore store = new TaskStore();

  public static void main(String[] args) {
    store.add("Design schema", Priority.HIGH);
    store.add("Write parser", Priority.MEDIUM);
    store.add("Polish docs", Priority.LOW);

    try {
      store.add("   ", Priority.LOW);
    } catch (IllegalArgumentException e) {
      System.out.println("Caught: " + e.getMessage());
    }

    store.start(2);
    store.complete(1);

    System.out.println(store.report());
    for (TaskItem task : store.tasks) {
      System.out.println(task.summary());
    }
  }
}

==> Models.java <==
public enum Priority {
  LOW(1), MEDIUM(2), HIGH(3);
  private final int level;
  Priority(int level) { this.level = level; }
  public int level() { return level; }
}

public enum TaskStatus {
  TODO("todo"), IN_PROGRESS("in_progress"), DONE("done");
  private final String code;
  TaskStatus(String code) { this.code = code; }
  public String code() { return code; }
}

public interface Summarizable {
  String summary();
}

public record TaskItem(int id, String title, Priority priority, TaskStatus status) implements Summarizable {
  public boolean isDone() {
    return status == TaskStatus.DONE;
  }

  public TaskItem withStatus(TaskStatus next) {
    return new TaskItem(id, title, priority, next);
  }

  @Override
  public String summary() {
    return String.format("[#%d] %s (P%d) - %s", id, title, priority.level(), status.code());
  }
}

==> TaskStore.java <==
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class TaskStore {
  public final List<TaskItem> tasks = new ArrayList<>();
  private int nextId = 1;

  public TaskItem add(String title, Priority priority) {
    if (title == null || title.isBlank()) {
      throw new IllegalArgumentException("Title cannot be empty");
    }
    TaskItem item = new TaskItem(nextId++, title.trim(), priority, TaskStatus.TODO);
    tasks.add(item);
    return item;
  }

  public Optional<TaskItem> findById(int id) {
    return tasks.stream().filter(t -> t.id() == id).findFirst();
  }

  public TaskItem start(int id) {
    for (int i = 0; i < tasks.size(); i++) {
      if (tasks.get(i).id() == id) {
        TaskItem updated = tasks.get(i).withStatus(TaskStatus.IN_PROGRESS);
        tasks.set(i, updated);
        return updated;
      }
    }
    throw new IllegalStateException("Task not found: " + id);
  }

  public TaskItem complete(int id) {
    for (int i = 0; i < tasks.size(); i++) {
      if (tasks.get(i).id() == id) {
        TaskItem updated = tasks.get(i).withStatus(TaskStatus.DONE);
        tasks.set(i, updated);
        return updated;
      }
    }
    throw new IllegalStateException("Task not found: " + id);
  }

  public List<TaskItem> pending() {
    return tasks.stream().filter(t -> !t.isDone()).toList();
  }

  public String report() {
    return "Total: " + tasks.size() + ", Pending: " + pending().size();
  }
}
=== tests
output | Catches empty title, transitions statuses, and prints full report | Caught: Title cannot be empty\nTotal: 3, Pending: 2\n[#1] Design schema (P3) - done\n[#2] Write parser (P2) - in_progress\n[#3] Polish docs (P1) - todo
expr | Stores 3 tasks with 2 pending | $var("store").tasks.length === 3 && $var("store").tasks[0].status === "TaskStatus.DONE" && $var("store").tasks[1].status === "TaskStatus.IN_PROGRESS"
code | Defines interface Summarizable | /\binterface\s+Summarizable\b/
code | Defines record TaskItem | /\brecord\s+TaskItem\b/
code | Validates blank title with IllegalArgumentException | /\bthrow\s+new\s+IllegalArgumentException\b/
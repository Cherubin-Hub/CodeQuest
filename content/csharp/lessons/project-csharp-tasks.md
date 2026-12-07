---
title: Final Project: Task Engine
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **C# Fundamentals** into a multi-file **Task Engine**:
- `Models.cs`: `Priority` enum (`Low = 1`, `Medium = 2`, `High = 3`), `TaskStatus` enum (`Todo`, `InProgress`, `Done`), `ISummarizable` interface, and `TaskItem` record with computed `IsDone` and `Summary()`.
- `TaskStore.cs`: `TaskStore` class managing `List<TaskItem>` using `ArgumentException` / `KeyNotFoundException` validation, `with` expression updates, LINQ `.Where` / `.Count`, and reporting.
- `Program.cs`: Orchestrates task creation, `try / catch` error handling, status transitions, and final reporting.
=== task
Complete the three C# files:
1. `Models.cs`:
   - `public enum Priority { Low = 1, Medium = 2, High = 3 }`
   - `public enum TaskStatus { Todo, InProgress, Done }`
   - `public interface ISummarizable { string Summary(); }`
   - `public record TaskItem(int Id, string Title, Priority Priority, TaskStatus Status) : ISummarizable`:
     - Computed property `public bool IsDone => Status == TaskStatus.Done;`
     - `public string Summary() => $"[#{Id}] {Title} (P{(int)Priority}) - {Status}";`
2. `TaskStore.cs`:
   - `public class TaskStore`:
     - `public List<TaskItem> Tasks { get; } = new();`
     - `private int _nextId = 1;`
     - `public TaskItem Add(string title, Priority priority = Priority.Medium)`:
       - If `string.IsNullOrWhiteSpace(title)`, `throw new ArgumentException("Title cannot be empty");`.
       - Create `new TaskItem(_nextId++, title, priority, TaskStatus.Todo)`, add to `Tasks`, and return it.
     - `public TaskItem Start(int id)` and `public TaskItem Complete(int id)`:
       - Find index in `Tasks` where `Tasks[i].Id == id`; if missing, `throw new KeyNotFoundException("Task not found");`.
       - Replace `Tasks[i]` using `Tasks[i] with { Status = TaskStatus.InProgress }` or `TaskStatus.Done` and return the updated `TaskItem`.
     - `public List<TaskItem> Pending() => Tasks.Where(t => !t.IsDone).ToList();`
     - `public string Report() => $"Total: {Tasks.Count}, Pending: {Pending().Count}";`
3. `Program.cs`:
   - Create `var store = new TaskStore();`.
   - Add `"Design schema"` (`Priority.High`), `"Write parser"` (`Priority.Medium`), and `"Polish docs"` (`Priority.Low`).
   - Test `store.Add("   ")` inside `try / catch (ArgumentException ex)` and print `$"Caught: {ex.Message}"`.
   - Call `store.Start(2)` and `store.Complete(1)`.
   - Print `store.Report()`, then `foreach (var task in store.Tasks)` print `task.Summary()`.
=== hint
Because `TaskItem` is an immutable `record`, update an item in `Tasks` by replacing the slot: `Tasks[i] = Tasks[i] with { Status = ... };`.
=== starter
==> Program.cs <==
using System;

var store = new TaskStore();
// Add 3 tasks, catch empty title ArgumentException, start task 2, complete task 1, and print report + summaries

==> Models.cs <==
public enum Priority
{
    Low = 1,
    Medium = 2,
    High = 3
}

public enum TaskStatus
{
    Todo,
    InProgress,
    Done
}

public interface ISummarizable
{
    string Summary();
}

// Implement public record TaskItem(...) : ISummarizable

==> TaskStore.cs <==
using System;
using System.Collections.Generic;
using System.Linq;

public class TaskStore
{
    public List<TaskItem> Tasks { get; } = new();
    private int _nextId = 1;

    // Implement Add, Start, Complete, Pending, and Report
}
=== solution
==> Program.cs <==
using System;

var store = new TaskStore();
store.Add("Design schema", Priority.High);
store.Add("Write parser", Priority.Medium);
store.Add("Polish docs", Priority.Low);

try
{
    store.Add("   ");
}
catch (ArgumentException ex)
{
    Console.WriteLine($"Caught: {ex.Message}");
}

store.Start(2);
store.Complete(1);

Console.WriteLine(store.Report());
foreach (var task in store.Tasks)
{
    Console.WriteLine(task.Summary());
}

==> Models.cs <==
public enum Priority
{
    Low = 1,
    Medium = 2,
    High = 3
}

public enum TaskStatus
{
    Todo,
    InProgress,
    Done
}

public interface ISummarizable
{
    string Summary();
}

public record TaskItem(int Id, string Title, Priority Priority, TaskStatus Status) : ISummarizable
{
    public bool IsDone => Status == TaskStatus.Done;

    public string Summary() => $"[#{Id}] {Title} (P{(int)Priority}) - {Status}";
}

==> TaskStore.cs <==
using System;
using System.Collections.Generic;
using System.Linq;

public class TaskStore
{
    public List<TaskItem> Tasks { get; } = new();
    private int _nextId = 1;

    public TaskItem Add(string title, Priority priority = Priority.Medium)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new ArgumentException("Title cannot be empty");
        }
        var item = new TaskItem(_nextId++, title, priority, TaskStatus.Todo);
        Tasks.Add(item);
        return item;
    }

    public TaskItem Start(int id)
    {
        for (int i = 0; i < Tasks.Count; i++)
        {
            if (Tasks[i].Id == id)
            {
                var updated = Tasks[i] with { Status = TaskStatus.InProgress };
                Tasks[i] = updated;
                return updated;
            }
        }
        throw new KeyNotFoundException("Task not found");
    }

    public TaskItem Complete(int id)
    {
        for (int i = 0; i < Tasks.Count; i++)
        {
            if (Tasks[i].Id == id)
            {
                var updated = Tasks[i] with { Status = TaskStatus.Done };
                Tasks[i] = updated;
                return updated;
            }
        }
        throw new KeyNotFoundException("Task not found");
    }

    public List<TaskItem> Pending() => Tasks.Where(t => !t.IsDone).ToList();

    public string Report() => $"Total: {Tasks.Count}, Pending: {Pending().Count}";
}
=== tests
output | Catches empty title, updates statuses, and prints full report | Caught: Title cannot be empty\nTotal: 3, Pending: 2\n[#1] Design schema (P3) - Done\n[#2] Write parser (P2) - InProgress\n[#3] Polish docs (P1) - Todo
expr | Stores 3 tasks with expected statuses | $var("store").Tasks.length === 3 && $var("store").Tasks[0].Status === "TaskStatus.Done" && $var("store").Tasks[1].Status === "TaskStatus.InProgress"
code | Defines interface ISummarizable and record TaskItem | /\binterface\s+ISummarizable\b[\s\S]*\brecord\s+TaskItem\b/
code | Validates blank title and uses with expression | /string\.IsNullOrWhiteSpace[\s\S]*\bwith\s*\{/

## Final Project: Task Engine
- `Models.cs`: `Priority` and `TaskStatus` enums, `ISummarizable` interface, and `TaskItem` record with computed `IsDone` and `Summary()`.
- `TaskStore.cs`: `TaskStore` class managing `List<TaskItem>`, validating input with `ArgumentException`/`KeyNotFoundException`, updating tasks via `with`, and reporting with LINQ.
- `Program.cs`: Drives task creation, exception handling, status updates, and console reporting.

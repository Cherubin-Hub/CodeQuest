## Final Project: Task Engine Package
- `Models.java`: `Priority` enum, `TaskStatus` enum, `Summarizable` interface, and `TaskItem` record.
- `TaskStore.java`: `TaskStore` class managing an `ArrayList<TaskItem>`, validation, state transitions, `Stream` filtering, and `Optional` lookup.
- `Main.java`: wires `TaskStore`, handles invalid input with `try/catch`, transitions tasks, and prints the final report.
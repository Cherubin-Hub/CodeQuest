## Final Project: Task Engine Package
Unite Swift Beginner concepts in a 3-file package:
- `Models.swift`: `Priority` (`Int` enum), `TaskStatus` (`String` enum), `Summarizable` protocol, and `TaskItem` struct with computed `isDone` and `summary()`.
- `TaskStore.swift`: `TaskStore` class with `add`, `start`, `complete`, `pending`, and `report`, validating inputs with `throws` and `guard`.
- `main.swift`: Orchestrates task creation, error recovery with `do`/`catch`, status updates, and reporting.

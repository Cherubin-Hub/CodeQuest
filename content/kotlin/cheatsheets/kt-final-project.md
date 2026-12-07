## Final Project: Task Engine Package
- Split domain models (`Models.kt`), stateful manager (`TaskStore.kt`), and entry orchestration (`main.kt`) across files.
- Validate inputs with `require`, preserve immutability via `data class` `.copy()`, and handle errors cleanly with `try/catch`.

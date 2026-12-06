## Final Project: Task Board App
Build a multi-file PHP 8 **Task Board** uniting:
- `src/Task.php` (`TaskStatus` enum + `Task` class with promoted constructor properties)
- `src/TaskStore.php` (in-memory/session-backed list, filtering & status updates)
- `index.php` (`GET /tasks`, `POST /tasks` returning `201` JSON, `POST /tasks/complete`, and an escaped HTML summary at `/`)

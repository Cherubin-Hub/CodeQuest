## Final Project: Task Engine
- `models.rb`: `TaskError < StandardError`, `Summarizable` module mixin, and `TaskItem` class using `attr_accessor`, `initialize`, and `summary`.
- `task_store.rb`: `TaskStore` class managing `@tasks`, validation with `raise TaskError`, `Enumerable` filtering (`reject`/`select`/`count`), and reporting.
- `main.rb`: Loads `models` and `task_store` via `require_relative`, rescues `TaskError`, updates statuses, and prints the summary report.

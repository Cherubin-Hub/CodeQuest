## Habit Tracker recap
- Keep your list in a `signal<Habit[]>([...])`.
- Add or toggle items immutably with `.update((list) => ...)`.
- Derive stats with `computed(() => ...)` so counts stay in sync automatically.
- Render with `@for (habit of habits(); track habit.id)` and `@empty`.

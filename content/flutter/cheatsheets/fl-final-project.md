## Final Project: Habit Tracker App
- **`lib/models/habit.dart`**: `class Habit` with `id`, `title`, `streak`, `completedToday` and clean state toggle helpers.
- **`lib/widgets/habit_tile.dart`**: Reusable `StatelessWidget` rendering a `Card` + `ListTile` with `Checkbox`, streak `Chip`, and delete `IconButton` via callbacks.
- **`lib/main.dart`**: `HabitApp` + `HabitHomePage` (`StatefulWidget`) managing the habit list, `TextField` + `TextEditingController` for adding habits, filter toggle, and live completion counter.

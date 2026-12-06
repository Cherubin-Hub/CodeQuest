## Reading Multi-File Apps
- **Entry point**: Start at `lib/main.dart`, trace `import` lines into `lib/models/`, `lib/data/`, `lib/widgets/`, and `lib/screens/`.
- **Data flow**: Models define fields and helper getters/methods; parent screens own mutable state and pass data + callbacks to reusable widgets.
- **Navigation**: Inspect `Navigator.push` / `MaterialPageRoute` to see what arguments are passed into secondary screens.

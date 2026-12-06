## Interactive State
- **`StatefulWidget`**: Pairs a widget class (`createState() => _MyState()`) with a `State<T>` subclass holding mutable fields.
- **`setState`**: Wrap mutations in `setState(() { count++; })` to trigger a UI rebuild.
- **Buttons**: `ElevatedButton`, `OutlinedButton`, `TextButton`, `IconButton(icon: Icon(Icons.add), onPressed: ...)`, and `Scaffold(floatingActionButton: FloatingActionButton(...))`.
- **Toggles**: `Switch(value: flag, onChanged: (v) => setState(() => flag = v))` and `Checkbox(value: done, onChanged: (v) => ...)`.

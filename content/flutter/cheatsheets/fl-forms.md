## Forms & Conditional UI
- **`TextField` + `TextEditingController`**: Attach `controller: _ctrl` and `decoration: InputDecoration(hintText: '...')`; read `_ctrl.text` and reset with `_ctrl.clear()`.
- **Live input**: Use `onChanged: (value) => setState(() => query = value)` with `.where(...)` for instant search filtering.
- **Conditional widgets**: Use collection `if (items.isEmpty) Text('Empty') else ...` or ternary `cond ? WidgetA() : WidgetB()`.

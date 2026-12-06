## Composition & State Lifting
- **Custom props**: Accept named fields (`const Badge({super.key, required this.label});`) and read `widget.label` inside `State<T>` (plus `initState()` for initial state setup).
- **`GridView.count` & `Wrap` & `Stack`**: Multi-column grids (`crossAxisCount: 2`), wrapping tags (`Wrap(spacing: 8, children: [...])`), and layered widgets (`Stack`).
- **Lifting state**: Keep shared state in the parent `StatefulWidget` and pass callbacks (`VoidCallback` / `Function(T)`) down to child widgets.

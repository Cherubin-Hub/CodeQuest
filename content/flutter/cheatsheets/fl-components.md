## Reusable Widgets & Lists
- **`StatelessWidget`**: Immutable widget class implementing `@override Widget build(BuildContext context)`.
- **`Card` & `ListTile`**: `Card(child: ListTile(leading: ..., title: Text(...), subtitle: Text(...), trailing: ...))` with `Divider()` between sections.
- **Visual elements**: `Icon(Icons.star, color: Colors.amber, size: 24)`, `CircleAvatar(child: Text('A'))`, and `Chip(label: Text('Tag'))`.
- **`ListView.builder`**: Lazily builds scrollable rows via `ListView.builder(itemCount: items.length, itemBuilder: (context, index) => ...)`.

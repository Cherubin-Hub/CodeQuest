## Stacks, Layout and Symbols
- `VStack(spacing: 12) { ... }` arranges children vertically; `HStack(spacing: 8) { ... }` arranges children horizontally.
- `ZStack { ... }` layers views back-to-front (first child in back, last child on top).
- `Spacer()` expands to push sibling views apart; `Divider()` draws a horizontal separator line.
- Render SF Symbols with `Image(systemName: "star.fill")` and icon + text pairs with `Label("Favorites", systemImage: "heart.fill")`.

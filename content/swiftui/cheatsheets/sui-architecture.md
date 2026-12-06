## Subviews, Scrolling and Filtering
- Extract repeated UI blocks into dedicated `struct MyCard: View` components with `let` inputs and `() -> Void` callbacks.
- Wrap tall content in `ScrollView { VStack(spacing: 12) { ... } }` so users can scroll smoothly.
- Derive filtered lists with computed properties (`var filtered: [Item] { ... }`) instead of duplicating `@State` arrays.

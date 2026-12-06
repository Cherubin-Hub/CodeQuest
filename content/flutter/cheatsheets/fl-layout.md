## Layout & Spacing
- **`Column` & `Row`**: Arrange `children: [...]` vertically (`Column`) or horizontally (`Row`).
- **Alignment**: `mainAxisAlignment: MainAxisAlignment.spaceBetween` (main axis) and `crossAxisAlignment: CrossAxisAlignment.center` (cross axis).
- **`Padding` & `Container`**: Space and style widgets with `EdgeInsets.all(16)`, `EdgeInsets.symmetric(horizontal: 12, vertical: 8)`, `EdgeInsets.only(...)`, and `BoxDecoration(color: ..., borderRadius: BorderRadius.circular(12))`.
- **`Expanded` & `SizedBox`**: `Expanded(flex: 1, child: ...)` fills remaining space in a `Row`/`Column`; `SizedBox(width: 8, height: 12)` adds fixed gaps or dimensions.

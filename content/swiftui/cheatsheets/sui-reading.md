## Reading SwiftUI Code
- Start at `ContentView.swift` and trace helper models, row subviews, and `@State` properties.
- Check common bugs: missing `@State`, passing a plain value instead of a `$` binding to `TextField`/`Toggle`, or missing validation before mutating state.
- Extract duplicated `HStack`/`VStack` blocks into small reusable `View` structs.

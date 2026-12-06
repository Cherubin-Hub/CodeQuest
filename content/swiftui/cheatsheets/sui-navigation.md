## Navigation and Sheets
- Wrap a screen in `NavigationStack { ... }` and set the bar title with `.navigationTitle("Title")` on its inner root view.
- Push a new destination screen with `NavigationLink("Open") { DetailView() }`; SwiftUI provides the Back button automatically.
- Present modal overlays with `.sheet(isPresented: $showSheet) { SheetContent() }` and dismiss by setting `showSheet = false`.

---
title: Recap: Grocery Checklist
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine a custom model `struct`, `@State` array mutation, `List`, `ForEach`, `HStack`, and `Button` actions to build an interactive checklist.
=== task
1. Define `struct GroceryItem { let id: Int; let name: String; var done: Bool }`.
2. In `ContentView`, start with:
   `@State private var items = [GroceryItem(id: 1, name: "Apples", done: false), GroceryItem(id: 2, name: "Milk", done: true)]`
3. Inside `VStack(spacing: 10)`:
   - Display `Text("Remaining: \(items.filter { !$0.done }.count)")`
   - Render `List` with `ForEach(0..<items.count, id: \.self) { idx in ... }`:
     Inside each row `HStack`:
     - `Image(systemName: items[idx].done ? "checkmark.circle.fill" : "plus.circle")`
     - `Text(items[idx].name)`
     - `Spacer()`
     - `Button(items[idx].done ? "Undo" : "Done") { items[idx].done = !items[idx].done }`
=== hint
Use `ForEach(0..<items.count, id: \.self) { idx in ... }` so clicking the row button can toggle `items[idx].done = !items[idx].done`.
=== starter
import SwiftUI

struct GroceryItem {
    let id: Int
    let name: String
    var done: Bool
}

struct ContentView: View {
    @State private var items = [
        GroceryItem(id: 1, name: "Apples", done: false),
        GroceryItem(id: 2, name: "Milk", done: true)
    ]

    var body: some View {
        VStack(spacing: 10) {
            // Show Remaining count and List with toggleable GroceryItems
        }
    }
}
=== solution
import SwiftUI

struct GroceryItem {
    let id: Int
    let name: String
    var done: Bool
}

struct ContentView: View {
    @State private var items = [
        GroceryItem(id: 1, name: "Apples", done: false),
        GroceryItem(id: 2, name: "Milk", done: true)
    ]

    var body: some View {
        VStack(spacing: 10) {
            Text("Remaining: \(items.filter { !$0.done }.count)")
            List {
                ForEach(0..<items.count, id: \.self) { idx in
                    HStack {
                        Image(systemName: items[idx].done ? "checkmark.circle.fill" : "plus.circle")
                        Text(items[idx].name)
                        Spacer()
                        Button(items[idx].done ? "Undo" : "Done") {
                            items[idx].done = !items[idx].done
                        }
                    }
                }
            }
        }
    }
}
=== tests
expr | Starts with Remaining: 1 and both items | $text().includes("Remaining: 1") && $text().includes("Apples") && $text().includes("Milk")
expr | Clicking Done marks Apples complete and sets Remaining: 0 | (await $click("Done"), $text().includes("Remaining: 0") && !$text().includes("Done"))
expr | Clicking Undo marks Milk incomplete and sets Remaining: 2 | (await $click("Undo"), $text().includes("Remaining: 2"))

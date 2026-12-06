---
title: Challenge: Quick Notes App
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `NavigationStack`, search filtering, `List`, and a modal `.sheet(isPresented:)` composer into a complete **Quick Notes** app.
=== task
Build `ContentView`:
1. `@State private var notes = ["SwiftUI Layout", "State & Bindings"]`, `@State private var searchText = ""`, `@State private var showComposer = false`, `@State private var newNote = ""`.
2. Computed `var filteredNotes: [String]` filtering by `searchText` (case-insensitive).
3. Inside `NavigationStack`:
   - `VStack(spacing: 10)` with `.navigationTitle("Notes")` containing:
     - `TextField("Search notes", text: $searchText)`
     - `Button("New Note") { showComposer = true }.buttonStyle(.borderedProminent)`
     - `List(filteredNotes, id: \.self) { note in Text(note) }`
   - Attach `.sheet(isPresented: $showComposer)` containing a `VStack(spacing: 10)` with `TextField("Note title", text: $newNote)` and `Button("Add Note")` that appends `newNote` (if non-empty), clears `newNote = ""`, and closes the sheet (`showComposer = false`).
=== hint
Put `.sheet(isPresented: $showComposer)` on the `VStack` inside `NavigationStack`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var notes = ["SwiftUI Layout", "State & Bindings"]
    @State private var searchText = ""
    @State private var showComposer = false
    @State private var newNote = ""

    var body: some View {
        NavigationStack {
            VStack(spacing: 10) {
                // Add search TextField, New Note button, and filtered List
            }
            .navigationTitle("Notes")
            // Attach .sheet(isPresented: $showComposer)
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var notes = ["SwiftUI Layout", "State & Bindings"]
    @State private var searchText = ""
    @State private var showComposer = false
    @State private var newNote = ""

    var filteredNotes: [String] {
        if searchText.isEmpty {
            return notes
        }
        return notes.filter { $0.lowercased().contains(searchText.lowercased()) }
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: 10) {
                TextField("Search notes", text: $searchText)
                Button("New Note") {
                    showComposer = true
                }
                .buttonStyle(.borderedProminent)
                List(self.filteredNotes) { note in
                    Text(note)
                }
            }
            .navigationTitle("Notes")
            .sheet(isPresented: $showComposer) {
                VStack(spacing: 10) {
                    TextField("Note title", text: $newNote)
                    Button("Add Note") {
                        if !newNote.isEmpty {
                            notes.append(newNote)
                            newNote = ""
                            showComposer = false
                        }
                    }
                    .buttonStyle(.borderedProminent)
                }
            }
        }
    }
}
=== tests
expr | Shows Notes title and both initial notes | $text().includes("Notes") && $text().includes("SwiftUI Layout") && $text().includes("State & Bindings")
expr | Search filters notes cleanly | (await $type("Search notes", "State"), !$text().includes("SwiftUI Layout") && $text().includes("State & Bindings"))
expr | Adding a note via sheet appends it and closes the sheet | (await $click("New Note"), $exists('[data-view="Sheet"]') && (await $type("Note title", "Navigation"), await $click("Add Note"), !$exists('[data-view="Sheet"]') && $text().includes("Navigation")))

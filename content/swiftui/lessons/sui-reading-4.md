---
title: Add Validation to an Existing Form
kind: theory_practice
xp: 15
gems: 2
---
=== theory
Before appending user input to `@State` arrays, validate the input and surface a clear inline error message when it is blank.
=== task
In `ContentView.swift`, `saveNote()` currently appends even when `draft` is empty:
1. Update `saveNote()` so if `draft.isEmpty`, it sets `errorMessage = "Note cannot be empty"` and returns early.
2. Otherwise clear `errorMessage = ""`, append `draft` to `notes`, and reset `draft = ""`.
3. In `body`, when `!errorMessage.isEmpty`, display `Text(errorMessage).foregroundStyle(.red)`.
=== hint
Use `if draft.isEmpty { errorMessage = "Note cannot be empty"; return }` at the start of `saveNote()`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var draft = ""
    @State private var notes = ["First note"]
    @State private var errorMessage = ""

    func saveNote() {
        // Add empty-draft validation here
        notes.append(draft)
        draft = ""
    }

    var body: some View {
        VStack(spacing: 10) {
            TextField("Write a note", text: $draft)
            Button("Save") {
                saveNote()
            }
            // Show errorMessage when non-empty
            List(notes) { note in
                Text(note)
            }
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var draft = ""
    @State private var notes = ["First note"]
    @State private var errorMessage = ""

    func saveNote() {
        if draft.isEmpty {
            errorMessage = "Note cannot be empty"
            return
        }
        errorMessage = ""
        notes.append(draft)
        draft = ""
    }

    var body: some View {
        VStack(spacing: 10) {
            TextField("Write a note", text: $draft)
            Button("Save") {
                saveNote()
            }
            if !errorMessage.isEmpty {
                Text(errorMessage)
                    .foregroundStyle(.red)
            }
            List(notes) { note in
                Text(note)
            }
        }
    }
}
=== tests
expr | Shows validation error when saving blank note | (await $click("Save"), $text().includes("Note cannot be empty") && $els('[data-view="List"] > div').length === 1)
expr | Valid note clears error and appends to list | (await $click("Save"), await $type("Write a note", "Buy milk"), await $click("Save"), !$text().includes("Note cannot be empty") && $text().includes("Buy milk") && $els('[data-view="List"] > div').length === 2)

---
title: Reading a Multi-File SwiftUI App
kind: theory_practice
xp: 15
gems: 2
---
=== theory
Multi-file SwiftUI projects keep data models in dedicated files like `Models.swift` and UI screens in `ContentView.swift`:
- `Models.swift` defines `struct Book` and a helper `Book.samples()`
- `ContentView.swift` imports `SwiftUI` and renders the books in a `List`
=== task
Read `Models.swift` and `ContentView.swift`, then complete `ContentView.swift`:
1. Store `let books = Book.samples()`.
2. Inside `VStack(spacing: 10)`, display `Text("Library (\(books.count))").font(.title)` and a `List(books, id: \.id)` where each row renders `Text("\(book.title) — \(book.author)")`.
=== hint
Call `Book.samples()` from `Models.swift` and format each row string with `\(book.title) — \(book.author)`.
=== starter
==> ContentView.swift <==
import SwiftUI

struct ContentView: View {
    let books = Book.samples()

    var body: some View {
        VStack(spacing: 10) {
            // Render Library title count and List of books
        }
    }
}

==> Models.swift <==
struct Book {
    let id: Int
    let title: String
    let author: String

    static func samples() -> [Book] {
        return [
            Book(id: 1, title: "Swift Mastery", author: "L. Chen"),
            Book(id: 2, title: "Declarative UI", author: "M. Patel")
        ]
    }
}
=== solution
==> ContentView.swift <==
import SwiftUI

struct ContentView: View {
    let books = Book.samples()

    var body: some View {
        VStack(spacing: 10) {
            Text("Library (\(books.count))")
                .font(.title)
            List(books, id: \.id) { book in
                Text("\(book.title) — \(book.author)")
            }
        }
    }
}

==> Models.swift <==
struct Book {
    let id: Int
    let title: String
    let author: String

    static func samples() -> [Book] {
        return [
            Book(id: 1, title: "Swift Mastery", author: "L. Chen"),
            Book(id: 2, title: "Declarative UI", author: "M. Patel")
        ]
    }
}
=== tests
expr | Displays Library (2) header | $text().includes("Library (2)")
expr | Lists both books with title and author | $text().includes("Swift Mastery — L. Chen") && $text().includes("Declarative UI — M. Patel") && $exists('[data-view="List"]')

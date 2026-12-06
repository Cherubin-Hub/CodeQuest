---
title: Final Project: Expense Planner App
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **SwiftUI Fundamentals** into a multi-file **Expense Planner** application:
- `Models.swift` defining `enum ExpenseCategory`, `struct Expense`, `formatCurrency(_:)`, and `sampleExpenses()`
- `ExpenseRow.swift` defining `struct ExpenseRow: View` for clean, reusable rows with a deletion callback
- `ContentView.swift` combining `NavigationStack`, category filters, total calculation, `List`, a `.sheet(isPresented:)` expense composer, and a `NavigationLink` breakdown screen
=== task
Complete all three files:
1. `Models.swift`:
   - `enum ExpenseCategory: String, CaseIterable` with cases `food = "Food"`, `travel = "Travel"`, `gear = "Gear"`.
   - `struct Expense` with `let id: Int`, `let title: String`, `let amount: Double`, `let category: ExpenseCategory`.
   - `func formatCurrency(_ amount: Double) -> String` formatting cents as `"$14.50"`.
   - `func sampleExpenses() -> [Expense]` returning `Expense(id: 1, title: "Lunch", amount: 14.5, category: ExpenseCategory.food)` and `Expense(id: 2, title: "Train Ticket", amount: 25.0, category: ExpenseCategory.travel)`.
2. `ExpenseRow.swift`:
   - `struct ExpenseRow: View` with `let expense: Expense` and `let onDelete: () -> Void`.
   - Renders `HStack(spacing: 10)` with category SF Symbol (`"cart"` for food, `"arrow.right"` for travel, `"gear"` for gear), `VStack(spacing: 2)` (`Text(expense.title).bold()`, `Text(expense.category.rawValue).font(.caption).foregroundStyle(.secondary)`), `Spacer()`, `Text(formatCurrency(expense.amount)).bold()`, and `Button("Remove") { onDelete() }.buttonStyle(.bordered)`.
3. `ContentView.swift`:
   - `@State private var expenses = sampleExpenses()`, `@State private var filterCategory = "All"`, `@State private var nextId = 3`, `@State private var showAddSheet = false`, `@State private var newTitle = ""`, `@State private var newAmount = ""`, `@State private var newCategory = ExpenseCategory.food`.
   - Computed `filteredExpenses: [Expense]` and `totalSpent: Double`.
   - Inside `NavigationStack` (`.navigationTitle("Expense Planner")`):
     - Summary showing `Text("Total: \(formatCurrency(totalSpent))").font(.title2).bold()` and `Text("\(filteredExpenses.count) listed").foregroundStyle(.secondary)`.
     - Category filter `HStack` with buttons `"All"`, `"Food"`, `"Travel"`, `"Gear"`.
     - `Button("Add Expense") { showAddSheet = true }.buttonStyle(.borderedProminent)` and `NavigationLink("Breakdown") { ... }` showing totals per `ExpenseCategory`.
     - `List` with `ForEach(filteredExpenses, id: \.id)` rendering `ExpenseRow`.
     - `.sheet(isPresented: $showAddSheet)` with `TextField("Title", text: $newTitle)`, `TextField("Amount", text: $newAmount)`, category buttons (`ForEach(ExpenseCategory.allCases, id: \.rawValue)`), and `Button("Save Expense")` that validates `!newTitle.isEmpty && (Double(newAmount) ?? 0) > 0`, appends a new `Expense`, increments `nextId`, clears inputs, and dismisses the sheet.
=== hint
Use `switch` or `ExpenseCategory.food` (explicit enum name) when comparing `ExpenseCategory` values, and put `formatCurrency` in `Models.swift` so both `ExpenseRow.swift` and `ContentView.swift` can call it!
=== starter
==> ContentView.swift <==
import SwiftUI

struct ContentView: View {
    @State private var expenses = sampleExpenses()
    @State private var filterCategory = "All"
    @State private var nextId = 3
    @State private var showAddSheet = false
    @State private var newTitle = ""
    @State private var newAmount = ""
    @State private var newCategory = ExpenseCategory.food

    // Implement filteredExpenses, totalSpent, and body

    var body: some View {
        NavigationStack {
            VStack(spacing: 10) {
                Text("Expense Planner")
            }
            .navigationTitle("Expense Planner")
        }
    }
}

==> Models.swift <==
enum ExpenseCategory: String, CaseIterable {
    case food = "Food"
    case travel = "Travel"
    case gear = "Gear"
}

struct Expense {
    let id: Int
    let title: String
    let amount: Double
    let category: ExpenseCategory
}

func formatCurrency(_ amount: Double) -> String {
    return "$0.00"
}

func sampleExpenses() -> [Expense] {
    return []
}

==> ExpenseRow.swift <==
import SwiftUI

struct ExpenseRow: View {
    let expense: Expense
    let onDelete: () -> Void

    var body: some View {
        HStack {
            Text(expense.title)
        }
    }
}
=== solution
==> ContentView.swift <==
import SwiftUI

struct ContentView: View {
    @State private var expenses = sampleExpenses()
    @State private var filterCategory = "All"
    @State private var nextId = 3
    @State private var showAddSheet = false
    @State private var newTitle = ""
    @State private var newAmount = ""
    @State private var newCategory = ExpenseCategory.food

    var filteredExpenses: [Expense] {
        if filterCategory == "All" {
            return expenses
        }
        return expenses.filter { $0.category.rawValue == filterCategory }
    }

    var totalSpent: Double {
        self.filteredExpenses.reduce(0.0) { $0 + $1.amount }
    }

    func categoryTotal(_ category: ExpenseCategory) -> Double {
        expenses
            .filter { $0.category == category }
            .reduce(0.0) { $0 + $1.amount }
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: 10) {
                HStack {
                    Text("Total: \(formatCurrency(self.totalSpent))")
                        .font(.title2)
                        .bold()
                    Spacer()
                    Text("\(self.filteredExpenses.count) listed")
                        .foregroundStyle(.secondary)
                }
                HStack(spacing: 6) {
                    ForEach(["All", "Food", "Travel", "Gear"], id: \.self) { label in
                        Button(label) {
                            filterCategory = label
                        }
                        .buttonStyle(.bordered)
                    }
                }
                HStack(spacing: 8) {
                    Button("Add Expense") {
                        showAddSheet = true
                    }
                    .buttonStyle(.borderedProminent)
                    NavigationLink("Breakdown") {
                        VStack(spacing: 10) {
                            ForEach(ExpenseCategory.allCases, id: \.rawValue) { cat in
                                HStack {
                                    Text(cat.rawValue)
                                    Spacer()
                                    Text(formatCurrency(categoryTotal(cat)))
                                        .bold()
                                }
                            }
                        }
                        .padding(12)
                        .navigationTitle("Breakdown")
                    }
                }
                List {
                    ForEach(self.filteredExpenses, id: \.id) { exp in
                        ExpenseRow(expense: exp, onDelete: {
                            expenses = expenses.filter { $0.id != exp.id }
                        })
                    }
                }
            }
            .navigationTitle("Expense Planner")
            .sheet(isPresented: $showAddSheet) {
                VStack(spacing: 10) {
                    Text("New Expense")
                        .font(.headline)
                    TextField("Title", text: $newTitle)
                    TextField("Amount", text: $newAmount)
                    HStack(spacing: 6) {
                        ForEach(ExpenseCategory.allCases, id: \.rawValue) { cat in
                            Button(cat.rawValue) {
                                newCategory = cat
                            }
                            .buttonStyle(.bordered)
                        }
                    }
                    Button("Save Expense") {
                        let parsed = Double(newAmount) ?? 0
                        if !newTitle.isEmpty && parsed > 0 {
                            expenses.append(Expense(id: nextId, title: newTitle, amount: parsed, category: newCategory))
                            nextId += 1
                            newTitle = ""
                            newAmount = ""
                            showAddSheet = false
                        }
                    }
                    .buttonStyle(.borderedProminent)
                }
            }
        }
    }
}

==> Models.swift <==
enum ExpenseCategory: String, CaseIterable {
    case food = "Food"
    case travel = "Travel"
    case gear = "Gear"
}

struct Expense {
    let id: Int
    let title: String
    let amount: Double
    let category: ExpenseCategory
}

func formatCurrency(_ amount: Double) -> String {
    let cents = Int(amount * 100 + 0.5)
    let dollars = cents / 100
    let rem = cents % 100
    let pad = rem < 10 ? "0\(rem)" : "\(rem)"
    return "$\(dollars).\(pad)"
}

func sampleExpenses() -> [Expense] {
    return [
        Expense(id: 1, title: "Lunch", amount: 14.5, category: ExpenseCategory.food),
        Expense(id: 2, title: "Train Ticket", amount: 25.0, category: ExpenseCategory.travel)
    ]
}

==> ExpenseRow.swift <==
import SwiftUI

struct ExpenseRow: View {
    let expense: Expense
    let onDelete: () -> Void

    var iconName: String {
        switch expense.category {
        case .food:
            return "cart"
        case .travel:
            return "arrow.right"
        case .gear:
            return "gear"
        }
    }

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: self.iconName)
                .foregroundStyle(.blue)
            VStack(spacing: 2) {
                Text(expense.title)
                    .bold()
                Text(expense.category.rawValue)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            Spacer()
            Text(formatCurrency(expense.amount))
                .bold()
            Button("Remove") {
                onDelete()
            }
            .buttonStyle(.bordered)
        }
    }
}
=== tests
expr | Seeds 2 sample expenses totaling $39.50 | $text().includes("Expense Planner") && $text().includes("Lunch") && $text().includes("Train Ticket") && $text().includes("Total: $39.50") && $text().includes("2 listed")
expr | Category filter updates list and total | (await $click("Food"), $text().includes("Lunch") && !$text().includes("Train Ticket") && $text().includes("Total: $14.50") && $text().includes("1 listed") && (await $click("All"), $text().includes("Total: $39.50")))
expr | Add Expense sheet creates new Gear expense and updates total to $99.50 | (await $click("Add Expense"), $exists('[data-view="Sheet"]') && (await $type("Title", "Headphones"), await $type("Amount", "60"), await $click('[data-view="Sheet"] button:nth-of-type(3)'), await $click("Save Expense"), !$exists('[data-view="Sheet"]') && $text().includes("Headphones") && $text().includes("Total: $99.50")))
expr | Remove button deletes an expense and updates total | (await $click("Remove"), !$text().includes("Lunch") && $text().includes("Train Ticket") && $text().includes("Total: $25.00"))
expr | Breakdown NavigationLink pushes category totals | (await $click("Breakdown"), $navDepth() === 2 && $text().includes("Food") && $text().includes("$14.50") && $text().includes("Travel") && $text().includes("$25.00"))

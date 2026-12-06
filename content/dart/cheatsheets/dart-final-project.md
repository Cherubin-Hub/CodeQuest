## Final Project: Expense Tracker Package
- **`lib/expense.dart`**: `enum Category`, `class Expense` with named constructor parameters, `toMap()`, and `formatLine()`.
- **`lib/ledger.dart`**: `mixin Reportable` (summary formatting) and `class Ledger with Reportable` managing expenses, category totals, filtering, and `toJson()`.
- **`main.dart`**: Imports both library files, records sample expenses, runs async summary reporting, and prints formatted output + JSON export.

---
title: Final Project: Expense Tracker Package
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Dart Beginner** into a multi-file **Expense Tracker Package**:
- `lib/expense.dart`: `enum Category` and `class Expense` with named parameters, `toMap()`, and `formatLine()`
- `lib/ledger.dart`: `mixin SummaryFormatter` and `class Ledger with SummaryFormatter` managing validated expenses, category filtering, totals, formatted reports, and JSON export
- `main.dart`: async orchestration, error handling, report printing, and JSON export
=== task
Complete the three files of the Expense Tracker package:
1. `lib/expense.dart`:
   - `enum Category { food, travel, tools, other }`
   - `class Expense`:
     - `final int id; final String title; final double amount; final Category category;`
     - Named constructor `Expense({required this.id, required this.title, required this.amount, this.category = Category.other});`
     - `Map<String, dynamic> toMap()` returning `{'id': id, 'title': title, 'amount': amount, 'category': category.name}`
     - `String formatLine()` returning `'#$id [${category.name}] $title: \$${amount.toStringAsFixed(2)}'`
2. `lib/ledger.dart`:
   - `mixin SummaryFormatter` with `String formatCurrency(double value) => '\$${value.toStringAsFixed(2)}';` and `String formatHeading(String owner, int count) => '=== $owner ($count items) ===';`
   - `class Ledger with SummaryFormatter`:
     - `final String owner; final List<Expense> _items = []; int _nextId = 1;`
     - `Ledger(this.owner);`
     - `Expense addExpense({required String title, required double amount, Category category = Category.other})`: trim `title`; if empty or `amount <= 0`, `throw 'Invalid expense';`; otherwise create and store `Expense` with auto-incremented `id`.
     - `List<Expense> byCategory(Category cat)` returning matching expenses.
     - `double totalAmount()` summing all amounts via `.fold(0.0, ...)`.
     - `String buildReport()` joining `formatHeading(owner, _items.length)`, each `e.formatLine()`, and `'Total: ${formatCurrency(totalAmount())}'` with `'\n'`.
     - `String toJson()` returning `jsonEncode({'owner': owner, 'count': _items.length, 'total': totalAmount(), 'items': _items.map((e) => e.toMap()).toList()})`.
3. `main.dart`:
   - Create `ledger = Ledger('Team Ops')`, add `'Coffee'` (`4.50`, `Category.food`), `'Flight'` (`320.00`, `Category.travel`), and `'IDE License'` (`19.50`, `Category.tools`).
   - Test validation in a `try / catch`: attempt `ledger.addExpense(title: '', amount: -5.0)` and increment top-level `rejectedCount++` in `catch`.
   - Await `Future.delayed(Duration(milliseconds: 5), () => ledger.buildReport())` into top-level `finalReport`, set `exportedJson = ledger.toJson()`, and print `finalReport` followed by `exportedJson`.
=== hint
Keep `rejectedCount`, `finalReport`, and `exportedJson` as top-level variables in `main.dart`, and assign them inside `main()` after adding the 3 valid expenses and catching the invalid one.
=== starter
==> main.dart <==
import 'dart:convert';
import 'lib/expense.dart';
import 'lib/ledger.dart';

var rejectedCount = 0;
var finalReport = '';
var exportedJson = '';

Future<void> main() async {
  final ledger = Ledger('Team Ops');
  // Add Coffee ($4.50 food), Flight ($320.00 travel), IDE License ($19.50 tools)
  // Attempt an invalid expense inside try/catch to increment rejectedCount
  // Await report generation, set finalReport and exportedJson, and print both
}

==> lib/expense.dart <==
enum Category { food, travel, tools, other }

class Expense {
  final int id;
  final String title;
  final double amount;
  final Category category;

  // Add named constructor, toMap(), and formatLine()
}

==> lib/ledger.dart <==
import 'dart:convert';
import 'expense.dart';

mixin SummaryFormatter {
  String formatCurrency(double value) => '\$${value.toStringAsFixed(2)}';
  String formatHeading(String owner, int count) => '=== $owner ($count items) ===';
}

class Ledger with SummaryFormatter {
  final String owner;
  final List<Expense> _items = [];
  int _nextId = 1;

  Ledger(this.owner);

  // Implement addExpense, byCategory, totalAmount, buildReport, and toJson
}
=== solution
==> main.dart <==
import 'dart:convert';
import 'lib/expense.dart';
import 'lib/ledger.dart';

var rejectedCount = 0;
var finalReport = '';
var exportedJson = '';

Future<void> main() async {
  final ledger = Ledger('Team Ops');
  ledger.addExpense(title: 'Coffee', amount: 4.50, category: Category.food);
  ledger.addExpense(title: 'Flight', amount: 320.00, category: Category.travel);
  ledger.addExpense(title: 'IDE License', amount: 19.50, category: Category.tools);

  try {
    ledger.addExpense(title: '', amount: -5.0);
  } catch (e) {
    rejectedCount++;
  }

  finalReport = await Future.delayed(
    Duration(milliseconds: 5),
    () => ledger.buildReport(),
  );
  exportedJson = ledger.toJson();

  print(finalReport);
  print(exportedJson);
}

==> lib/expense.dart <==
enum Category { food, travel, tools, other }

class Expense {
  final int id;
  final String title;
  final double amount;
  final Category category;

  Expense({
    required this.id,
    required this.title,
    required this.amount,
    this.category = Category.other,
  });

  Map<String, dynamic> toMap() => {
    'id': id,
    'title': title,
    'amount': amount,
    'category': category.name,
  };

  String formatLine() =>
      '#$id [${category.name}] $title: \$${amount.toStringAsFixed(2)}';
}

==> lib/ledger.dart <==
import 'dart:convert';
import 'expense.dart';

mixin SummaryFormatter {
  String formatCurrency(double value) => '\$${value.toStringAsFixed(2)}';
  String formatHeading(String owner, int count) => '=== $owner ($count items) ===';
}

class Ledger with SummaryFormatter {
  final String owner;
  final List<Expense> _items = [];
  int _nextId = 1;

  Ledger(this.owner);

  Expense addExpense({
    required String title,
    required double amount,
    Category category = Category.other,
  }) {
    final cleanTitle = title.trim();
    if (cleanTitle.isEmpty || amount <= 0) {
      throw 'Invalid expense';
    }
    final exp = Expense(
      id: _nextId++,
      title: cleanTitle,
      amount: amount,
      category: category,
    );
    _items.add(exp);
    return exp;
  }

  List<Expense> byCategory(Category cat) =>
      _items.where((e) => e.category == cat).toList();

  double totalAmount() => _items.fold(0.0, (sum, e) => sum + e.amount);

  String buildReport() {
    final lines = [
      formatHeading(owner, _items.length),
      ..._items.map((e) => e.formatLine()),
      'Total: ${formatCurrency(totalAmount())}',
    ];
    return lines.join('\n');
  }

  String toJson() => jsonEncode({
    'owner': owner,
    'count': _items.length,
    'total': totalAmount(),
    'items': _items.map((e) => e.toMap()).toList(),
  });
}
=== tests
output | Prints formatted expense report and JSON export | === Team Ops (3 items) ===\n#1 [food] Coffee: $4.50\n#2 [travel] Flight: $320.00\n#3 [tools] IDE License: $19.50\nTotal: $344.00\n{"owner":"Team Ops","count":3,"total":344,"items":[{"id":1,"title":"Coffee","amount":4.5,"category":"food"},{"id":2,"title":"Flight","amount":320,"category":"travel"},{"id":3,"title":"IDE License","amount":19.5,"category":"tools"}]}
expr | Rejects invalid expense once and exports valid JSON summary | $var('rejectedCount') === 1 && (() => { const d = JSON.parse($var('exportedJson')); return d.owner === 'Team Ops' && d.count === 3 && d.total === 344 && d.items.length === 3; })()
code | Uses enum Category, mixin SummaryFormatter, and Ledger | /\benum\s+Category\b[\s\S]*\bmixin\s+SummaryFormatter\b[\s\S]*\bclass\s+Ledger\s+with\s+SummaryFormatter\b/

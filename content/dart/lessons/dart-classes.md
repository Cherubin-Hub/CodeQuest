---
title: Classes, Objects, and Static Members
kind: theory_practice
xp: 10
---
=== theory
A Dart `class` groups fields, constructors, and methods. Use **initializing formals** (`this.field`) to assign constructor parameters directly to fields, and `static` for class-level constants or helpers:
```dart
class Product {
  static const currency = 'USD';
  final String name;
  double price;

  Product(this.name, this.price);

  String summary() => '$name: $currency ${price.toStringAsFixed(2)}';
}
```
=== task
1. Define `class Book`:
   - `static const String shelf = 'Tech';`
   - `static String formatShelf(int count) => '[$shelf] $count books';`
   - `final String title;`
   - `final int pages;`
   - Constructor `Book(this.title, this.pages);`
   - Method `String describe() => '$title ($pages pp)';`
2. In `main()`:
   - Create `b1 = Book('Dart Guide', 240)` and `b2 = Book('Clean Code', 310)`.
   - Print `b1.describe()`, `b2.describe()`, and `Book.formatShelf(2)`.
=== hint
Use `static const String shelf = 'Tech';` and `static String formatShelf(int count) => '[$shelf] $count books';` (or `Book.shelf`).
=== starter
class Book {
  // Add static shelf, static formatShelf(int count), fields title & pages, constructor, and describe()
}

void main() {
  final b1 = Book('Dart Guide', 240);
  final b2 = Book('Clean Code', 310);
  print(b1.describe());
  print(b2.describe());
  print(Book.formatShelf(2));
}
=== solution
class Book {
  static const String shelf = 'Tech';

  static String formatShelf(int count) => '[${Book.shelf}] $count books';

  final String title;
  final int pages;

  Book(this.title, this.pages);

  String describe() => '$title ($pages pp)';
}

void main() {
  final b1 = Book('Dart Guide', 240);
  final b2 = Book('Clean Code', 310);
  print(b1.describe());
  print(b2.describe());
  print(Book.formatShelf(2));
}
=== tests
output | Prints both book descriptions and static shelf summary | Dart Guide (240 pp)\nClean Code (310 pp)\n[Tech] 2 books
code | Uses initializing formals this.title and static member | /\bstatic\b[\s\S]*\bthis\.title\b/

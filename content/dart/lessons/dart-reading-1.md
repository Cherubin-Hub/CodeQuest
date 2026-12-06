---
title: Reading a Multi-File Package
kind: theory_practice
xp: 10
---
=== theory
When opening an unfamiliar Dart project, start at `main.dart` and trace its imports into `lib/*.dart` to see where models, helpers, and calculations live.
=== task
Read `lib/catalog.dart` and `main.dart`.
`Catalog.averagePrice()` is already implemented in `lib/catalog.dart`, but `main.dart` still prints `'Average: TODO'`.
Update `main.dart` to call `catalog.averagePrice().toStringAsFixed(2)` and print `'Average: <value>'`.
=== hint
Replace `'Average: TODO'` in `main.dart` with `'Average: ${catalog.averagePrice().toStringAsFixed(2)}'`.
=== starter
==> main.dart <==
import 'lib/catalog.dart';

void main() {
  final catalog = Catalog([
    CatalogItem('Desk Lamp', 45.0),
    CatalogItem('Webcam', 85.0),
    CatalogItem('USB Hub', 20.0),
  ]);
  print('Items: ${catalog.count}');
  print('Average: TODO');
}

==> lib/catalog.dart <==
class CatalogItem {
  final String name;
  final double price;

  CatalogItem(this.name, this.price);
}

class Catalog {
  final List<CatalogItem> items;

  Catalog(this.items);

  int get count => items.length;

  double averagePrice() {
    if (items.isEmpty) return 0.0;
    final sum = items.fold(0.0, (acc, item) => acc + item.price);
    return sum / items.length;
  }
}
=== solution
==> main.dart <==
import 'lib/catalog.dart';

void main() {
  final catalog = Catalog([
    CatalogItem('Desk Lamp', 45.0),
    CatalogItem('Webcam', 85.0),
    CatalogItem('USB Hub', 20.0),
  ]);
  print('Items: ${catalog.count}');
  print('Average: ${catalog.averagePrice().toStringAsFixed(2)}');
}

==> lib/catalog.dart <==
class CatalogItem {
  final String name;
  final double price;

  CatalogItem(this.name, this.price);
}

class Catalog {
  final List<CatalogItem> items;

  Catalog(this.items);

  int get count => items.length;

  double averagePrice() {
    if (items.isEmpty) return 0.0;
    final sum = items.fold(0.0, (acc, item) => acc + item.price);
    return sum / items.length;
  }
}
=== tests
output | Prints item count and calculated average price | Items: 3\nAverage: 50.00
code | Calls catalog.averagePrice() | /catalog\.averagePrice\s*\(\)/

---
title: Reading a Multi-File Model App
kind: theory_practice
xp: 10
---
=== theory
Real Flutter apps split data models out of `lib/main.dart` into `lib/models/`. Start at `lib/main.dart`, follow its `import` statements, and inspect the model's fields and helper getters before updating the UI:
- `lib/models/product.dart` defines `Product` (with `formattedPrice`) and `ProductCatalog.inStock()`
- `lib/main.dart` renders the catalog header and product list
=== task
Read `lib/models/product.dart` and `lib/main.dart`, then update `lib/main.dart` so:
1. The summary `Text` displays `'In Stock: ${available.length}'` using `ProductCatalog.inStock()` (stored in `final available`).
2. Each `ListTile` displays `title: Text(p.name)` and `trailing: Text(p.formattedPrice)`.
=== hint
Use `final available = ProductCatalog.inStock();` in `build()`, then render `available[index].name` and `available[index].formattedPrice`.
=== starter
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'models/product.dart';

void main() {
  runApp(MaterialApp(home: CatalogPage()));
}

class CatalogPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final products = ProductCatalog.all();
    return Scaffold(
      appBar: AppBar(title: Text('Storefront')),
      body: Column(
        children: [
          Text('Total: ${products.length}'),
          Expanded(
            child: ListView.builder(
              itemCount: products.length,
              itemBuilder: (context, index) {
                final p = products[index];
                return ListTile(title: Text(p.name));
              },
            ),
          ),
        ],
      ),
    );
  }
}

==> lib/models/product.dart <==
class Product {
  final String name;
  final double price;
  final bool available;

  const Product({
    required this.name,
    required this.price,
    required this.available,
  });

  String get formattedPrice => '\$${price.toStringAsFixed(2)}';
}

class ProductCatalog {
  static List<Product> all() => [
    Product(name: 'Mechanical Keyboard', price: 89.5, available: true),
    Product(name: 'USB-C Hub', price: 34.0, available: false),
    Product(name: 'Desk Lamp', price: 42.0, available: true),
  ];

  static List<Product> inStock() =>
      ProductCatalog.all().where((p) => p.available).toList();
}
=== solution
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'models/product.dart';

void main() {
  runApp(MaterialApp(home: CatalogPage()));
}

class CatalogPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final available = ProductCatalog.inStock();
    return Scaffold(
      appBar: AppBar(title: Text('Storefront')),
      body: Column(
        children: [
          Text('In Stock: ${available.length}'),
          Expanded(
            child: ListView.builder(
              itemCount: available.length,
              itemBuilder: (context, index) {
                final p = available[index];
                return ListTile(
                  title: Text(p.name),
                  trailing: Text(p.formattedPrice),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

==> lib/models/product.dart <==
class Product {
  final String name;
  final double price;
  final bool available;

  const Product({
    required this.name,
    required this.price,
    required this.available,
  });

  String get formattedPrice => '\$${price.toStringAsFixed(2)}';
}

class ProductCatalog {
  static List<Product> all() => [
    Product(name: 'Mechanical Keyboard', price: 89.5, available: true),
    Product(name: 'USB-C Hub', price: 34.0, available: false),
    Product(name: 'Desk Lamp', price: 42.0, available: true),
  ];

  static List<Product> inStock() =>
      ProductCatalog.all().where((p) => p.available).toList();
}
=== tests
expr | Shows In Stock: 2 and filters out USB-C Hub | $text().includes("In Stock: 2") && $els("[data-widget='ListTile']").length === 2 && !$text().includes("USB-C Hub")
expr | Displays formatted prices from Product model | $text().includes("$89.50") && $text().includes("$42.00")
code | Calls ProductCatalog.inStock() | /ProductCatalog\.inStock\s*\(/

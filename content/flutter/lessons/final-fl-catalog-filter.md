---
title: Final Challenge: Catalog Search & Cart
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine live search (`onChanged`), category filter buttons (`Wrap`), `GridView.count`, conditional empty state, and cart state lifting into a **Catalog Search & Cart** app.
=== task
Build `CatalogFilterPage` (`StatefulWidget`) using `ProductItem` (`name`, `category`, `price`):
1. Seed 4 items:
   - `ProductItem(name: 'Headphones', category: 'Audio', price: 120)`
   - `ProductItem(name: 'Studio Mic', category: 'Audio', price: 95)`
   - `ProductItem(name: 'USB Hub', category: 'Accessories', price: 35)`
   - `ProductItem(name: 'Laptop Stand', category: 'Accessories', price: 45)`
2. Track `String query = '';`, `String activeCategory = 'All';`, and `int cartCount = 0;`.
3. Render:
   - `Text('Cart: $cartCount')`
   - `TextField(decoration: InputDecoration(hintText: 'Search products'), onChanged: ...)`
   - A `Wrap(spacing: 8)` with `OutlinedButton` / `ElevatedButton` for `'All'`, `'Audio'`, `'Accessories'` (use `.map((cat) => ...).toList()`)
   - Filter `items` by both `activeCategory` (`'All'` matches everything) and case-insensitive `query`
   - If `filtered.isEmpty`, show `Text('No matching products')`; else render `GridView.count(crossAxisCount: 2, children: filtered.map((p) => Card(...)).toList())` with `p.name`, `\$${p.price}`, and an `ElevatedButton(onPressed: () => setState(() => cartCount++), child: Text('Buy ${p.name}'))`
=== hint
Use `.map((cat) => ...).toList()` and `filtered.map((p) => ...).toList()` so each button closure captures its own item cleanly.
=== starter
import 'package:flutter/material.dart';

class ProductItem {
  final String name;
  final String category;
  final int price;

  const ProductItem({
    required this.name,
    required this.category,
    required this.price,
  });
}

void main() {
  runApp(MaterialApp(home: CatalogFilterPage()));
}

class CatalogFilterPage extends StatefulWidget {
  @override
  State<CatalogFilterPage> createState() => _CatalogFilterPageState();
}

class _CatalogFilterPageState extends State<CatalogFilterPage> {
  final items = [
    ProductItem(name: 'Headphones', category: 'Audio', price: 120),
    ProductItem(name: 'Studio Mic', category: 'Audio', price: 95),
    ProductItem(name: 'USB Hub', category: 'Accessories', price: 35),
    ProductItem(name: 'Laptop Stand', category: 'Accessories', price: 45),
  ];

  String query = '';
  String activeCategory = 'All';
  int cartCount = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Catalog')),
      // Build Cart count, Search TextField, category Wrap, and GridView.count
      body: SizedBox(),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

class ProductItem {
  final String name;
  final String category;
  final int price;

  const ProductItem({
    required this.name,
    required this.category,
    required this.price,
  });
}

void main() {
  runApp(MaterialApp(home: CatalogFilterPage()));
}

class CatalogFilterPage extends StatefulWidget {
  @override
  State<CatalogFilterPage> createState() => _CatalogFilterPageState();
}

class _CatalogFilterPageState extends State<CatalogFilterPage> {
  final items = [
    ProductItem(name: 'Headphones', category: 'Audio', price: 120),
    ProductItem(name: 'Studio Mic', category: 'Audio', price: 95),
    ProductItem(name: 'USB Hub', category: 'Accessories', price: 35),
    ProductItem(name: 'Laptop Stand', category: 'Accessories', price: 45),
  ];

  String query = '';
  String activeCategory = 'All';
  int cartCount = 0;

  @override
  Widget build(BuildContext context) {
    final categories = ['All', 'Audio', 'Accessories'];
    final filtered = items.where((p) {
      final matchesCat = activeCategory == 'All' || p.category == activeCategory;
      final matchesQuery = p.name.toLowerCase().contains(query.toLowerCase());
      return matchesCat && matchesQuery;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: Text('Catalog')),
      body: Column(
        children: [
          Text('Cart: $cartCount'),
          TextField(
            decoration: InputDecoration(hintText: 'Search products'),
            onChanged: (v) => setState(() => query = v),
          ),
          Wrap(
            spacing: 8,
            children: categories.map((cat) {
              if (cat == activeCategory) {
                return ElevatedButton(
                  onPressed: () => setState(() => activeCategory = cat),
                  child: Text(cat),
                );
              }
              return OutlinedButton(
                onPressed: () => setState(() => activeCategory = cat),
                child: Text(cat),
              );
            }).toList(),
          ),
          if (filtered.isEmpty)
            Text('No matching products')
          else
            GridView.count(
              crossAxisCount: 2,
              children: filtered.map((p) {
                return Card(
                  child: Column(
                    children: [
                      Text(p.name, style: TextStyle(fontWeight: FontWeight.bold)),
                      Text('\$${p.price}'),
                      ElevatedButton(
                        onPressed: () => setState(() => cartCount++),
                        child: Text('Buy ${p.name}'),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
        ],
      ),
    );
  }
}
=== tests
expr | Shows all 4 products and Cart: 0 initially | $els("[data-widget='Card']").length === 4 && $text().includes("Cart: 0")
expr | Category button filters to Audio and Buy increments Cart | (await $click("Audio"), $els("[data-widget='Card']").length === 2 && $text().includes("Headphones") && !$text().includes("USB Hub")) && (await $click("Buy Headphones"), $text().includes("Cart: 1"))
expr | Search query narrows results and shows empty message when none match | (await $type("Search products", "mic"), $els("[data-widget='Card']").length === 1 && $text().includes("Studio Mic")) && (await $type("Search products", "xyz"), $text().includes("No matching products"))
code | Uses GridView.count, Wrap, and where filtering | /\.where\([\s\S]*Wrap\([\s\S]*GridView\.count/

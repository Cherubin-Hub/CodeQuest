---
title: Lifting State with Callbacks
kind: theory_practice
xp: 10
---
=== theory
When multiple sibling widgets affect the same state (such as a shopping cart total), keep that state in their common parent `StatefulWidget` and pass callback functions down to child `StatelessWidget`s:

```dart
class ItemCard extends StatelessWidget {
  final String name;
  final VoidCallback onAdd;
  const ItemCard({super.key, required this.name, required this.onAdd});

  @override
  Widget build(BuildContext context) {
    return ListTile(
      title: Text(name),
      trailing: ElevatedButton(onPressed: onAdd, child: Text('Add')),
    );
  }
}
```

When the child button is tapped, it invokes `onAdd()`, which runs `setState` in the parent!
=== task
Implement state lifting in `CartPage` (`StatefulWidget`) and `ItemCard` (`StatelessWidget`):
1. `CartPage` tracks `int total = 0;` and renders `Text('Cart Items: $total')` above two `ItemCard` widgets:
   - `ItemCard(name: 'Keyboard', onAdd: () => setState(() => total++))`
   - `ItemCard(name: 'Mouse', onAdd: () => setState(() => total++))`
2. `ItemCard` takes `required this.name` (`String`) and `required this.onAdd` (`VoidCallback`) and renders a `Card` with a `Row(mainAxisAlignment: MainAxisAlignment.spaceBetween)` containing `Text(name)` and `ElevatedButton(onPressed: onAdd, child: Text('Add $name'))`.
=== hint
Pass `() => setState(() => total++)` as `onAdd:` from `_CartPageState` into each `ItemCard`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: CartPage()));
}

class CartPage extends StatefulWidget {
  @override
  State<CartPage> createState() => _CartPageState();
}

class _CartPageState extends State<CartPage> {
  int total = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Shop')),
      body: Column(
        children: [
          Text('Cart Items: $total'),
          // Render two ItemCard widgets lifting state to total
        ],
      ),
    );
  }
}

class ItemCard extends StatelessWidget {
  final String name;
  final VoidCallback onAdd;

  const ItemCard({super.key, required this.name, required this.onAdd});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(name),
          // Wire ElevatedButton to onAdd
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: CartPage()));
}

class CartPage extends StatefulWidget {
  @override
  State<CartPage> createState() => _CartPageState();
}

class _CartPageState extends State<CartPage> {
  int total = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Shop')),
      body: Column(
        children: [
          Text('Cart Items: $total'),
          ItemCard(
            name: 'Keyboard',
            onAdd: () => setState(() => total++),
          ),
          ItemCard(
            name: 'Mouse',
            onAdd: () => setState(() => total++),
          ),
        ],
      ),
    );
  }
}

class ItemCard extends StatelessWidget {
  final String name;
  final VoidCallback onAdd;

  const ItemCard({super.key, required this.name, required this.onAdd});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(name),
          ElevatedButton(
            onPressed: onAdd,
            child: Text('Add $name'),
          ),
        ],
      ),
    );
  }
}
=== tests
expr | Starts with Cart Items: 0 | $text().includes("Cart Items: 0")
expr | Clicking Add Keyboard and Add Mouse lifts state to parent total | (await $click("Add Keyboard"), $text().includes("Cart Items: 1")) && (await $click("Add Mouse"), $text().includes("Cart Items: 2"))
code | Defines ItemCard with VoidCallback onAdd | /final\s+VoidCallback\s+onAdd/

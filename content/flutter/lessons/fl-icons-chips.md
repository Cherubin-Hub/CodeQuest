---
title: Icons, CircleAvatar, and Chips
kind: theory_practice
xp: 10
---
=== theory
Flutter comes with built-in Material visual widgets:
- `Icon(Icons.star, color: Colors.amber, size: 24)` renders a symbol icon (`Icons.home`, `Icons.person`, `Icons.favorite`, `Icons.check`, etc.).
- `CircleAvatar(child: Text('A'))` creates a circular badge or avatar.
- `Chip(label: Text('Featured'))` draws a compact rounded pill tag.

These pair naturally inside `ListTile` (`leading:` and `trailing:`) and `Row`.
=== task
Build a contact card inside `Scaffold.body`:
1. A `Card` wrapping a `ListTile`:
   - `leading: CircleAvatar(child: Text('AL'))`
   - `title: Text('Ada Lovelace')`
   - `subtitle: Text('Systems Architect')`
   - `trailing: Chip(label: Text('Pro'))`
2. Below the `Card` in a `Column`, add a `Row` with `Icon(Icons.star, color: Colors.amber)` and `Text('Verified Mentor')`.
=== hint
Wrap the `Card` and the `Row` inside a `Column(children: [...])`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Member')),
        body: Column(
          children: [
            // Add Card with ListTile (CircleAvatar + Chip) and Row with Icon
          ],
        ),
      ),
    ),
  );
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Member')),
        body: Column(
          children: [
            Card(
              child: ListTile(
                leading: CircleAvatar(child: Text('AL')),
                title: Text('Ada Lovelace'),
                subtitle: Text('Systems Architect'),
                trailing: Chip(label: Text('Pro')),
              ),
            ),
            Row(
              children: [
                Icon(Icons.star, color: Colors.amber),
                Text('Verified Mentor'),
              ],
            ),
          ],
        ),
      ),
    ),
  );
}
=== tests
expr | Renders ListTile with CircleAvatar initials and Pro Chip | $text().includes("AL") && $text().includes("Ada Lovelace") && $text().includes("Pro")
expr | Renders star Icon and Verified Mentor text | $exists("[data-widget='Icon']") && $text().includes("Verified Mentor")
code | Uses CircleAvatar, Chip, and Icons.star | /CircleAvatar[\s\S]*Chip[\s\S]*Icons\.star/

---
title: Reading a Reusable Widget Library
kind: theory_practice
xp: 10
---
=== theory
Reusable UI components live under `lib/widgets/`. Before editing a screen, read the widget file to see its required parameters, optional parameters, and default values:
- `lib/widgets/stat_card.dart` defines `StatCard` with `label`, `value`, `icon`, and optional `subtitle`
- `lib/main.dart` composes `StatCard` inside a `GridView.count`
=== task
Inspect `lib/widgets/stat_card.dart` and update `lib/main.dart` so the `GridView.count` renders two `StatCard`s:
1. Update the `'XP'` card to pass `subtitle: 'Daily Goal'`
2. Add a second `StatCard(label: 'Streak', value: '7 days', icon: Icons.star, subtitle: 'Personal Best')`
=== hint
Check `StatCard`'s constructor in `lib/widgets/stat_card.dart`: `subtitle` is an optional `String?` named parameter.
=== starter
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'widgets/stat_card.dart';

void main() {
  runApp(MaterialApp(home: StatsPage()));
}

class StatsPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Progress')),
      body: GridView.count(
        crossAxisCount: 2,
        children: [
          StatCard(label: 'XP', value: '450', icon: Icons.favorite),
          // Add subtitle to XP card and add the Streak StatCard
        ],
      ),
    );
  }
}

==> lib/widgets/stat_card.dart <==
import 'package:flutter/material.dart';

class StatCard extends StatelessWidget {
  final String label;
  final String value;
  final dynamic icon;
  final String? subtitle;

  const StatCard({
    super.key,
    required this.label,
    required this.value,
    required this.icon,
    this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(label, style: TextStyle(fontWeight: FontWeight.bold)),
                Icon(icon, color: Colors.indigo),
              ],
            ),
            SizedBox(height: 8),
            Text(value, style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
            if (subtitle != null) Text(subtitle!, style: TextStyle(color: Colors.grey)),
          ],
        ),
      ),
    );
  }
}
=== solution
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'widgets/stat_card.dart';

void main() {
  runApp(MaterialApp(home: StatsPage()));
}

class StatsPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Progress')),
      body: GridView.count(
        crossAxisCount: 2,
        children: [
          StatCard(
            label: 'XP',
            value: '450',
            icon: Icons.favorite,
            subtitle: 'Daily Goal',
          ),
          StatCard(
            label: 'Streak',
            value: '7 days',
            icon: Icons.star,
            subtitle: 'Personal Best',
          ),
        ],
      ),
    );
  }
}

==> lib/widgets/stat_card.dart <==
import 'package:flutter/material.dart';

class StatCard extends StatelessWidget {
  final String label;
  final String value;
  final dynamic icon;
  final String? subtitle;

  const StatCard({
    super.key,
    required this.label,
    required this.value,
    required this.icon,
    this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(label, style: TextStyle(fontWeight: FontWeight.bold)),
                Icon(icon, color: Colors.indigo),
              ],
            ),
            SizedBox(height: 8),
            Text(value, style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
            if (subtitle != null) Text(subtitle!, style: TextStyle(color: Colors.grey)),
          ],
        ),
      ),
    );
  }
}
=== tests
expr | Renders two StatCards with XP and Streak data | $els("[data-widget='Card']").length === 2 && $text().includes("450") && $text().includes("Daily Goal") && $text().includes("7 days") && $text().includes("Personal Best")
code | Uses StatCard with subtitle parameter | /StatCard\([\s\S]*subtitle:\s*['"]Daily Goal['"][\s\S]*subtitle:\s*['"]Personal Best['"]/

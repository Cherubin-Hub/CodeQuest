---
title: Enums and Extension Methods
kind: theory_practice
xp: 15
---
=== theory
Dart **enums** represent fixed sets of values and can carry fields via `const` constructors (`Priority.high.weight`). **Extensions** add methods or getters to existing types without modifying them:
```dart
enum Priority {
  low(1),
  high(3);

  final int weight;
  const Priority(this.weight);
}

extension StringX on String {
  String capitalizeFirst() {
    if (this.isEmpty) return this;
    return this.substring(0, 1).toUpperCase() + this.substring(1);
  }
}
```
=== task
1. Define enhanced `enum Plan`:
   - `free(0)`, `pro(19)`, `team(49);`
   - `final int monthlyPrice;`
   - `const Plan(this.monthlyPrice);`
2. Define `extension TitleCase on String`:
   - `String toTitle() => this.isEmpty ? this : this.substring(0, 1).toUpperCase() + this.substring(1).toLowerCase();`
3. In `main()`:
   - Set `final plan = Plan.pro;`
   - Print `'${plan.name.toTitle()}: \$${plan.monthlyPrice}/mo'`
   - Print `'Plans: ${Plan.values.length}'`
=== hint
Access the enum entry's name via `plan.name` and call your `.toTitle()` extension on it.
=== starter
// Define enum Plan and extension TitleCase on String

void main() {
  final plan = Plan.pro;
  print('${plan.name.toTitle()}: \$${plan.monthlyPrice}/mo');
  print('Plans: ${Plan.values.length}');
}
=== solution
enum Plan {
  free(0),
  pro(19),
  team(49);

  final int monthlyPrice;
  const Plan(this.monthlyPrice);
}

extension TitleCase on String {
  String toTitle() {
    if (this.isEmpty) return this;
    return this.substring(0, 1).toUpperCase() + this.substring(1).toLowerCase();
  }
}

void main() {
  final plan = Plan.pro;
  print('${plan.name.toTitle()}: \$${plan.monthlyPrice}/mo');
  print('Plans: ${Plan.values.length}');
}
=== tests
output | Prints capitalized plan name, monthly price, and count | Pro: $19/mo\nPlans: 3
code | Defines enhanced enum and extension on String | /\benum\s+Plan\b[\s\S]*\bextension\s+TitleCase\s+on\s+String\b/

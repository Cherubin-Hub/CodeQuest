---
title: Abstract Classes and Interfaces
kind: theory_practice
xp: 15
---
=== theory
An `abstract class` defines a contract (methods without bodies) that concrete subclasses `extends` or `implements`:
```dart
abstract class Shape {
  double area();
  String describe() => 'Area: ${area().toStringAsFixed(1)}';
}

class Circle extends Shape {
  final double radius;
  Circle(this.radius);

  @override
  double area() => 3.14 * radius * radius;
}
```
Use `implements` when a class promises to provide every method of an interface from scratch.
=== task
1. Define `abstract class DiscountRule` with:
   - `double apply(double price);`
   - `String label();`
2. Implement `class PercentDiscount implements DiscountRule`:
   - `final double percent;` (e.g. `0.2` for 20%)
   - `PercentDiscount(this.percent);`
   - `apply(double price)` returning `price * (1 - percent)`
   - `label()` returning `'${(percent * 100).round()}% off'`
3. Implement `class FlatDiscount implements DiscountRule`:
   - `final double off;`
   - `FlatDiscount(this.off);`
   - `apply(double price)` returning `price - off < 0 ? 0.0 : price - off`
   - `label()` returning `'\$$off off'`
4. In `main()`, loop over `final List<DiscountRule> rules = [PercentDiscount(0.2), FlatDiscount(15.0)];` on `price = 100.0` and print `'${r.label()} -> ${r.apply(100.0).toStringAsFixed(2)}'`.
=== hint
Both `PercentDiscount` and `FlatDiscount` implement `apply` and `label` with `@override`.
=== starter
abstract class DiscountRule {
  double apply(double price);
  String label();
}

// Implement PercentDiscount and FlatDiscount

void main() {
  final List<DiscountRule> rules = [
    PercentDiscount(0.2),
    FlatDiscount(15.0),
  ];
  for (final r in rules) {
    print('${r.label()} -> ${r.apply(100.0).toStringAsFixed(2)}');
  }
}
=== solution
abstract class DiscountRule {
  double apply(double price);
  String label();
}

class PercentDiscount implements DiscountRule {
  final double percent;
  PercentDiscount(this.percent);

  @override
  double apply(double price) => price * (1 - percent);

  @override
  String label() => '${(percent * 100).round()}% off';
}

class FlatDiscount implements DiscountRule {
  final double off;
  FlatDiscount(this.off);

  @override
  double apply(double price) => price - off < 0 ? 0.0 : price - off;

  @override
  String label() => '\$${off.toInt()} off';
}

void main() {
  final List<DiscountRule> rules = [
    PercentDiscount(0.2),
    FlatDiscount(15.0),
  ];
  for (final r in rules) {
    print('${r.label()} -> ${r.apply(100.0).toStringAsFixed(2)}');
  }
}
=== tests
output | Prints discounted totals for both implementations | 20% off -> 80.00\n$15 off -> 85.00
code | Uses abstract class and implements | /\babstract\s+class\s+DiscountRule\b[\s\S]*\bimplements\s+DiscountRule\b/

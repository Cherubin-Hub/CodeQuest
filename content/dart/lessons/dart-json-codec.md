---
title: JSON Encoding and Decoding
kind: theory_practice
xp: 15
---
=== theory
Dart's `dart:convert` library provides `jsonDecode` (JSON string → `Map`/`List`) and `jsonEncode` (`Map`/`List` → JSON string):
```dart
import 'dart:convert';

final map = jsonDecode('{"name":"Ada","score":98}');
final out = jsonEncode({'ok': true, 'name': map['name']});
```
Map decoded JSON into typed model classes using `factory` constructors like `User.fromJson(Map<String, dynamic> json)`.
=== task
1. Define `class Product`:
   - `final String sku;`
   - `final int qty;`
   - `Product(this.sku, this.qty);`
   - `factory Product.fromJson(Map<String, dynamic> json) => Product(json['sku'], json['qty']);`
   - `Map<String, dynamic> toJson() => {'sku': sku, 'qty': qty};`
2. In `main()`, given `raw = '[{"sku":"PEN","qty":3},{"sku":"PAD","qty":2}]'`:
   - Decode with `jsonDecode(raw)`, map to `List<Product>`, and print `'Count: ${products.length}'`.
   - Print `jsonEncode({'totalQty': totalQty, 'first': products.first.toJson()})`.
=== hint
`final decoded = jsonDecode(raw);` returns a `List`, so you can call `.map((item) => Product.fromJson(item)).toList()`.
=== starter
import 'dart:convert';

class Product {
  final String sku;
  final int qty;

  Product(this.sku, this.qty);

  // Add factory Product.fromJson and toJson()
}

void main() {
  const raw = '[{"sku":"PEN","qty":3},{"sku":"PAD","qty":2}]';
  // Decode raw, compute totalQty, and print Count + jsonEncode summary
}
=== solution
import 'dart:convert';

class Product {
  final String sku;
  final int qty;

  Product(this.sku, this.qty);

  factory Product.fromJson(Map<String, dynamic> json) =>
      Product(json['sku'], json['qty']);

  Map<String, dynamic> toJson() => {'sku': sku, 'qty': qty};
}

void main() {
  const raw = '[{"sku":"PEN","qty":3},{"sku":"PAD","qty":2}]';
  final decoded = jsonDecode(raw);
  final products = decoded.map((item) => Product.fromJson(item)).toList();
  final totalQty = products.fold(0, (acc, p) => acc + p.qty);
  print('Count: ${products.length}');
  print(jsonEncode({'totalQty': totalQty, 'first': products.first.toJson()}));
}
=== tests
output | Decodes JSON array into Product models and encodes summary | Count: 2\n{"totalQty":5,"first":{"sku":"PEN","qty":3}}
code | Uses jsonDecode and jsonEncode | /\bjsonDecode\b[\s\S]*\bjsonEncode\b/

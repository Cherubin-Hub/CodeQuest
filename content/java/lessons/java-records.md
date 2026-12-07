---
title: Java Records
kind: theory_practice
xp: 10
---
=== theory
Introduced in Java 16, a `record` is a concise immutable data carrier:
```java
record Point(int x, int y) {
  public int sum() { return x + y; }
}
```
Java automatically generates `private final` fields, a canonical constructor, component accessors (`p.x()`, `p.y()`), value-based `equals(...)`, and `toString()` (`Point[x=3, y=4]`). You can also add custom methods or a compact constructor `public Point { ... }` to validate inputs.
=== task
1. Define `record Product(String name, int price, int stock)`:
   - Add a method `public int totalValue()` returning `price * stock`.
   - Add a method `public Product withStock(int nextStock)` returning `new Product(name, price, nextStock)`.
2. In `main`:
   - Create `Product p1 = new Product("Desk", 120, 3);` and `Product p2 = new Product("Desk", 120, 3);`.
   - Create `Product p3 = p1.withStock(5);`.
   - Print `"Equal=" + p1.equals(p2) + " Val1=" + p1.totalValue() + " Val3=" + p3.totalValue()`.
   - Print `p1` (tests generated `toString()`).
=== hint
Record accessor methods are named after the components (`name()`, `price()`, `stock()`), and fields are directly accessible inside record methods too.
=== starter
// Define record Product(String name, int price, int stock) with totalValue() and withStock(int)

public class Main {
  public static void main(String[] args) {
    // Create p1, p2, p3 and print equality, values, and p1
  }
}
=== solution
record Product(String name, int price, int stock) {
  public int totalValue() {
    return price * stock;
  }

  public Product withStock(int nextStock) {
    return new Product(name, price, nextStock);
  }
}

public class Main {
  public static void main(String[] args) {
    Product p1 = new Product("Desk", 120, 3);
    Product p2 = new Product("Desk", 120, 3);
    Product p3 = p1.withStock(5);
    System.out.println("Equal=" + p1.equals(p2) + " Val1=" + p1.totalValue() + " Val3=" + p3.totalValue());
    System.out.println(p1);
  }
}
=== tests
output | Prints record equality, computed values, and toString | Equal=true Val1=360 Val3=600\nProduct[name=Desk, price=120, stock=3]
code | Uses Java record with custom methods | /\brecord\s+Product\s*\(/
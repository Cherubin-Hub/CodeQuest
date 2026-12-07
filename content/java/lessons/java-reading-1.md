---
title: Reading a Multi-File Product Catalog
kind: theory_practice
xp: 10
---
=== theory
When reading a multi-file Java project, inspect model files like `Models.java` first to see the `record` components and helper methods available to `Main.java`.
=== task
Read `Models.java` and `Main.java`, then complete `Main.java`:
1. Filter `catalog` using `.stream()` to items where `p.stock() > 0` into `List<Product> available`.
2. Compute `int grandTotal` by mapping `Product::totalValue` and reducing with `0, (a, b) -> a + b`.
3. Print `"Available: " + available.size() + ", Value: " + grandTotal`.
=== hint
Notice `Product` in `Models.java` already defines `public int totalValue()` (`price * stock`).
=== starter
==> Main.java <==
import java.util.List;

public class Main {
  public static void main(String[] args) {
    List<Product> catalog = List.of(
      new Product("Keyboard", 80, 2),
      new Product("Monitor", 300, 0),
      new Product("Mouse", 40, 3)
    );
    // Filter in-stock products, sum totalValue via Stream, and print summary
  }
}

==> Models.java <==
public record Product(String name, int price, int stock) {
  public int totalValue() {
    return price * stock;
  }
}
=== solution
==> Main.java <==
import java.util.List;

public class Main {
  public static void main(String[] args) {
    List<Product> catalog = List.of(
      new Product("Keyboard", 80, 2),
      new Product("Monitor", 300, 0),
      new Product("Mouse", 40, 3)
    );
    List<Product> available = catalog.stream()
      .filter(p -> p.stock() > 0)
      .toList();
    int grandTotal = available.stream()
      .map(Product::totalValue)
      .reduce(0, (a, b) -> a + b);
    System.out.println("Available: " + available.size() + ", Value: " + grandTotal);
  }
}

==> Models.java <==
public record Product(String name, int price, int stock) {
  public int totalValue() {
    return price * stock;
  }
}
=== tests
output | Prints Available: 2, Value: 280 | Available: 2, Value: 280
code | Uses Stream filter, map(Product::totalValue), and reduce | /\.stream\s*\([\s\S]*\.filter\s*\([\s\S]*totalValue[\s\S]*\.reduce\s*\(/
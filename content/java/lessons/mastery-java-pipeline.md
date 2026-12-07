---
title: Challenge: Order Stream & Optional Pipeline
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine records/methods, Streams, `Collectors.joining`, and `Optional` into an **Order Pipeline**.
=== task
Given `record Order(String sku, int amount, boolean paid) {}`:
1. Write `static Optional<Order> largestPaid(List<Order> orders)` using `.stream().filter(Order::paid).max((a, b) -> Integer.compare(a.amount(), b.amount()))` (or `Comparator.comparing(Order::amount)`).
2. In `main`:
   - Create `List<Order> orders = List.of(new Order("A1", 50, true), new Order("B2", 120, false), new Order("C3", 90, true), new Order("D4", 30, true));`.
   - Use Streams to join SKUs of paid orders with `amount >= 40`, sorted alphabetically, via `Collectors.joining(",")` into `String qualified`.
   - Compute total paid revenue with `.stream().filter(Order::paid).map(Order::amount).reduce(0, (a, b) -> a + b)` into `int revenue`.
   - Format the top paid order with `largestPaid(orders).map(o -> o.sku() + ":" + o.amount()).orElse("none")` into `String top`.
   - Print `"Qualified=" + qualified`, `"Revenue=" + revenue`, and `"Top=" + top`.
=== hint
Use `o -> o.paid()` or `Order::paid` in `.filter(...)`, and `Comparator.comparing(Order::amount)` with `.max(...)`.
=== starter
import java.util.*;
import java.util.stream.Collectors;

record Order(String sku, int amount, boolean paid) {}

public class Main {
  static Optional<Order> largestPaid(List<Order> orders) {
    return Optional.empty();
  }

  public static void main(String[] args) {
    List<Order> orders = List.of(
      new Order("A1", 50, true),
      new Order("B2", 120, false),
      new Order("C3", 90, true),
      new Order("D4", 30, true)
    );
    // Compute qualified, revenue, and top, then print all three lines
  }
}
=== solution
import java.util.*;
import java.util.stream.Collectors;

record Order(String sku, int amount, boolean paid) {}

public class Main {
  static Optional<Order> largestPaid(List<Order> orders) {
    return orders.stream()
      .filter(Order::paid)
      .max(Comparator.comparing(Order::amount));
  }

  public static void main(String[] args) {
    List<Order> orders = List.of(
      new Order("A1", 50, true),
      new Order("B2", 120, false),
      new Order("C3", 90, true),
      new Order("D4", 30, true)
    );
    String qualified = orders.stream()
      .filter(o -> o.paid() && o.amount() >= 40)
      .map(Order::sku)
      .sorted()
      .collect(Collectors.joining(","));
    int revenue = orders.stream()
      .filter(Order::paid)
      .map(Order::amount)
      .reduce(0, (a, b) -> a + b);
    String top = largestPaid(orders)
      .map(o -> o.sku() + ":" + o.amount())
      .orElse("none");
    System.out.println("Qualified=" + qualified);
    System.out.println("Revenue=" + revenue);
    System.out.println("Top=" + top);
  }
}
=== tests
output | Filters, reduces, and finds max paid order via Stream and Optional | Qualified=A1,C3\nRevenue=170\nTop=C3:90
code | Uses Stream pipeline, Collectors.joining, reduce, and Optional | /\.stream\s*\([\s\S]*Collectors\.joining[\s\S]*\.reduce\s*\([\s\S]*\.orElse\s*\(/
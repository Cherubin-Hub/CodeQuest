---
title: Reading a Repository with Optional & Streams
kind: theory_practice
xp: 10
---
=== theory
Repository classes encapsulate storage (`ArrayList`) and expose safe query methods returning `Optional<T>` or filtered `List<T>`.
=== task
Read `OrderRepo.java` and complete `Main.java`:
1. Create `OrderRepo repo = new OrderRepo();` and add:
   - `new Order("ORD-1", "Ada", 120)`
   - `new Order("ORD-2", "Kai", 45)`
   - `new Order("ORD-3", "Ada", 80)`
2. Look up `"ORD-2"` and `"ORD-9"` using `repo.findById(...)`, formatting `"Found: " + opt.map(o -> o.customer() + ":" + o.total()).orElse("Missing")`.
3. Call `repo.forCustomer("Ada")` and compute `int adaTotal` using `.stream().map(Order::total).reduce(0, (a, b) -> a + b)`.
4. Print `"AdaTotal=" + adaTotal`.
=== hint
Use `repo.findById("ORD-2").map(...).orElse("Missing")` without needing explicit null checks.
=== starter
==> Main.java <==
import java.util.List;

public class Main {
  public static void main(String[] args) {
    OrderRepo repo = new OrderRepo();
    // Add 3 orders, look up ORD-2 and ORD-9, and sum Ada's order totals
  }
}

==> OrderRepo.java <==
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public record Order(String id, String customer, int total) {}

public class OrderRepo {
  private final List<Order> orders = new ArrayList<>();

  public void save(Order order) {
    orders.add(order);
  }

  public Optional<Order> findById(String id) {
    return orders.stream().filter(o -> o.id().equals(id)).findFirst();
  }

  public List<Order> forCustomer(String customer) {
    return orders.stream().filter(o -> o.customer().equals(customer)).toList();
  }
}
=== solution
==> Main.java <==
import java.util.List;

public class Main {
  public static void main(String[] args) {
    OrderRepo repo = new OrderRepo();
    repo.save(new Order("ORD-1", "Ada", 120));
    repo.save(new Order("ORD-2", "Kai", 45));
    repo.save(new Order("ORD-3", "Ada", 80));

    String f2 = repo.findById("ORD-2").map(o -> o.customer() + ":" + o.total()).orElse("Missing");
    String f9 = repo.findById("ORD-9").map(o -> o.customer() + ":" + o.total()).orElse("Missing");
    System.out.println("Found: " + f2);
    System.out.println("Found: " + f9);

    int adaTotal = repo.forCustomer("Ada").stream().map(Order::total).reduce(0, (a, b) -> a + b);
    System.out.println("AdaTotal=" + adaTotal);
  }
}

==> OrderRepo.java <==
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public record Order(String id, String customer, int total) {}

public class OrderRepo {
  private final List<Order> orders = new ArrayList<>();

  public void save(Order order) {
    orders.add(order);
  }

  public Optional<Order> findById(String id) {
    return orders.stream().filter(o -> o.id().equals(id)).findFirst();
  }

  public List<Order> forCustomer(String customer) {
    return orders.stream().filter(o -> o.customer().equals(customer)).toList();
  }
}
=== tests
output | Queries OrderRepo with Optional and sums Ada's orders | Found: Kai:45\nFound: Missing\nAdaTotal=200
code | Uses repo.findById, orElse, and forCustomer | /findById\s*\([\s\S]*\.orElse\s*\([\s\S]*forCustomer\s*\(/
---
title: Challenge: Warehouse Inventory Record
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine an immutable Java `record` with defensive `IllegalArgumentException` checks and `try/catch` handling into a **Warehouse Inventory** model.
=== task
1. Define `record StockItem(String sku, String name, int qty, int unitPrice)`:
   - `public int totalValue()` returning `qty * unitPrice`.
   - `public StockItem restock(int amount)`: if `amount <= 0`, `throw new IllegalArgumentException("Invalid restock");`, otherwise return `new StockItem(sku, name, qty + amount, unitPrice)`.
   - `public StockItem sell(int amount)`:
     - If `amount <= 0`, `throw new IllegalArgumentException("Invalid qty");`
     - If `amount > qty`, `throw new IllegalArgumentException("Out of stock");`
     - Return `new StockItem(sku, name, qty - amount, unitPrice)`.
2. In `main`:
   - Create `StockItem initial = new StockItem("DK-1", "Desk", 5, 120);`.
   - Compute `StockItem updated = initial.restock(3).sell(2);` (`qty = 6`, `totalValue = 720`).
   - Attempt `updated.sell(20);` inside `try / catch (IllegalArgumentException e)` and print `"Error: " + e.getMessage()`.
   - Compute `int diff = updated.totalValue() - initial.totalValue();`.
   - Print `"Updated=" + updated.qty() + " Initial=" + initial.qty() + " Diff=" + diff`.
=== hint
Because `StockItem` is an immutable `record`, `restock` and `sell` return new `StockItem` instances and leave `initial.qty()` at `5`.
=== starter
record StockItem(String sku, String name, int qty, int unitPrice) {
  // Implement totalValue(), restock(int), and sell(int)
}

public class Main {
  public static void main(String[] args) {
    StockItem initial = new StockItem("DK-1", "Desk", 5, 120);
    // Restock 3, sell 2, catch updated.sell(20), and print summary
  }
}
=== solution
record StockItem(String sku, String name, int qty, int unitPrice) {
  public int totalValue() {
    return qty * unitPrice;
  }

  public StockItem restock(int amount) {
    if (amount <= 0) {
      throw new IllegalArgumentException("Invalid restock");
    }
    return new StockItem(sku, name, qty + amount, unitPrice);
  }

  public StockItem sell(int amount) {
    if (amount <= 0) {
      throw new IllegalArgumentException("Invalid qty");
    }
    if (amount > qty) {
      throw new IllegalArgumentException("Out of stock");
    }
    return new StockItem(sku, name, qty - amount, unitPrice);
  }
}

public class Main {
  public static void main(String[] args) {
    StockItem initial = new StockItem("DK-1", "Desk", 5, 120);
    StockItem updated = initial.restock(3).sell(2);
    try {
      updated.sell(20);
    } catch (IllegalArgumentException e) {
      System.out.println("Error: " + e.getMessage());
    }
    int diff = updated.totalValue() - initial.totalValue();
    System.out.println("Updated=" + updated.qty() + " Initial=" + initial.qty() + " Diff=" + diff);
  }
}
=== tests
output | Catches Out of stock and preserves immutable record | Error: Out of stock\nUpdated=6 Initial=5 Diff=120
code | Uses record StockItem with IllegalArgumentException validation | /\brecord\s+StockItem\b[\s\S]*throw\s+new\s+IllegalArgumentException/
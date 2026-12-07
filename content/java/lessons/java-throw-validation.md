---
title: Throwing Validation Exceptions
kind: theory_practice
xp: 10
---
=== theory
Defensive methods reject invalid inputs immediately with `throw`:
- `throw new IllegalArgumentException("...")` when an argument is invalid (negative count, blank string, out of range)
- `throw new IllegalStateException("...")` when an object is in the wrong state for an operation
=== task
1. Define `class OrderBox`:
   - `private boolean sealed = false;`
   - `private int items = 0;`
   - `public void addItems(int count)`:
     - If `sealed`, `throw new IllegalStateException("Box already sealed");`
     - If `count <= 0`, `throw new IllegalArgumentException("Count must be positive");`
     - Add `count` to `items`.
   - `public void seal()` setting `sealed = true;`
   - `public int getItems()` returning `items`.
2. In `main`:
   - Create `OrderBox box = new OrderBox();`, call `box.addItems(3);`.
   - Try `box.addItems(-2);` inside `try / catch (IllegalArgumentException e)` and print `"ArgErr: " + e.getMessage()`.
   - Call `box.seal();`, then try `box.addItems(1);` inside `try / catch (IllegalStateException e)` and print `"StateErr: " + e.getMessage()`.
   - Print `"Items=" + box.getItems()`.
=== hint
Check `if (sealed) throw new IllegalStateException("Box already sealed");` before checking `if (count <= 0)`.
=== starter
class OrderBox {
  private boolean sealed = false;
  private int items = 0;

  // Implement addItems(int count), seal(), and getItems()
}

public class Main {
  public static void main(String[] args) {
    // Test addItems(3), addItems(-2), seal(), and addItems(1) with try/catch
  }
}
=== solution
class OrderBox {
  private boolean sealed = false;
  private int items = 0;

  public void addItems(int count) {
    if (sealed) {
      throw new IllegalStateException("Box already sealed");
    }
    if (count <= 0) {
      throw new IllegalArgumentException("Count must be positive");
    }
    items += count;
  }

  public void seal() {
    sealed = true;
  }

  public int getItems() {
    return items;
  }
}

public class Main {
  public static void main(String[] args) {
    OrderBox box = new OrderBox();
    box.addItems(3);
    try {
      box.addItems(-2);
    } catch (IllegalArgumentException e) {
      System.out.println("ArgErr: " + e.getMessage());
    }
    box.seal();
    try {
      box.addItems(1);
    } catch (IllegalStateException e) {
      System.out.println("StateErr: " + e.getMessage());
    }
    System.out.println("Items=" + box.getItems());
  }
}
=== tests
output | Validates arguments and state with IllegalArgumentException and IllegalStateException | ArgErr: Count must be positive\nStateErr: Box already sealed\nItems=3
code | Throws IllegalArgumentException and IllegalStateException | /throw\s+new\s+IllegalStateException[\s\S]*throw\s+new\s+IllegalArgumentException/
---
title: Generic Classes and Methods
kind: theory_practice
xp: 10
---
=== theory
**Generics** let you write reusable classes and methods parameterized by a type `T`:
```java
class Box<T> {
  private final T value;
  Box(T value) { this.value = value; }
  T get() { return value; }
}

static <T> T firstOrDefault(List<T> items, T fallback) {
  return items.isEmpty() ? fallback : items.get(0);
}
```
=== task
1. Define `class Box<T>`:
   - `private T value;`
   - Constructor `Box(T value)`
   - `public T get()`, `public void set(T value)`, and `@Override public String toString()` returning `"Box[" + value + "]"`
2. Write generic method `static <T> List<T> reversed(List<T> items)` that returns a new `ArrayList<T>` with items in reverse order.
3. In `main`:
   - Create `Box<String> label = new Box<>("alpha");`, update it with `label.set("beta");`.
   - Call `reversed(List.of(10, 20, 30))` into `List<Integer> rev`.
   - Print `label + " rev=" + rev`.
=== hint
Iterate backwards `for (int i = items.size() - 1; i >= 0; i--)` inside `reversed` to build the reversed `ArrayList<T>`.
=== starter
import java.util.ArrayList;
import java.util.List;

// Define class Box<T>

public class Main {
  // Define static <T> List<T> reversed(List<T> items)

  public static void main(String[] args) {
    // Test Box<String> and reversed(List.of(10, 20, 30))
  }
}
=== solution
import java.util.ArrayList;
import java.util.List;

class Box<T> {
  private T value;

  public Box(T value) {
    this.value = value;
  }

  public T get() { return value; }
  public void set(T value) { this.value = value; }

  @Override
  public String toString() {
    return "Box[" + value + "]";
  }
}

public class Main {
  static <T> List<T> reversed(List<T> items) {
    ArrayList<T> out = new ArrayList<>();
    for (int i = items.size() - 1; i >= 0; i--) {
      out.add(items.get(i));
    }
    return out;
  }

  public static void main(String[] args) {
    Box<String> label = new Box<>("alpha");
    label.set("beta");
    List<Integer> rev = reversed(List.of(10, 20, 30));
    System.out.println(label + " rev=" + rev);
  }
}
=== tests
output | Runs generic Box<String> and generic reversed method | Box[beta] rev=[30, 20, 10]
expr | reversed works for strings too | $call("reversed", ["x", "y"]).join(",") === "y,x"
code | Uses generic class Box<T> and generic method <T> | /\bclass\s+Box\s*<\s*T\s*>[\s\S]*static\s*<\s*T\s*>\s*List\s*<\s*T\s*>\s+reversed/
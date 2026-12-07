---
title: ArrayList and List.of
kind: theory_practice
xp: 10
---
=== theory
`ArrayList<T>` is Java's resizable list implementation. Unlike fixed arrays, you can `.add(...)`, `.get(index)`, `.set(index, value)`, `.remove(...)`, and check `.size()`, `.contains(...)`, and `.isEmpty()`.
Use `List.of(...)` when you want a compact **immutable** list:
```java
List<String> fixed = List.of("A", "B");
ArrayList<String> items = new ArrayList<>(fixed);
```
=== task
Inside `main`:
1. Start with `List<String> base = List.of("Alpha", "Beta", "Gamma");`.
2. Create `ArrayList<String> queue = new ArrayList<>(base);`.
3. Replace index `1` (`"Beta"`) with `"Bravo"` using `.set(1, "Bravo")`.
4. Remove `"Alpha"` using `.remove("Alpha")`, then `.add("Delta")`.
5. Print `"Size=" + queue.size() + " First=" + queue.get(0) + " HasDelta=" + queue.contains("Delta")` and `queue`.
=== hint
Pass `base` into `new ArrayList<>(base)` so the new list is mutable, then call `.set`, `.remove`, and `.add`.
=== starter
import java.util.ArrayList;
import java.util.List;

public class Main {
  public static void main(String[] args) {
    List<String> base = List.of("Alpha", "Beta", "Gamma");
    // Create ArrayList from base, modify it, and print summary + queue
  }
}
=== solution
import java.util.ArrayList;
import java.util.List;

public class Main {
  public static void main(String[] args) {
    List<String> base = List.of("Alpha", "Beta", "Gamma");
    ArrayList<String> queue = new ArrayList<>(base);
    queue.set(1, "Bravo");
    queue.remove("Alpha");
    queue.add("Delta");
    System.out.println("Size=" + queue.size() + " First=" + queue.get(0) + " HasDelta=" + queue.contains("Delta"));
    System.out.println(queue);
  }
}
=== tests
output | Updates ArrayList and prints summary and contents | Size=3 First=Bravo HasDelta=true\n[Bravo, Gamma, Delta]
code | Uses ArrayList, List.of, set, remove, add | /List\.of[\s\S]*new\s+ArrayList[\s\S]*\.set\s*\([\s\S]*\.remove\s*\([\s\S]*\.add\s*\(/
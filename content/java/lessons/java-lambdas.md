---
title: Lambdas and Functional Interfaces
kind: theory_practice
xp: 10
---
=== theory
A **functional interface** has a single abstract method and can be implemented concisely with a **lambda expression**:
```java
interface IntOp {
  int apply(int a, int b);
}
IntOp add = (a, b) -> a + b;
```
Single-parameter lambdas can omit parentheses (`x -> x * 2`), and multi-statement lambdas use `{ ... }` with `return`. Collections also accept lambdas in `.forEach(...)` and `.removeIf(...)`.
=== task
1. Define `interface IntOp { int apply(int a, int b); }`.
2. Write `static int combine(int a, int b, IntOp op) { return op.apply(a, b); }`.
3. In `main`:
   - Call `combine(6, 4, (a, b) -> a * b)` into `int prod`.
   - Start with `ArrayList<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5));`, remove evens using `nums.removeIf(n -> n % 2 == 0);`.
   - Print `"Prod=" + prod + " Odds=" + nums`.
=== hint
Pass `(a, b) -> a * b` to `combine`, and `n -> n % 2 == 0` to `nums.removeIf(...)`.
=== starter
import java.util.ArrayList;
import java.util.List;

interface IntOp {
  int apply(int a, int b);
}

public class Main {
  static int combine(int a, int b, IntOp op) {
    return op.apply(a, b);
  }

  public static void main(String[] args) {
    // Use lambda with combine and removeIf, then print
  }
}
=== solution
import java.util.ArrayList;
import java.util.List;

interface IntOp {
  int apply(int a, int b);
}

public class Main {
  static int combine(int a, int b, IntOp op) {
    return op.apply(a, b);
  }

  public static void main(String[] args) {
    int prod = combine(6, 4, (a, b) -> a * b);
    ArrayList<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5));
    nums.removeIf(n -> n % 2 == 0);
    System.out.println("Prod=" + prod + " Odds=" + nums);
  }
}
=== tests
output | Applies lambda IntOp and removeIf predicate | Prod=24 Odds=[1, 3, 5]
code | Uses two-arg and one-arg lambdas | /\(\s*\w+\s*,\s*\w+\s*\)\s*->[\s\S]*\.removeIf\s*\(\s*\w+\s*->/
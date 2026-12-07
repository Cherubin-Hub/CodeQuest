---
title: Primitives, var, and Division
kind: theory_practice
xp: 10
---
=== theory
Java is statically typed. Common primitive types are `int`, `double`, `boolean`, `char`, and `long`, while text uses `String`. Use `final` for constants and `var` (Java 10+) to infer a local variable's type from its initializer:
```java
final int MAX_SCORE = 100;
var ratio = (double) 5 / 2; // 2.5
```
Watch out for **integer division**: dividing two `int` values truncates the fractional part (`5 / 2` evaluates to `2`). Cast one operand with `(double)` or use a decimal literal like `2.0` for floating-point division.
=== task
Inside `main`:
1. Declare `int total = 7;` and `int count = 2;`.
2. Compute `int intDiv = total / count;` (`3`).
3. Compute `double exactDiv = (double) total / count;` (`3.5`).
4. Declare `final char grade = 'A';` and `var active = true;`.
5. Print `"int=" + intDiv + " exact=" + exactDiv + " grade=" + grade + " active=" + active`.
=== hint
Cast `total` to `(double)` before dividing: `double exactDiv = (double) total / count;`.
=== starter
public class Main {
  public static void main(String[] args) {
    int total = 7;
    int count = 2;
    // Compute intDiv, exactDiv, declare grade and active, then print the summary
  }
}
=== solution
public class Main {
  public static void main(String[] args) {
    int total = 7;
    int count = 2;
    int intDiv = total / count;
    double exactDiv = (double) total / count;
    final char grade = 'A';
    var active = true;
    System.out.println("int=" + intDiv + " exact=" + exactDiv + " grade=" + grade + " active=" + active);
  }
}
=== tests
output | Prints integer division, double division, char, and boolean | int=3 exact=3.5 grade=A active=true
code | Uses (double) cast and final/var | /\(double\)[\s\S]*\bfinal\b[\s\S]*\bvar\b/
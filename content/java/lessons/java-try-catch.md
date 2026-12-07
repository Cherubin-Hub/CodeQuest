---
title: try, catch, and finally
kind: theory_practice
xp: 10
---
=== theory
Java handles runtime failures with `try`, `catch`, and `finally`:
```java
try {
  int n = Integer.parseInt("abc");
} catch (NumberFormatException e) {
  System.out.println("Bad number: " + e.getMessage());
} finally {
  System.out.println("Done");
}
```
The `finally` block always executes whether an exception was thrown or not, and `e.getMessage()` returns the exception's description.
=== task
Write `static String safeParsePort(String raw)`:
1. Inside `try`, parse `int port = Integer.parseInt(raw.trim());` and return `"Port=" + port`.
2. In `catch (NumberFormatException e)`, return `"Invalid:" + raw.trim()`.
In `main`:
1. Print `safeParsePort("8080")` and `safeParsePort("abc")`.
2. Also run a `try / catch (ArithmeticException e) / finally` block that computes `int x = 10 / 0;` inside `try`, prints `"Math:" + e.getMessage()` in `catch`, and prints `"Cleanup"` in `finally`.
=== hint
Catch `NumberFormatException` inside `safeParsePort` and `ArithmeticException` inside `main` alongside a `finally` block.
=== starter
public class Main {
  static String safeParsePort(String raw) {
    return "";
  }

  public static void main(String[] args) {
    System.out.println(safeParsePort("8080"));
    System.out.println(safeParsePort("abc"));
    // Run try { int x = 10 / 0; } catch (ArithmeticException e) { ... } finally { ... }
  }
}
=== solution
public class Main {
  static String safeParsePort(String raw) {
    try {
      int port = Integer.parseInt(raw.trim());
      return "Port=" + port;
    } catch (NumberFormatException e) {
      return "Invalid:" + raw.trim();
    }
  }

  public static void main(String[] args) {
    System.out.println(safeParsePort("8080"));
    System.out.println(safeParsePort("abc"));
    try {
      int x = 10 / 0;
      System.out.println(x);
    } catch (ArithmeticException e) {
      System.out.println("Math:" + e.getMessage());
    } finally {
      System.out.println("Cleanup");
    }
  }
}
=== tests
output | Catches NumberFormatException, ArithmeticException, and runs finally | Port=8080\nInvalid:abc\nMath:/ by zero\nCleanup
expr | safeParsePort handles valid and invalid strings | $call("safeParsePort", " 443 ") === "Port=443" && $call("safeParsePort", "bad") === "Invalid:bad"
code | Uses try, catch, finally, and getMessage | /\btry\s*\{[\s\S]*\bcatch\s*\([\s\S]*\.getMessage\s*\([\s\S]*\bfinally\s*\{/
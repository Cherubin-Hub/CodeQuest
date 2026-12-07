---
title: Conditionals and Ternary Operator
kind: theory_practice
xp: 10
---
=== theory
Branching in Java uses `if`, `else if`, and `else`, along with logical operators `&&`, `||`, and `!`. Always compare `String` contents with `.equals(...)` (not `==`).
For concise two-way choices, use the ternary operator `condition ? whenTrue : whenFalse`:
```java
String tier = score >= 90 ? "Gold" : "Standard";
```
=== task
Write a static helper `static String classify(String role, int points)`:
1. If `role.equals("admin") && points >= 50`, return `"Priority Admin"`.
2. Else if `points >= 80`, return `"Honor Member"`.
3. Else return `points >= 50 ? "Active" : "Starter"`.
In `main`, print `classify("admin", 60)`, `classify("user", 85)`, `classify("user", 55)`, and `classify("user", 20)`.
=== hint
Use `role.equals("admin")` to compare the string value safely, and the ternary operator `points >= 50 ? "Active" : "Starter"` in the `else` branch.
=== starter
public class Main {
  static String classify(String role, int points) {
    return "";
  }

  public static void main(String[] args) {
    System.out.println(classify("admin", 60));
    System.out.println(classify("user", 85));
    System.out.println(classify("user", 55));
    System.out.println(classify("user", 20));
  }
}
=== solution
public class Main {
  static String classify(String role, int points) {
    if (role.equals("admin") && points >= 50) {
      return "Priority Admin";
    } else if (points >= 80) {
      return "Honor Member";
    } else {
      return points >= 50 ? "Active" : "Starter";
    }
  }

  public static void main(String[] args) {
    System.out.println(classify("admin", 60));
    System.out.println(classify("user", 85));
    System.out.println(classify("user", 55));
    System.out.println(classify("user", 20));
  }
}
=== tests
output | Classifies all four role/point pairs | Priority Admin\nHonor Member\nActive\nStarter
expr | classify handles admin below 50 via ternary | $call("classify", "admin", 50) === "Priority Admin" && $call("classify", "admin", 30) === "Starter"
code | Uses equals and ternary operator | /\.equals\s*\([\s\S]*\?[\s\S]*:/
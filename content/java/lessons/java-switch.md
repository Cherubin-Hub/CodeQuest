---
title: Classic switch and Arrow Expressions
kind: theory_practice
xp: 10
---
=== theory
Java supports both the classic `switch` statement (with `case X:` and `break;`) and Java 14+ **switch expressions** using `->` (no fallthrough, returns a value):
```java
String label = switch (code) {
  case 200 -> "OK";
  case 404, 410 -> "Missing";
  default -> "Other";
};
```
You can also group classic cases (`case 6: case 7:`) when you intentionally want fallthrough.
=== task
Inside `main`:
1. Given `int day = 6;`, use a classic `switch (day)` statement with `case 6: case 7:` to set `String kind = "Weekend";` (and `default: kind = "Weekday";`).
2. Given `int status = 404;`, use a modern arrow `switch` expression to assign `String msg` (`200 -> "OK"`, `404, 410 -> "Not Found"`, `default -> "Unknown"`).
3. Print `kind + " | " + msg`.
=== hint
Remember the semicolon after a `switch` expression: `String msg = switch (status) { ... };`.
=== starter
public class Main {
  public static void main(String[] args) {
    int day = 6;
    String kind;
    // Classic switch on day

    int status = 404;
    // Arrow switch expression on status

    System.out.println(kind + " | " + msg);
  }
}
=== solution
public class Main {
  public static void main(String[] args) {
    int day = 6;
    String kind;
    switch (day) {
      case 6:
      case 7:
        kind = "Weekend";
        break;
      default:
        kind = "Weekday";
        break;
    }

    int status = 404;
    String msg = switch (status) {
      case 200 -> "OK";
      case 404, 410 -> "Not Found";
      default -> "Unknown";
    };

    System.out.println(kind + " | " + msg);
  }
}
=== tests
output | Prints Weekend and Not Found | Weekend | Not Found
code | Uses both classic break switch and arrow switch expression | /switch\s*\(\s*day\s*\)[\s\S]*break\s*;[\s\S]*switch\s*\(\s*status\s*\)[\s\S]*->/
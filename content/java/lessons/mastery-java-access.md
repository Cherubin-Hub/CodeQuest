---
title: Challenge: Access & Grade Evaluator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `switch` expressions, ternary operators, loops, arrays, and `String.format` into an **Access & Grade Evaluator**.
=== task
Implement two static methods and call them from `main`:
1. `static String accessPolicy(String user, String role, boolean locked)`:
   - If `locked` is `true`, return `"Blocked"`.
   - If `user == null || user.isBlank()`, return `"Guest"`.
   - Trim `user` and use a `switch (role == null ? "viewer" : role)` expression:
     - `"admin"` -> `name + ": Full"`
     - `"editor"` -> `name + ": Edit"`
     - `default` -> `name + ": Read"`
2. `static String averageReport(int[] scores)`:
   - Sum all elements with an enhanced `for` loop, compute `double avg = (double) sum / scores.length;`, and return `String.format("Avg=%.1f (%s)", avg, avg >= 70 ? "PASS" : "FAIL")`.
3. In `main`:
   - Print `accessPolicy("  Ada ", "admin", false)`
   - Print `accessPolicy("Kai", "editor", true)`
   - Print `accessPolicy("  ", null, false)`
   - Print `averageReport(new int[]{80, 90, 75})`
=== hint
Trim `user` after verifying `user != null && !user.isBlank()`, and use `(double) sum / scores.length` so average keeps decimals.
=== starter
public class Main {
  static String accessPolicy(String user, String role, boolean locked) {
    return "";
  }

  static String averageReport(int[] scores) {
    return "";
  }

  public static void main(String[] args) {
    System.out.println(accessPolicy("  Ada ", "admin", false));
    System.out.println(accessPolicy("Kai", "editor", true));
    System.out.println(accessPolicy("  ", null, false));
    System.out.println(averageReport(new int[]{80, 90, 75}));
  }
}
=== solution
public class Main {
  static String accessPolicy(String user, String role, boolean locked) {
    if (locked) return "Blocked";
    if (user == null || user.isBlank()) return "Guest";
    String name = user.trim();
    return switch (role == null ? "viewer" : role) {
      case "admin" -> name + ": Full";
      case "editor" -> name + ": Edit";
      default -> name + ": Read";
    };
  }

  static String averageReport(int[] scores) {
    int sum = 0;
    for (int s : scores) {
      sum += s;
    }
    double avg = (double) sum / scores.length;
    return String.format("Avg=%.1f (%s)", avg, avg >= 70 ? "PASS" : "FAIL");
  }

  public static void main(String[] args) {
    System.out.println(accessPolicy("  Ada ", "admin", false));
    System.out.println(accessPolicy("Kai", "editor", true));
    System.out.println(accessPolicy("  ", null, false));
    System.out.println(averageReport(new int[]{80, 90, 75}));
  }
}
=== tests
output | Evaluates access policies and average score report | Ada: Full\nBlocked\nGuest\nAvg=81.7 (PASS)
expr | accessPolicy defaults null role to Read | $call("accessPolicy", "Leo", null, false) === "Leo: Read"
code | Uses switch expression and String.format | /switch\s*\([\s\S]*->[\s\S]*String\.format/
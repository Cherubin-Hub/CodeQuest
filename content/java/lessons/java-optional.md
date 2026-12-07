---
title: Safe Values with Optional
kind: theory_practice
xp: 10
---
=== theory
`Optional<T>` models a value that may or may not be present without risking a `NullPointerException`:
- `Optional.of(value)` (non-null required), `Optional.ofNullable(value)`, `Optional.empty()`
- `.isPresent()`, `.orElse(fallback)`
- `.map(fn)` transforms the value only if present
=== task
1. Write `static Optional<String> findUser(Map<Integer, String> users, int id)` returning `Optional.ofNullable(users.get(id))`.
2. In `main`:
   - Build `Map<Integer, String> users = Map.of(1, "Ada", 2, "Kai");`.
   - Look up `Optional<String> u1 = findUser(users, 1);` and `Optional<String> u9 = findUser(users, 9);`.
   - Print `"Has1=" + u1.isPresent() + " Name1=" + u1.map(String::toUpperCase).orElse("NONE")`.
   - Print `"Has9=" + u9.isPresent() + " Name9=" + u9.map(String::toUpperCase).orElse("NONE")`.
   - Also create `Optional<String> fixed = Optional.of("System");` and print `"Fixed=" + fixed.orElse("NONE")`.
=== hint
`Optional.ofNullable(users.get(id))` wraps `null` cleanly as `Optional.empty()`.
=== starter
import java.util.Map;
import java.util.Optional;

public class Main {
  static Optional<String> findUser(Map<Integer, String> users, int id) {
    return Optional.empty();
  }

  public static void main(String[] args) {
    Map<Integer, String> users = Map.of(1, "Ada", 2, "Kai");
    // Look up id 1 and 9, transform with .map and .orElse, and print
  }
}
=== solution
import java.util.Map;
import java.util.Optional;

public class Main {
  static Optional<String> findUser(Map<Integer, String> users, int id) {
    return Optional.ofNullable(users.get(id));
  }

  public static void main(String[] args) {
    Map<Integer, String> users = Map.of(1, "Ada", 2, "Kai");
    Optional<String> u1 = findUser(users, 1);
    Optional<String> u9 = findUser(users, 9);
    System.out.println("Has1=" + u1.isPresent() + " Name1=" + u1.map(String::toUpperCase).orElse("NONE"));
    System.out.println("Has9=" + u9.isPresent() + " Name9=" + u9.map(String::toUpperCase).orElse("NONE"));
    Optional<String> fixed = Optional.of("System");
    System.out.println("Fixed=" + fixed.orElse("NONE"));
  }
}
=== tests
output | Safely resolves present and absent Optionals | Has1=true Name1=ADA\nHas9=false Name9=NONE\nFixed=System
code | Uses Optional.ofNullable, Optional.of, isPresent, map, and orElse | /Optional\.ofNullable[\s\S]*\.isPresent\s*\([\s\S]*\.map\s*\([\s\S]*\.orElse\s*\([\s\S]*Optional\.of\s*\(/
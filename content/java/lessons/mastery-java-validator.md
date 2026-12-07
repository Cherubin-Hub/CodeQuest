---
title: Challenge: Signup & Payload Validator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `record`, `IllegalArgumentException`, custom exceptions, and `try/catch` into a **Signup Validator**.
=== task
1. Define `class ValidationException extends Exception` with `public ValidationException(String message) { super(message); }`.
2. Define `record Signup(String email, int age) {}`.
3. Write `static Signup register(String rawEmail, String rawAge) throws ValidationException`:
   - If `rawEmail == null || !rawEmail.trim().contains("@")`, `throw new ValidationException("Invalid email");`.
   - Parse `int age` using `Integer.parseInt(rawAge.trim())`; if `NumberFormatException` is thrown, catch it and `throw new ValidationException("Age must be a number");`.
   - If `age < 13`, `throw new ValidationException("Minimum age is 13");`.
   - Return `new Signup(rawEmail.trim().toLowerCase(), age)`.
4. In `main`, validate three inputs `("  Ada@Code.dev ", "21")`, `("bad-email", "20")`, `("kai@code.dev", "10")`, printing `"OK: " + s` or `"ERR: " + e.getMessage()`.
=== hint
Wrap `Integer.parseInt(rawAge.trim())` in a `try / catch (NumberFormatException e)` inside `register` to translate parse failures into `ValidationException`.
=== starter
class ValidationException extends Exception {
  public ValidationException(String message) { super(message); }
}

record Signup(String email, int age) {}

public class Main {
  static Signup register(String rawEmail, String rawAge) throws ValidationException {
    return null;
  }

  public static void main(String[] args) {
    String[][] cases = {{"  Ada@Code.dev ", "21"}, {"bad-email", "20"}, {"kai@code.dev", "10"}};
    for (String[] c : cases) {
      try {
        Signup s = register(c[0], c[1]);
        System.out.println("OK: " + s);
      } catch (ValidationException e) {
        System.out.println("ERR: " + e.getMessage());
      }
    }
  }
}
=== solution
class ValidationException extends Exception {
  public ValidationException(String message) { super(message); }
}

record Signup(String email, int age) {}

public class Main {
  static Signup register(String rawEmail, String rawAge) throws ValidationException {
    if (rawEmail == null || !rawEmail.trim().contains("@")) {
      throw new ValidationException("Invalid email");
    }
    int age;
    try {
      age = Integer.parseInt(rawAge.trim());
    } catch (NumberFormatException e) {
      throw new ValidationException("Age must be a number");
    }
    if (age < 13) {
      throw new ValidationException("Minimum age is 13");
    }
    return new Signup(rawEmail.trim().toLowerCase(), age);
  }

  public static void main(String[] args) {
    String[][] cases = {{"  Ada@Code.dev ", "21"}, {"bad-email", "20"}, {"kai@code.dev", "10"}};
    for (String[] c : cases) {
      try {
        Signup s = register(c[0], c[1]);
        System.out.println("OK: " + s);
      } catch (ValidationException e) {
        System.out.println("ERR: " + e.getMessage());
      }
    }
  }
}
=== tests
output | Validates email, numeric age, and minimum age | OK: Signup[email=ada@code.dev, age=21]\nERR: Invalid email\nERR: Minimum age is 13
expr | register rejects non-numeric age | (() => { try { $call("register", "a@b.c", "xyz"); return false; } catch (e) { return /Age must be a number/.test(e.message); } })()
code | Throws ValidationException and parses integer safely | /NumberFormatException[\s\S]*throw\s+new\s+ValidationException/
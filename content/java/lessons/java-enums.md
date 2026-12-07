---
title: Enums with Fields and Methods
kind: theory_practice
xp: 10
---
=== theory
Java `enum` types represent fixed sets of constants and can carry fields, a constructor, and methods (separated from constants by `;`):
```java
enum Level {
  LOW(1), HIGH(3);
  private final int weight;
  Level(int weight) { this.weight = weight; }
  public int weight() { return weight; }
}
```
Built-in helpers: `Level.values()` returns an array of all constants, `Level.valueOf("HIGH")` looks up by name, and each constant has `.name()` and `.ordinal()`.
=== task
1. Define `enum HttpStatus`:
   - Constants: `OK(200, "Success")`, `NOT_FOUND(404, "Missing")`, `ERROR(500, "Server Error");`
   - Fields `private final int code;` and `private final String label;`
   - Constructor `HttpStatus(int code, String label)`
   - Methods `public int code()`, `public String label()`, and `public boolean isSuccess()` returning `code >= 200 && code < 300`.
2. In `main`:
   - Loop over `HttpStatus.values()` and print `s.code() + " " + s.name() + ": " + s.label() + " (" + s.isSuccess() + ")"`.
   - Look up `HttpStatus parsed = HttpStatus.valueOf("NOT_FOUND");` and print `"Parsed=" + parsed.code()`.
=== hint
Put a semicolon `;` after `ERROR(500, "Server Error");` before declaring the enum's fields, constructor, and methods.
=== starter
enum HttpStatus {
  // Define OK, NOT_FOUND, ERROR constants, fields, constructor, and methods
}

public class Main {
  public static void main(String[] args) {
    // Loop over HttpStatus.values() and look up HttpStatus.valueOf("NOT_FOUND")
  }
}
=== solution
enum HttpStatus {
  OK(200, "Success"),
  NOT_FOUND(404, "Missing"),
  ERROR(500, "Server Error");

  private final int code;
  private final String label;

  HttpStatus(int code, String label) {
    this.code = code;
    this.label = label;
  }

  public int code() { return code; }
  public String label() { return label; }
  public boolean isSuccess() { return code >= 200 && code < 300; }
}

public class Main {
  public static void main(String[] args) {
    for (HttpStatus s : HttpStatus.values()) {
      System.out.println(s.code() + " " + s.name() + ": " + s.label() + " (" + s.isSuccess() + ")");
    }
    HttpStatus parsed = HttpStatus.valueOf("NOT_FOUND");
    System.out.println("Parsed=" + parsed.code());
  }
}
=== tests
output | Prints all enum values and valueOf lookup | 200 OK: Success (true)\n404 NOT_FOUND: Missing (false)\n500 ERROR: Server Error (false)\nParsed=404
code | Uses enum with values() and valueOf() | /\benum\s+HttpStatus\b[\s\S]*\.values\s*\([\s\S]*\.valueOf\s*\(/
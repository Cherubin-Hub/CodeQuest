---
title: Strings and Formatting
kind: theory_practice
xp: 10
---
=== theory
Java `String` objects are immutable and provide rich built-in methods:
- `.trim()`, `.toUpperCase()`, `.toLowerCase()`, `.length()`, `.charAt(i)`
- `.substring(start, end)`, `.contains(s)`, `.replace(old, new)`
- `.isEmpty()`, `.isBlank()`, `.equals(other)`
- Static helpers: `String.join(", ", ...)`, `String.valueOf(x)`, `Integer.parseInt(s)`
- Formatted text: `String.format("%s: %.2f", name, price)` and `System.out.printf("%s: %d%n", name, qty)`
=== task
Inside `main`:
1. Start with `String raw = "  java-core  ";`.
2. Clean and transform it: `String clean = raw.trim().toUpperCase().replace("-", " ");` (`"JAVA CORE"`).
3. Parse `int code = Integer.parseInt("42");`.
4. Build `String joined = String.join("|", clean, String.valueOf(code));`.
5. Use `System.out.printf("Out=%s len=%d avg=%.2f%n", joined, clean.length(), 12.5);`.
=== hint
Remember `System.out.printf` does not append a newline automatically — include `%n` at the end of the format string.
=== starter
public class Main {
  public static void main(String[] args) {
    String raw = "  java-core  ";
    // Trim, uppercase, replace "-" with " ", parse "42", join with "|", and printf
  }
}
=== solution
public class Main {
  public static void main(String[] args) {
    String raw = "  java-core  ";
    String clean = raw.trim().toUpperCase().replace("-", " ");
    int code = Integer.parseInt("42");
    String joined = String.join("|", clean, String.valueOf(code));
    System.out.printf("Out=%s len=%d avg=%.2f%n", joined, clean.length(), 12.5);
  }
}
=== tests
output | Cleans, parses, joins, and formats with printf | Out=JAVA CORE|42 len=9 avg=12.50
code | Uses String methods, Integer.parseInt, String.join, and printf | /\.trim\s*\([\s\S]*Integer\.parseInt[\s\S]*String\.join[\s\S]*System\.out\.printf/
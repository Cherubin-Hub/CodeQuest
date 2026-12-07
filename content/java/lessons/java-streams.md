---
title: Streams and Collectors
kind: theory_practice
xp: 10
---
=== theory
The Java **Stream API** lets you build declarative data pipelines on collections:
- `.stream()` opens a stream
- `.filter(...)`, `.map(...)`, `.sorted(...)` transform elements lazily
- Terminal operations produce a result: `.toList()`, `.count()`, `.reduce(0, Integer::sum)`, `.forEach(...)`, or `.collect(Collectors.joining(", "))`
=== task
Inside `main`, given `List<String> words = List.of("  java ", "go", " streams ", "c", "lambda");`:
1. Build `List<String> clean = words.stream().map(String::trim).filter(w -> w.length() >= 4).map(String::toUpperCase).sorted().toList();`.
2. Join `clean` using `.stream().collect(Collectors.joining(" | "))` into `String joined`.
3. Count items in `words` with trimmed length `<= 2` using `.stream().filter(w -> w.trim().length() <= 2).count()` into `long shortCount`.
4. Compute `int totalChars = clean.stream().map(String::length).reduce(0, (a, b) -> a + b);`.
5. Print `"Joined=" + joined`, `"Short=" + shortCount`, and `"Chars=" + totalChars`.
=== hint
Chain `.map(String::trim).filter(w -> w.length() >= 4).map(String::toUpperCase).sorted().toList()` on `words.stream()`.
=== starter
import java.util.List;
import java.util.stream.Collectors;

public class Main {
  public static void main(String[] args) {
    List<String> words = List.of("  java ", "go", " streams ", "c", "lambda");
    // Build clean, joined, shortCount, totalChars using Streams and print
  }
}
=== solution
import java.util.List;
import java.util.stream.Collectors;

public class Main {
  public static void main(String[] args) {
    List<String> words = List.of("  java ", "go", " streams ", "c", "lambda");
    List<String> clean = words.stream()
      .map(String::trim)
      .filter(w -> w.length() >= 4)
      .map(String::toUpperCase)
      .sorted()
      .toList();
    String joined = clean.stream().collect(Collectors.joining(" | "));
    long shortCount = words.stream().filter(w -> w.trim().length() <= 2).count();
    int totalChars = clean.stream().map(String::length).reduce(0, (a, b) -> a + b);
    System.out.println("Joined=" + joined);
    System.out.println("Short=" + shortCount);
    System.out.println("Chars=" + totalChars);
  }
}
=== tests
output | Runs filter, map, sorted, toList, Collectors.joining, count, and reduce | Joined=JAVA | LAMBDA | STREAMS\nShort=2\nChars=17
code | Uses stream pipeline with Collectors.joining, count, and reduce | /\.stream\s*\([\s\S]*\.filter\s*\([\s\S]*\.sorted\s*\([\s\S]*\.toList\s*\([\s\S]*Collectors\.joining[\s\S]*\.count\s*\([\s\S]*\.reduce\s*\(/
---
title: Recap: Word Frequency & Catalog
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `List`, `ArrayList`, `HashSet`, and `HashMap` to aggregate and deduplicate text tokens cleanly.
=== task
Write a helper `static Map<String, Integer> countWords(List<String> words)` that counts occurrences of each trimmed, lowercased non-blank word using a `HashMap<String, Integer>`.
In `main`:
1. Call `countWords(List.of("Java", "code", " java ", "", "streams", "CODE", "java"))` into `Map<String, Integer> counts`.
2. Build `Set<String> unique = new HashSet<>(counts.keySet());` and `List<String> sortedKeys = new ArrayList<>(unique);` (or use `Collections.sort(sortedKeys);`).
3. Print `"Unique=" + unique.size() + " Java=" + counts.getOrDefault("java", 0) + " Code=" + counts.getOrDefault("code", 0)`.
4. Print `"Keys=" + String.join(",", sortedKeys)`.
=== hint
Inside `countWords`, normalize each string with `String w = raw.trim().toLowerCase();`, skip if `w.isEmpty()`, and update `counts.put(w, counts.getOrDefault(w, 0) + 1);`.
=== starter
import java.util.*;

public class Main {
  static Map<String, Integer> countWords(List<String> words) {
    return new HashMap<>();
  }

  public static void main(String[] args) {
    List<String> input = List.of("Java", "code", " java ", "", "streams", "CODE", "java");
    // Count words, collect unique keys, sort them, and print both lines
  }
}
=== solution
import java.util.*;

public class Main {
  static Map<String, Integer> countWords(List<String> words) {
    Map<String, Integer> counts = new HashMap<>();
    for (String raw : words) {
      String w = raw.trim().toLowerCase();
      if (!w.isEmpty()) {
        counts.put(w, counts.getOrDefault(w, 0) + 1);
      }
    }
    return counts;
  }

  public static void main(String[] args) {
    List<String> input = List.of("Java", "code", " java ", "", "streams", "CODE", "java");
    Map<String, Integer> counts = countWords(input);
    Set<String> unique = new HashSet<>(counts.keySet());
    List<String> sortedKeys = new ArrayList<>(unique);
    Collections.sort(sortedKeys);
    System.out.println("Unique=" + unique.size() + " Java=" + counts.getOrDefault("java", 0) + " Code=" + counts.getOrDefault("code", 0));
    System.out.println("Keys=" + String.join(",", sortedKeys));
  }
}
=== tests
output | Counts normalized words and prints sorted unique keys | Unique=3 Java=3 Code=2\nKeys=code,java,streams
expr | countWords skips blanks and normalizes case | $call("countWords", ["A", " a ", ""]).a === 2
code | Uses HashMap, HashSet, ArrayList, and Collections.sort | /HashMap[\s\S]*HashSet[\s\S]*Collections\.sort/
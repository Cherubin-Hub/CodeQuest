---
title: HashSet and Set.of
kind: theory_practice
xp: 10
---
=== theory
A `Set<T>` stores **unique** elements with no duplicates. `HashSet<T>` is mutable (`.add`, `.remove`, `.contains`, `.size`, `.isEmpty`), while `Set.of(...)` creates an immutable set:
```java
Set<String> tags = new HashSet<>();
tags.add("java");
tags.add("java"); // returns false, size stays 1
```
=== task
Inside `main`:
1. Given `List<String> raw = List.of("java", "oop", "java", "streams", "oop");`, build `Set<String> unique = new HashSet<>(raw);`.
2. Add `"records"` (`unique.add("records")`) and remove `"oop"` (`unique.remove("oop")`).
3. Create `Set<String> required = Set.of("java", "streams");`.
4. Check `boolean hasAll = unique.contains("java") && unique.contains("streams");`.
5. Print `"Count=" + unique.size() + " HasAll=" + hasAll + " HasOop=" + unique.contains("oop")` and `"Required=" + required.size()`.
=== hint
Passing `raw` to `new HashSet<>(raw)` automatically deduplicates all repeated elements.
=== starter
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
  public static void main(String[] args) {
    List<String> raw = List.of("java", "oop", "java", "streams", "oop");
    // Build HashSet, add "records", remove "oop", check Set.of, and print
  }
}
=== solution
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
  public static void main(String[] args) {
    List<String> raw = List.of("java", "oop", "java", "streams", "oop");
    Set<String> unique = new HashSet<>(raw);
    unique.add("records");
    unique.remove("oop");
    Set<String> required = Set.of("java", "streams");
    boolean hasAll = unique.contains("java") && unique.contains("streams");
    System.out.println("Count=" + unique.size() + " HasAll=" + hasAll + " HasOop=" + unique.contains("oop"));
    System.out.println("Required=" + required.size());
  }
}
=== tests
output | Deduplicates tags and updates HashSet | Count=3 HasAll=true HasOop=false\nRequired=2
code | Uses HashSet and Set.of | /new\s+HashSet[\s\S]*\.add\s*\([\s\S]*\.remove\s*\([\s\S]*Set\.of/
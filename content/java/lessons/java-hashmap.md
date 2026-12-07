---
title: HashMap and Map.of
kind: theory_practice
xp: 10
---
=== theory
`HashMap<K, V>` stores key-value pairs. Useful methods:
- `.put(key, val)`, `.get(key)` (returns `null` if absent), `.getOrDefault(key, fallback)`
- `.containsKey(key)`, `.keySet()`, `.values()`, `.entrySet()`
- Loop over entries with `for (Map.Entry<String, Integer> e : map.entrySet())` using `e.getKey()` and `e.getValue()`.
Use `Map.of(k1, v1, k2, v2)` for small immutable maps.
=== task
Inside `main`:
1. Start with `Map<String, Integer> stock = new HashMap<>(Map.of("pen", 4, "book", 2));`.
2. Update `"pen"` by adding `3` using `stock.put("pen", stock.getOrDefault("pen", 0) + 3);`.
3. Add `"lamp"` with `stock.put("lamp", stock.getOrDefault("lamp", 0) + 5);`.
4. Loop through `stock.entrySet()` to sum all values into `int totalUnits`, and also check `stock.containsKey("book")`.
5. Print `"Keys=" + stock.keySet().size() + " Pen=" + stock.get("pen") + " HasBook=" + stock.containsKey("book") + " Total=" + totalUnits`.
=== hint
Iterate `for (Map.Entry<String, Integer> entry : stock.entrySet()) { totalUnits += entry.getValue(); }`.
=== starter
import java.util.HashMap;
import java.util.Map;

public class Main {
  public static void main(String[] args) {
    Map<String, Integer> stock = new HashMap<>(Map.of("pen", 4, "book", 2));
    // Update "pen" (+3), add "lamp" (+5), sum entrySet values, and print summary
  }
}
=== solution
import java.util.HashMap;
import java.util.Map;

public class Main {
  public static void main(String[] args) {
    Map<String, Integer> stock = new HashMap<>(Map.of("pen", 4, "book", 2));
    stock.put("pen", stock.getOrDefault("pen", 0) + 3);
    stock.put("lamp", stock.getOrDefault("lamp", 0) + 5);
    int totalUnits = 0;
    for (Map.Entry<String, Integer> entry : stock.entrySet()) {
      totalUnits += entry.getValue();
    }
    System.out.println("Keys=" + stock.keySet().size() + " Pen=" + stock.get("pen") + " HasBook=" + stock.containsKey("book") + " Total=" + totalUnits);
  }
}
=== tests
output | Updates HashMap and sums values across entrySet | Keys=3 Pen=7 HasBook=true Total=14
code | Uses HashMap, Map.of, getOrDefault, and entrySet | /new\s+HashMap[\s\S]*Map\.of[\s\S]*\.getOrDefault\s*\([\s\S]*\.entrySet\s*\(/
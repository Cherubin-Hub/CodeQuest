## Collections: List, Set & Map
- `ArrayList<T>`: ordered, resizable list (`.add`, `.get`, `.set`, `.remove`, `.size`, `.contains`, `.isEmpty`).
- `List.of(...)` creates an immutable list.
- `HashSet<T>`: unique elements with fast membership (`.add`, `.remove`, `.contains`, `.size`); `Set.of(...)` is immutable.
- `HashMap<K, V>`: key-value pairs (`.put`, `.get`, `.getOrDefault`, `.containsKey`, `.keySet`, `.values`, `.entrySet()`).
- Iterate map entries with `for (Map.Entry<K, V> e : map.entrySet())` using `e.getKey()` and `e.getValue()`.
- `Map.of(k1, v1, k2, v2)` creates a small immutable map.
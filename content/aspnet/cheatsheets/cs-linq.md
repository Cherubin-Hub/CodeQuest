## Collections & LINQ
- Collections: `List<T>` (`new()` or `[1, 2, 3]`) and `Dictionary<TKey, TValue>` (`.ContainsKey`, `.TryGetValue(key, out var val)`).
- Query cleanly with **LINQ**:
  - `.Where(x => ...)` filters items
  - `.Select(x => ...)` projects fields
  - `.OrderBy(x => ...)` / `.OrderByDescending(x => ...)` sorts
  - `.FirstOrDefault(x => ...)`, `.Any(x => ...)`, `.Count()`, `.Sum(x => ...)`, `.ToList()`

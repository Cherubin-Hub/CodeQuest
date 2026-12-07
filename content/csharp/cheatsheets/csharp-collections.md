## Collections and ValueTuples
- Fixed-size arrays: `int[] nums = { 1, 2, 3 };` or `new[] { 1, 2, 3 }` with `.Length`.
- Dynamic lists: `var list = new List<string> { "a", "b" };` with `.Add`, `.Remove`, `.RemoveAt`, `.Count`, and `.Contains`.
- Dictionaries: `var map = new Dictionary<string, int> { ["a"] = 1 };` with `.Add`, `.ContainsKey`, `.TryGetValue(k, out var v)`, `.GetValueOrDefault`, `.Keys`, and `.Values`.
- Unique sets: `var set = new HashSet<int> { 1, 2 };` where `.Add` returns `false` for duplicates.
- ValueTuples: `(int Min, int Max) bounds = (1, 10);` — access `bounds.Min` or destructure with `var (min, max) = bounds;`.

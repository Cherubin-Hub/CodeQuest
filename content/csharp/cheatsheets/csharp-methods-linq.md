## Methods, Lambdas, and LINQ
- Expression-bodied methods: `int Double(int x) => x * 2;`.
- Support default parameters (`int step = 1`), named arguments (`Log(level: "WARN")`), and `params int[] values`.
- Lambdas: `x => x * 2` or `(a, b) => a + b`, stored in `Func<...>` or `Action<...>` delegates.
- LINQ queries: `.Where(...)`, `.Select(...)`, `.OrderBy(...)`, `.OrderByDescending(...)`, `.ToList()`.
- LINQ summaries & grouping: `.FirstOrDefault(...)`, `.Any(...)`, `.All(...)`, `.Count(...)`, `.Sum(...)`, `.Aggregate(...)`, `.GroupBy(...)`.

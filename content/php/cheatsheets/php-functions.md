## Functions & Closures
- Type hints document & enforce contracts: `function greet(string $name, ?int $age = null): string`.
- Rest parameters accept variadics: `function sum(int ...$nums): int`.
- **Closures & Arrow Functions**:
  - Multi-line: `function ($x) use ($factor) { return $x * $factor; }`
  - Single-expression auto-capture: `fn($x) => $x * $factor`

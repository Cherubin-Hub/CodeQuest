---
title: Fix the Null-Safety and Division Bug
kind: theory_practice
xp: 15
---
=== theory
When reading existing Dart code, watch for subtle bugs around:
- Integer truncating division `~/` vs floating-point division `/`
- Nullable map lookups (`map[key]`) returning `null` when a key is absent
=== task
Inspect `computeAverage` and `lookupLimit` in `main.dart`:
1. `computeAverage(List<int> nums)` currently uses `sum ~/ nums.length`, which truncates decimals (turning `5 ~/ 2` into `2` instead of `2.5`). Fix it to use `/` and return `0.0` when `nums.isEmpty`.
2. `lookupLimit(Map<String, int> limits, String tier)` currently crashes with a null-check `!` when `tier` is missing. Replace `limits[tier]!` with `limits[tier] ?? 100`.
=== hint
Use `sum / nums.length` for floating-point division and `limits[tier] ?? 100` for safe fallback.
=== starter
double computeAverage(List<int> nums) {
  if (nums.isEmpty) return 0.0;
  final sum = nums.fold(0, (a, b) => a + b);
  return (sum ~/ nums.length).toDouble();
}

int lookupLimit(Map<String, int> limits, String tier) {
  return limits[tier]!;
}

void main() {
  final limits = {'free': 50, 'pro': 500};
  print(computeAverage([2, 3]).toStringAsFixed(1));
  print(lookupLimit(limits, 'enterprise'));
}
=== solution
double computeAverage(List<int> nums) {
  if (nums.isEmpty) return 0.0;
  final sum = nums.fold(0, (a, b) => a + b);
  return sum / nums.length;
}

int lookupLimit(Map<String, int> limits, String tier) {
  return limits[tier] ?? 100;
}

void main() {
  final limits = {'free': 50, 'pro': 500};
  print(computeAverage([2, 3]).toStringAsFixed(1));
  print(lookupLimit(limits, 'enterprise'));
}
=== tests
output | Prints exact decimal average and safe fallback limit | 2.5\n100
nocode | Removes unsafe ! operator | /limits\[tier\]!/
code | Uses ?? fallback | /\?\?\s*100/

---
title: Dart 3 Records
kind: theory_practice
xp: 15
---
=== theory
Dart 3 **records** are lightweight, immutable tuples with positional (`$1`, `$2`) and/or named fields—ideal for returning multiple values from a function:
```dart
(int, int) minMax(List<int> nums) {
  nums.sort();
  return (nums.first, nums.last);
}

final bounds = minMax([9, 2, 7]);
print('Min: ${bounds.$1}, Max: ${bounds.$2}');

final profile = (name: 'Ada', level: 5);
print('${profile.name} Lv.${profile.level}');
```
=== task
1. Write `Record minMax(List<int> nums)` that copies and sorts `nums` (`[...nums]`) and returns `(sorted.first, sorted.last)`.
2. Write `Record weatherReport(String city, int tempC)` returning `(city: city, tempC: tempC)`.
3. In `main()`:
   - Call `final bounds = minMax([18, 4, 11, 25]);`
   - Call `final report = weatherReport('Kyoto', 22);`
   - Print `'Bounds: ${bounds.$1}..${bounds.$2}'`
   - Print `'Weather: ${report.city} ${report.tempC}C'`
=== hint
Access positional record fields with `bounds.$1` and `bounds.$2`, and named record fields with `report.city` and `report.tempC`.
=== starter
Record minMax(List<int> nums) {
  // Return (min, max) record
  return (0, 0);
}

Record weatherReport(String city, int tempC) {
  // Return named record
  return (city: '', tempC: 0);
}

void main() {
  final bounds = minMax([18, 4, 11, 25]);
  final report = weatherReport('Kyoto', 22);
  print('Bounds: ${bounds.$1}..${bounds.$2}');
  print('Weather: ${report.city} ${report.tempC}C');
}
=== solution
Record minMax(List<int> nums) {
  final sorted = [...nums];
  sorted.sort();
  return (sorted.first, sorted.last);
}

Record weatherReport(String city, int tempC) {
  return (city: city, tempC: tempC);
}

void main() {
  final bounds = minMax([18, 4, 11, 25]);
  final report = weatherReport('Kyoto', 22);
  print('Bounds: ${bounds.$1}..${bounds.$2}');
  print('Weather: ${report.city} ${report.tempC}C');
}
=== tests
output | Prints record positional and named fields | Bounds: 4..25\nWeather: Kyoto 22C
code | Accesses positional record fields $1 and $2 | /\.\$1[\s\S]*\.\$2/
code | Returns a named record | /\(\s*city\s*:/

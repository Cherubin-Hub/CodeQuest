---
title: Sound Null Safety
kind: theory_practice
xp: 15
---
=== theory
With **sound null safety**, types are non-nullable by default (`String` cannot be `null`). Add `?` to allow `null` (`String?`):
- `a ?? b`: fallback if `a` is `null`
- `a ??= b`: assign `b` to `a` only if `a` is `null`
- `a?.length`: safe member access (returns `null` if `a` is `null`)

```dart
String? nickname;
nickname ??= 'Guest';
print(nickname.length);
```
=== task
Write `String formatGreeting(String? name, String? city)`:
1. Use `??` so a `null` `name` defaults to `'Traveler'`.
2. Use `city?.toUpperCase()` and `??` so a `null` `city` defaults to `'REMOTE'`.
3. Return `'Hello, $safeName from $safeCity'`.
4. In `main()`, also demonstrate `??=` on `String? badge = null; badge ??= 'Starter';` and print:
   - `formatGreeting(null, null)`
   - `formatGreeting('Lin', 'Tokyo')`
   - `badge`
=== hint
`final safeCity = city?.toUpperCase() ?? 'REMOTE';`
=== starter
String formatGreeting(String? name, String? city) {
  // Safely handle nullable name and city
  return '';
}

void main() {
  String? badge;
  // Assign default with ??=
  print(formatGreeting(null, null));
  print(formatGreeting('Lin', 'Tokyo'));
  print(badge);
}
=== solution
String formatGreeting(String? name, String? city) {
  final safeName = name ?? 'Traveler';
  final safeCity = city?.toUpperCase() ?? 'REMOTE';
  return 'Hello, $safeName from $safeCity';
}

void main() {
  String? badge;
  badge ??= 'Starter';
  print(formatGreeting(null, null));
  print(formatGreeting('Lin', 'Tokyo'));
  print(badge);
}
=== tests
output | Prints null-safe greetings and fallback badge | Hello, Traveler from REMOTE\nHello, Lin from TOKYO\nStarter
code | Uses ?., ??, and ??= | /\?\./
code | Uses ??= operator | /\?\?=/

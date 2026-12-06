---
title: Named Parameters and required
kind: theory_practice
xp: 15
---
=== theory
Named parameters `{...}` make call sites self-documenting and order-independent. Mark mandatory named parameters with `required`, and provide defaults for optional ones:
```dart
String buildUrl({
  required String host,
  int port = 443,
  String path = '/',
}) => 'https://$host:$port$path';
```
Callers pass labels by name: `buildUrl(host: 'api.dev', path: '/v1')`.
=== task
1. Implement `String createUser({required String name, String role = 'member', bool active = true})`:
   - Return `'$name ($role) - ${active ? 'active' : 'inactive'}'`.
2. In `main()`, call `createUser` twice:
   - `createUser(name: 'Ada', role: 'admin')`
   - `createUser(active: false, name: 'Lin')`
   and print each result.
=== hint
Notice named arguments can be supplied in any order, like `createUser(active: false, name: 'Lin')`.
=== starter
// Implement createUser with required name, default role and active

void main() {
  print(createUser(name: 'Ada', role: 'admin'));
  print(createUser(active: false, name: 'Lin'));
}
=== solution
String createUser({
  required String name,
  String role = 'member',
  bool active = true,
}) {
  final state = active ? 'active' : 'inactive';
  return '$name ($role) - $state';
}

void main() {
  print(createUser(name: 'Ada', role: 'admin'));
  print(createUser(active: false, name: 'Lin'));
}
=== tests
output | Prints formatted users with defaults and reordered args | Ada (admin) - active\nLin (member) - inactive
code | Uses required named parameter | /\{\s*required\s+String\s+name/

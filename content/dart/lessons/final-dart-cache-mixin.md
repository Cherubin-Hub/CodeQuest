---
title: Challenge: Memoizing Cache Mixin
kind: mastery
xp: 25
gems: 5
---
=== theory
Design a reusable **`CacheMixin`** (`on CacheHost`) that memoizes expensive lookups on any service exposing a `Map<String, String> get cacheStore;` getter.
=== task
1. Define `abstract class CacheHost { Map<String, String> get cacheStore; }`.
2. Define `mixin CacheMixin on CacheHost`:
   - `String getOrCompute(String key, Function loader)`: if `this.cacheStore.containsKey(key)` return `this.cacheStore[key]!`; otherwise compute `final val = loader();`, store `this.cacheStore[key] = val;`, and return `val`.
   - `bool invalidate(String key) => this.cacheStore.remove(key) != null;`
   - `int get cacheSize => this.cacheStore.length;`
3. Define `class ConfigService extends CacheHost with CacheMixin`:
   - `final Map<String, String> _store = {};`
   - `int computeCalls = 0;`
   - `@override Map<String, String> get cacheStore => _store;`
   - `String resolveEnv(String name)` calling `getOrCompute(name, () { computeCalls++; return 'ENV_${name.toUpperCase()}'; });`
4. In `main()`:
   - Call `svc.resolveEnv('prod')` twice, then `svc.resolveEnv('dev')`, then `svc.invalidate('dev')`.
   - Store `var totalComputes = svc.computeCalls;` and `var finalCacheSize = svc.cacheSize;` in top-level vars.
   - Print `'Computes: $totalComputes, Size: $finalCacheSize, Value: ${svc.resolveEnv('prod')}'`.
=== hint
Calling `resolveEnv('prod')` twice should only increment `computeCalls` once because the second call hits `cacheStore`!
=== starter
var totalComputes = 0;
var finalCacheSize = 0;

abstract class CacheHost {
  Map<String, String> get cacheStore;
}

// Implement mixin CacheMixin on CacheHost and class ConfigService extends CacheHost with CacheMixin

void main() {
  final svc = ConfigService();
  svc.resolveEnv('prod');
  svc.resolveEnv('prod');
  svc.resolveEnv('dev');
  svc.invalidate('dev');

  totalComputes = svc.computeCalls;
  finalCacheSize = svc.cacheSize;
  print('Computes: $totalComputes, Size: $finalCacheSize, Value: ${svc.resolveEnv('prod')}');
}
=== solution
var totalComputes = 0;
var finalCacheSize = 0;

abstract class CacheHost {
  Map<String, String> get cacheStore;
}

mixin CacheMixin on CacheHost {
  String getOrCompute(String key, Function loader) {
    if (this.cacheStore.containsKey(key)) {
      return this.cacheStore[key]!;
    }
    final value = loader();
    this.cacheStore[key] = value;
    return value;
  }

  bool invalidate(String key) => this.cacheStore.remove(key) != null;

  int get cacheSize => this.cacheStore.length;
}

class ConfigService extends CacheHost with CacheMixin {
  final Map<String, String> _store = {};
  int computeCalls = 0;

  @override
  Map<String, String> get cacheStore => _store;

  String resolveEnv(String name) {
    return getOrCompute(name, () {
      computeCalls++;
      return 'ENV_${name.toUpperCase()}';
    });
  }
}

void main() {
  final svc = ConfigService();
  svc.resolveEnv('prod');
  svc.resolveEnv('prod');
  svc.resolveEnv('dev');
  svc.invalidate('dev');

  totalComputes = svc.computeCalls;
  finalCacheSize = svc.cacheSize;
  print('Computes: $totalComputes, Size: $finalCacheSize, Value: ${svc.resolveEnv('prod')}');
}
=== tests
output | Memoizes repeated key lookups and invalidates dev entry | Computes: 2, Size: 1, Value: ENV_PROD
expr | Top-level totalComputes is 2 and finalCacheSize is 1 | $var('totalComputes') === 2 && $var('finalCacheSize') === 1
code | Uses mixin CacheMixin with cacheStore getter | /\bmixin\s+CacheMixin\b[\s\S]*\bwith\s+CacheMixin\b/

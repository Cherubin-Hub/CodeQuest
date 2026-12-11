# Reusable Function Patterns

Composition passes results through small functions. Memoization caches completed values; has distinguishes a missing key from a cached undefined. Event emitters need unsubscribe semantics. Promise caches deduplicate in-flight work and should evict rejected operations to permit retry.

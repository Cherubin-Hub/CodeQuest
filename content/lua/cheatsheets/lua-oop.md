## Metatables and OOP
- Attach behavior to tables via `setmetatable(t, mt)` and inspect with `getmetatable(t)`.
- `__index` (a fallback table or `function(t, key)`) handles missing key lookups; `__tostring` customizes `tostring(t)` and `print(t)`.
- Overload operators using `__add`, `__eq`, `__lt`, `__len`, and `__call`.
- Build OOP classes by setting `Class.__index = Class`, defining `Class:new(...)`, and calling methods with colon syntax `obj:method(...)` (which passes `obj` as `self`).

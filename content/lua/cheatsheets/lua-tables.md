## Tables: Arrays and Dictionaries
- Tables (`{}`) are Lua's universal data structure — arrays use 1-based integer keys (`t[1]`), dictionaries use string or computed keys (`t.name`, `t["key-1"]`).
- `#t` returns the sequence length of contiguous 1-based integer keys.
- Mutate array tables with `table.insert(t, [pos,] val)` and `table.remove(t [, pos])`.
- Join string/number arrays with `table.concat(t, sep, i, j)` and sort in place with `table.sort(t [, comp])`.
- Use `ipairs(t)` to iterate sequential keys `1..#t` in order, and `pairs(t)` to iterate all key-value pairs.
- Unpack array elements as multiple values with `table.unpack(t, i, j)`.

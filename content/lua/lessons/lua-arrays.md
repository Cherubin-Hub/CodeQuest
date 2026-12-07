---
title: 1-Based Array Tables
kind: theory_practice
xp: 10
---
=== theory
Lua's **only** built-in collection type is the **table**. When used as a list/array, indices start at **`1`** (not `0`!):
```lua
local nums = {10, 20, 30}
print(nums[1], #nums) -- 10	3
```
Essential `table` helpers for sequence tables:
- `table.insert(t, val)` appends at `#t + 1`; `table.insert(t, pos, val)` inserts at `pos` and shifts later elements up.
- `table.remove(t [, pos])` removes at `pos` (defaults to `#t`), shifts elements down, and returns the removed value.
- `table.sort(t)` sorts in ascending order in place.
- `table.concat(t, sep, i, j)` joins elements `i..j` into a string.
=== task
1. Start with `local items = {30, 10, 40}`.
2. Append `20` using `table.insert(items, 20)`.
3. Insert `25` at position `2` using `table.insert(items, 2, 25)`.
4. Remove the first element (`items[1]`) using `local first = table.remove(items, 1)`.
5. Sort `items` in place with `table.sort(items)`.
6. Print `"first=" .. first .. " len=" .. #items .. " sorted=" .. table.concat(items, ",")`.
=== hint
After inserting `20` (`{30, 10, 40, 20}`), inserting `25` at index `2` (`{30, 25, 10, 40, 20}`), removing index `1` (`first = 30`), and sorting, `items` is `{10, 20, 25, 40}`.
=== starter
local items = {30, 10, 40}
-- Append 20, insert 25 at index 2, remove index 1 into first, sort, and print summary
=== solution
local items = {30, 10, 40}
table.insert(items, 20)
table.insert(items, 2, 25)
local first = table.remove(items, 1)
table.sort(items)

print("first=" .. first .. " len=" .. #items .. " sorted=" .. table.concat(items, ","))
=== tests
output | Prints removed item, length, and sorted sequence | first=30 len=4 sorted=10,20,25,40
code | Uses table.insert, table.remove, table.sort, and table.concat | /table\.insert[\s\S]*table\.remove[\s\S]*table\.sort[\s\S]*table\.concat/

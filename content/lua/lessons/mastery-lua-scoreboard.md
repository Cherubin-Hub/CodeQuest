---
title: Challenge: Leaderboard Table
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine array tables, dictionary records, `table.insert`, `table.remove`, `table.sort` with a custom comparator, `ipairs`, and `table.concat` to build a **Leaderboard**.
=== task
1. Create `local board = { { name = "Lin", score = 80 }, { name = "Ada", score = 95 }, { name = "Kai", score = 80 } }`.
2. Insert `{ name = "Zed", score = 60 }` at the end with `table.insert`.
3. Sort `board` by `score` descending; if two players tie on `score`, sort alphabetically by `name` ascending (`a.name < b.name`).
4. Remove the lowest-scoring player (the last element, using `table.remove(board)`).
5. Build labels `i .. ":" .. p.name .. "(" .. p.score .. ")"` using `ipairs(board)` and print `table.concat(labels, " | ")`.
=== hint
In your comparator:
```lua
if a.score ~= b.score then return a.score > b.score end
return a.name < b.name
```
Remember `table.remove(board)` with no second argument removes the last element (`#board`).
=== starter
local board = {
  { name = "Lin", score = 80 },
  { name = "Ada", score = 95 },
  { name = "Kai", score = 80 }
}

-- Insert Zed (60), sort by score desc then name asc, remove lowest, and print top 3
=== solution
local board = {
  { name = "Lin", score = 80 },
  { name = "Ada", score = 95 },
  { name = "Kai", score = 80 }
}

table.insert(board, { name = "Zed", score = 60 })

table.sort(board, function(a, b)
  if a.score ~= b.score then
    return a.score > b.score
  end
  return a.name < b.name
end)

table.remove(board)

local labels = {}
for i, p in ipairs(board) do
  table.insert(labels, i .. ":" .. p.name .. "(" .. p.score .. ")")
end
print(table.concat(labels, " | "))
=== tests
output | Prints sorted top 3 leaderboard with tie-breaking | 1:Ada(95) | 2:Kai(80) | 3:Lin(80)
code | Uses table.insert, table.sort, table.remove, and ipairs | /table\.insert[\s\S]*table\.sort[\s\S]*table\.remove[\s\S]*\bipairs\b/

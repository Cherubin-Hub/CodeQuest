---
title: Recap: Sequence Scanner & FizzBuzz
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine numeric `for`, `if`/`elseif`/`else`, `%`, `//`, `table.insert`, `table.concat`, and `break` into a clean sequence processor.
=== task
Write `function scan_range(limit, stopAt)`:
1. Create `local out = {}` and `local div3 = 0`.
2. Loop `for i = 1, limit do`:
   - If `stopAt and i > stopAt then break end`.
   - If `i % 15 == 0`, insert `"FB"`.
   - Elseif `i % 3 == 0`, insert `"F"` and increment `div3` by `1`.
   - Elseif `i % 5 == 0`, insert `"B"`.
   - Else insert `tostring(i)`.
3. Return `table.concat(out, ",")`, `div3` (multiple return values!).
4. Call `local text, count = scan_range(16, 15)` and print `text .. " | F=" .. count`.
=== hint
Notice `15` triggers `i % 15 == 0` (`"FB"`), while `3, 6, 9, 12` trigger `i % 3 == 0` (`div3 = 4`).
=== starter
function scan_range(limit, stopAt)
  -- Loop 1..limit, break if i > stopAt, classify with FizzBuzz rules, return joined string and div3 count
end

local text, count = scan_range(16, 15)
print(text .. " | F=" .. count)
=== solution
function scan_range(limit, stopAt)
  local out = {}
  local div3 = 0
  for i = 1, limit do
    if stopAt and i > stopAt then
      break
    end
    if i % 15 == 0 then
      table.insert(out, "FB")
    elseif i % 3 == 0 then
      table.insert(out, "F")
      div3 = div3 + 1
    elseif i % 5 == 0 then
      table.insert(out, "B")
    else
      table.insert(out, tostring(i))
    end
  end
  return table.concat(out, ","), div3
end

local text, count = scan_range(16, 15)
print(text .. " | F=" .. count)
=== tests
output | Prints FizzBuzz sequence up to 15 and F count | 1,2,F,4,B,F,7,8,F,B,11,F,13,14,FB | F=4
expr | Returns joined sequence and F count | $call("scan_range", 6, null) === "1,2,F,4,B,F"
code | Uses numeric for, elseif, and break | /for\s+\w+\s*=[\s\S]*\bbreak\b[\s\S]*\belseif\b/

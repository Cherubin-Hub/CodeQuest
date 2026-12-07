---
title: Conditionals with if / elseif / else
kind: theory_practice
xp: 10
---
=== theory
Lua conditionals use `then` and end with `end` (with `elseif` as a single word):
```lua
if score >= 90 then
  grade = "A"
elseif score >= 75 then
  grade = "B"
else
  grade = "C"
end
```
Remember Lua truthiness: only `false` and `nil` fail an `if` check — `0` and `""` both enter the `then` branch! Use `not` to negate and `~=` for inequality.
=== task
Write a function `classify_temp(t, override)` that:
1. Returns `"MANUAL"` if `override` is truthy (`if override then`).
2. Otherwise returns `"FREEZE"` if `t <= 0`, `"WARM"` if `t < 25`, or `"HOT"` otherwise.
3. Call and print `classify_temp(0, false)`, `classify_temp(20, nil)`, and `classify_temp(30, 0)` (note `0` is truthy in Lua!).
=== hint
Remember `0` is truthy in Lua, so `classify_temp(30, 0)` enters `if override then` and returns `"MANUAL"`.
=== starter
function classify_temp(t, override)
  -- Return "MANUAL" if override is truthy, else FREEZE / WARM / HOT
end

print(classify_temp(0, false))
print(classify_temp(20, nil))
print(classify_temp(30, 0))
=== solution
function classify_temp(t, override)
  if override then
    return "MANUAL"
  elseif t <= 0 then
    return "FREEZE"
  elseif t < 25 then
    return "WARM"
  else
    return "HOT"
  end
end

print(classify_temp(0, false))
print(classify_temp(20, nil))
print(classify_temp(30, 0))
=== tests
output | Classifies temperatures and treats 0 override as truthy | FREEZE\nWARM\nMANUAL
expr | Calls classify_temp directly | $call("classify_temp", -5, null) === "FREEZE" && $call("classify_temp", 25, false) === "HOT"
code | Uses if / elseif / else | /\bif\b[\s\S]*\belseif\b[\s\S]*\belse\b/

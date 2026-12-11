---
title: Destructure Function Inputs
kind: theory_practice
---
=== theory
Destructuring names fields directly: `const { title, pages = 0 } = book`. Defaults apply to `undefined`, not to `null` or zero. A parameter can destructure a whole options object: `function label({ title = "Untitled" } = {})`. The outer default handles a missing argument; the inner default handles a missing field.
=== task
Write `playerLabel(options = {})` using object destructuring. Default `name` to `Guest` and `level` to `1`, and return `<name>: level <level>`. Preserve an explicitly supplied level of zero.
=== hint
Destructure in the parameter list or the body. Give both fields defaults and keep an outer empty-object default.
=== starter
function playerLabel(options = {}) {
  // Destructure name and level.
}
=== solution
function playerLabel({ name = "Guest", level = 1 } = {}) {
    return `${name}: level ${level}`;
}
=== tests
expr | Uses supplied fields | playerLabel({name:"Ada",level:4}) === "Ada: level 4"
expr | Handles missing argument and fields | playerLabel() === "Guest: level 1" && playerLabel({name:"Bo"}) === "Bo: level 1"
expr | Preserves zero | playerLabel({level:0}) === "Guest: level 0"

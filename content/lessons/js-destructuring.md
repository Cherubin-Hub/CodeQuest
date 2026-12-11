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

=== quiz
? What are `title` and `pages`?
```js
const { title, pages = 0 } = { title: "T", pages: null };
```
- `"T"` and `0`
+ `"T"` and `null`
- `undefined` and `0`
> Defaults apply only to `undefined`. `null` is a supplied value, so it stays.

? With `function label({ title = "Untitled" } = {}) { return title; }`, what is `label()`?
+ `"Untitled"`
- `undefined`
- A `TypeError` is thrown
> The outer `= {}` handles the missing argument, then the inner default fills in `title`.

? What happens if you call `function f({ title = "U" }) {}` as `f()` (no outer `= {}`)?
- `title` is `"U"`
- `title` is `undefined`
+ A `TypeError` is thrown
> You can't destructure `undefined`. The outer default `= {}` prevents that.

? With `label({ title: "" })` using the same `label` function, what is returned?
- `"Untitled"`
+ `""`
- `undefined`
> An empty string is not `undefined`, so the default does not apply.

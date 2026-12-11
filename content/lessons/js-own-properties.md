---
title: Check Whether Data Is Actually Present
kind: theory_practice
---
=== theory
Reading record[key] can find an inherited property, and a real own field may contain undefined. Use Object.hasOwn(record,key) to distinguish ownership from value. This matters when interpreting settings and data sent by other systems. A missing setting and a present setting containing undefined are not always the same state.
=== task
Write readOwn(record,key,fallback) returning record[key] only when key is an own property; otherwise return fallback. Preserve own undefined and zero.
=== hint
Choose based on Object.hasOwn, not truthiness or the in operator.
=== starter
function readOwn(record,key,fallback){}
=== solution
function readOwn(record, key, fallback) {
    return Object.hasOwn(record, key) ? record[key] : fallback;
}
=== tests
expr | Preserves own falsy values | readOwn({a:0},"a",9)===0&&readOwn({a:undefined},"a",9)===undefined
expr | Does not expose inherited fields | readOwn({},"constructor","missing")==="missing"

=== quiz
? What does this print?
```js
const defaults = { theme: "dark" };
const settings = Object.create(defaults);
console.log(settings.theme, Object.hasOwn(settings, "theme"));
```
- `undefined false`
- `dark true`
+ `dark false`
> `settings.theme` finds the inherited value, but `settings` does not own a `theme` property itself.

? For `const r = { x: undefined };`, what is `Object.hasOwn(r, "x")`?
+ `true`
- `false`
- `undefined`
> The property exists on `r` even though its value is `undefined`. Ownership and value are separate questions.

? Which check is `true` for inherited properties too, so it can't tell own from inherited?
- `Object.hasOwn(obj, key)`
+ `key in obj`
- `Object.keys(obj).length`
> The `in` operator also looks up the prototype chain. `Object.hasOwn` checks only the object itself.

? Why is `record[key] || fallback` the wrong way to read an own value?
- `||` only works with strings
+ It replaces real values such as `0` or `""` with the fallback
- It throws when `key` is missing
> `||` treats every falsy value as missing. Decide with `Object.hasOwn` instead of truthiness.

---
title: Copy without Changing the Original
kind: theory_practice
---
=== theory
Objects are reference values. `const b = a` gives two names for the same object. `{ ...a }` makes a new outer object, but nested objects remain shared. To change one nested branch immutably, copy both levels: `{ ...record, settings: { ...record.settings, theme: "light" } }`. Preserve fields you are not changing.
=== task
Write `withTheme(profile, theme)` returning a new profile and a new `settings` object with the requested theme. Preserve all other fields, including other settings, and leave the input untouched.
=== hint
Copy profile and profile.settings separately with object spread; place the changed theme after the spread.
=== starter
function withTheme(profile, theme) {
  // Copy the changed branch.
}
=== solution
function withTheme(profile, theme) {
    return { ...profile, settings: { ...profile.settings, theme } };
}
=== tests
expr | Updates only the requested setting | (() => { const p = {name:"A", settings:{theme:"dark",volume:0}}; const q = withTheme(p,"light"); return q.name === "A" && q.settings.volume === 0 && q.settings.theme === "light"; })()
expr | Does not mutate or alias the changed branch | (() => { const p={settings:{theme:"dark"}}; const q=withTheme(p,"light"); return q!==p && q.settings!==p.settings && p.settings.theme==="dark"; })()

=== quiz
? What does this print?
```js
const a = { settings: { theme: "dark" } };
const b = { ...a };
b.settings.theme = "light";
console.log(a.settings.theme);
```
- `dark`
+ `light`
- `undefined`
> Spreading copies only the outer object. `settings` is still the same nested object in both.

? Given that same `a` and `b`, which is `true`?
- `a === b`
+ `a.settings === b.settings`
- Neither
> `b` is a new outer object, but it shares the nested `settings` object.

? Which returns a new profile **and** a new settings object with `theme` changed?
- `{ ...p, theme: "light" }`
- `{ ...p.settings, theme: "light" }`
+ `{ ...p, settings: { ...p.settings, theme: "light" } }`
> Copy both levels, putting the changed field after each spread so other fields are preserved.

? What does `const b = a;` do for an object `a`?
+ Gives a second name for the same object
- Makes a shallow copy
- Makes a deep copy
> Objects are reference values; assignment never copies them.

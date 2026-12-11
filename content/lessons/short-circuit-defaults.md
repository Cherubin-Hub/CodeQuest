---
title: Default Values with || and ??
kind: theory_practice
---
=== theory
`||` doesn't just return `true` or `false`. It returns the **first truthy value** it finds (or the last value if none are truthy). That makes it a handy way to set a fallback:

```js
const savedName = "";
const displayName = savedName || "Guest";
console.log(displayName); // Guest
```

But there's a catch: `||` treats **every** falsy value as missing, including `0` and `""`, which are often perfectly valid!

The **nullish coalescing** operator `??` only falls back when the left side is `null` or `undefined`:

| Expression | Result |
|------------|--------|
| `0 \|\| 10` | `10` (0 is falsy) |
| `0 ?? 10` | `0` (0 is not null/undefined) |
| `"" ?? "Guest"` | `""` |
| `null ?? 10` | `10` |
| `undefined \|\| 10` | `10` |

Use `??` when `0` or `""` are real answers, and `||` when any falsy value should be replaced.
=== task
A player's settings were loaded. Some values are missing and some are zero on purpose.

Create:

- `volume` → `savedVolume` with a default of `50`, but keep a real `0` (use `??`)
- `theme` → `savedTheme` with a default of `"dark"` (use `??`)
- `title` → `savedTitle` with a default of `"Rookie"`, replacing an empty string too (use `||`)

Print them on one line. Expected output: `0 dark Rookie`
=== hint
`const volume = savedVolume ?? 50;` keeps the `0`, while `savedVolume || 50` would give `50`.
=== starter
const savedVolume = 0;
const savedTheme = undefined;
const savedTitle = "";
// Your code here

=== solution
const savedVolume = 0;
const savedTheme = undefined;
const savedTitle = "";
const volume = savedVolume ?? 50;
const theme = savedTheme ?? "dark";
const title = savedTitle || "Rookie";
console.log(volume, theme, title);
=== tests
code | Uses ?? | /\?\?/
code | Uses two pipes for title | /savedTitle\s*\|\|/
expr | volume keeps 0 | volume === 0
expr | theme is "dark" | theme === 'dark'
expr | title is "Rookie" | title === 'Rookie'
output | Prints 0 dark Rookie | 0 dark Rookie
=== quiz
? What does this print?
```js
const savedName = "";
console.log(savedName || "Guest");
```
- `""` (an empty line)
+ `Guest`
- `false`
> `""` is falsy, so `||` moves on and returns `"Guest"`.

? What does `0 || 10` evaluate to?
- `0`
+ `10`
- `true`
> `||` returns the first truthy value. `0` is falsy, so you get `10`.

? What does `0 ?? 10` evaluate to?
+ `0`
- `10`
- `null`
> `??` only falls back for `null` or `undefined`. `0` is a real value, so it's kept.

? What does this print?
```js
let a;
const b = null;
console.log(a ?? "A", b ?? "B");
```
- `undefined null`
+ `A B`
- `A null`
> Both `undefined` and `null` count as missing for `??`, so both fall back.

? A saved score of `0` is a real score. Which line keeps it but defaults to `100` when the score is missing?
- `const score = savedScore || 100;`
+ `const score = savedScore ?? 100;`
- `const score = savedScore && 100;`
> `||` would replace `0` with `100`. `??` only replaces `null` and `undefined`.

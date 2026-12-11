---
title: Sort without Mutating
kind: theory_practice
---
=== theory
`sort` changes its array, which is surprising inside a reusable function. Copy first with `[...items].sort(compare)`. Comparators return a negative number, zero, or a positive number. Add a second comparison to make ties deterministic: `(a, b) => b.score - a.score || a.name.localeCompare(b.name)`.
=== task
Write `rankPlayers(players)` returning a new array sorted by descending score, then ascending name for ties. Preserve the input array order. Names are simple ASCII letters.
=== hint
Spread the input into a new array, then compare scores descending and names when scores tie.
=== starter
function rankPlayers(players) {
  // Copy before sorting.
}
=== solution
function rankPlayers(players) {
    return [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
=== tests
expr | Sorts scores and tie names | rankPlayers([{name:"Z",score:2},{name:"B",score:5},{name:"A",score:5}]).map(p=>p.name).join() === "A,B,Z"
expr | Preserves source order | (() => { const a=[{name:"B",score:1},{name:"A",score:3}]; const b=rankPlayers(a); return b!==a && a[0].name==="B" && rankPlayers([]).length===0; })()

=== quiz
? What does this print?
```js
const list = [3, 1, 2];
const sorted = [...list].sort((a, b) => a - b);
console.log(list);
```
+ `[ 3, 1, 2 ]`
- `[ 1, 2, 3 ]`
- `[ 2, 1, 3 ]`
> The spread made a copy, so only the copy was sorted.

? Which comparator sorts by score **descending**?
- `(a, b) => a.score - b.score`
+ `(a, b) => b.score - a.score`
- `(a, b) => a.score > b.score`
> `b.score - a.score` is negative when `a` has the higher score, putting it first.

? What does `"a".localeCompare("b")` return?
- `1`
- `0`
+ A negative number
> `a` sorts before `b`, so the result is negative, like a numeric comparator.

? In `b.score - a.score || a.name.localeCompare(b.name)`, when is the name compared?
- Always, before the score
+ Only when the scores are equal (the difference is `0`)
- Never; `||` ignores the right side
> `0` is falsy, so `||` falls through to the name comparison only for ties.

---
title: Transform Records with map
kind: theory_practice
---
=== theory
`map` calls a callback for every array item and returns a new array of the results. The callback must return a value: `numbers.map(n => n * 2)`. With a block body, write `return`. Transform each record rather than changing its fields in place; this keeps callers in control of their own data.
=== task
Write `namesOf(players)` using `map` to return just the player names in the original order. Return an empty array for empty input.
=== hint
Return players.map with a callback that returns player.name. A block callback needs an explicit return.
=== starter
function namesOf(players) {
  // Map each record to its name.
}
=== solution
function namesOf(players) {
    return players.map(player => player.name);
}
=== tests
code | Uses map to transform the records | /[.]map[(]/
expr | Extracts ordered names | JSON.stringify(namesOf([{name:"B"},{name:"A"}])) === '["B","A"]'
expr | Handles an empty list | Array.isArray(namesOf([])) && namesOf([]).length === 0

=== quiz
? What does `[1, 2, 3].map(n => n * 2)` return?
- `6`
+ `[ 2, 4, 6 ]`
- `[ 1, 2, 3 ]`
> `map` returns a new array with one result per item.

? What does `[1, 2].map(n => { n * 2 })` return?
- `[ 2, 4 ]`
+ `[ undefined, undefined ]`
- `[]`
> With curly braces the arrow has a block body, which needs an explicit `return`.

? Which callback correctly returns each player's name?
- `p => { p.name }`
+ `p => p.name`
- `p => { name: p.name }`
> A concise arrow returns its expression. The block versions return `undefined`.

? What does `[].map(n => n * 2)` return?
+ `[]`
- `undefined`
- An error is thrown
> Mapping an empty array gives a new empty array.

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

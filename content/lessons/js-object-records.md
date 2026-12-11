---
title: Model a Record with Objects
kind: theory_practice
---
=== theory
An object keeps related values together under property names. Unlike parallel arrays, each record carries its own meaning. For example, `const book = { title: "Orbit", pages: 120 };` lets you read `book.title` and update `book.pages`. A function can return an object as a structured result. Use the same property names consistently.
=== task
Write `makePlayer(name, level)` returning a new object with `name`, `level`, and `xp` equal to `level * 100`. Each call must create an independent record.
=== hint
Return an object literal using the function parameters. Create it inside the function so calls do not share one record.
=== starter
function makePlayer(name, level) {
  // Return a player record.
}
=== solution
function makePlayer(name, level) {
    return { name, level, xp: level * 100 };
}
=== tests
expr | Creates the requested fields | makePlayer("Mia", 3).name === "Mia" && makePlayer("Mia", 3).xp === 300
expr | Uses each input | makePlayer("Kai", 0).level === 0 && makePlayer("Kai", 0).xp === 0
expr | Creates separate objects | (() => { const a = makePlayer("A",1), b = makePlayer("A",1); a.name = "Changed"; return b.name === "A" && a !== b; })()

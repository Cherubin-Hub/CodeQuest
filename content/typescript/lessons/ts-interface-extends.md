---
title: Extending Interfaces
kind: theory_practice
---
=== theory
Often one shape is "the same as another, plus a bit more". Instead of copying properties, an interface can **extend** another one:

```ts
interface Plant {
  name: string;
  waterEveryDays: number;
}

interface FloweringPlant extends Plant {
  bloomColor: string;
}

const tulip: FloweringPlant = { name: "Tulip", waterEveryDays: 3, bloomColor: "red" };
```

`FloweringPlant` has all of `Plant`'s properties plus `bloomColor`. Leave out `name` and you get an error, just as if you had written that property yourself.

There's a bonus: a `FloweringPlant` **is also a** `Plant`. Any function that accepts a `Plant` happily takes `tulip` too, because it has everything a `Plant` needs. An interface can even extend several others at once: `interface Rose extends FloweringPlant, Thorny { ... }`.
=== task
`Player` is already declared. Declare an `interface Champion` that **extends** `Player` and adds a `title` property of type `string`.

The program should then print:

`Pixel: 9800 points`
`Grandmaster Pixel wins with 9800 points!`
=== hint
`interface Champion extends Player { title: string; }`
=== starter
interface Player {
  name: string;
  score: number;
}

// Declare Champion here (it extends Player)


function showScore(player: Player): string {
  return `${player.name}: ${player.score} points`;
}

function announce(champ: Champion): string {
  return `${champ.title} ${champ.name} wins with ${champ.score} points!`;
}

const winner: Champion = { name: "Pixel", score: 9800, title: "Grandmaster" };
console.log(showScore(winner));
console.log(announce(winner));
=== solution
interface Player {
  name: string;
  score: number;
}

interface Champion extends Player {
  title: string;
}

function showScore(player: Player): string {
  return `${player.name}: ${player.score} points`;
}

function announce(champ: Champion): string {
  return `${champ.title} ${champ.name} wins with ${champ.score} points!`;
}

const winner: Champion = { name: "Pixel", score: 9800, title: "Grandmaster" };
console.log(showScore(winner));
console.log(announce(winner));
=== tests
output | Prints the score and the announcement | Pixel: 9800 points\nGrandmaster Pixel wins with 9800 points!
code | Champion extends Player | /interface\s+Champion\s+extends\s+Player\b/
typeok | A champion has the player properties plus a title | const ace: Champion = { name: "Zed", score: 10, title: "Ace" };
typeerror | A champion needs a title | const noTitle: Champion = { name: "Zed", score: 10 };

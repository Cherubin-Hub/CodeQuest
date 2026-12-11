---
title: Step 1: Set Up the List
kind: theory_practice
xp: 15
---
=== theory
Welcome to your next project: a **To-Do List** manager! 📝 Over four steps you'll build a mini app that adds tasks, completes them and prints a tidy summary, using only arrays and functions.

Every app needs a place to keep its data. Ours is a single array of task strings:

```js
const quests = ["Defeat the slime", "Find the key"];

function countQuests() {
  return quests.length;
}

console.log(countQuests()); // 2
```

Even though the array is `const`, we can still add and remove items later. `const` only stops us from replacing the whole array. A small helper like `countQuests()` keeps the rest of the code easy to read.
=== task
1. Create a `const` array called `tasks` containing exactly `"Buy milk"` and `"Walk the dog"` (in that order).
2. Write a function `countTasks()` that **returns** how many tasks are in the array.
3. Print the count like this:

```
Tasks: 2
```
=== hint
`return tasks.length;` then `` console.log(`Tasks: ${countTasks()}`); ``
=== starter
// Step 1: create the tasks array

// Step 1: write countTasks() and print the count

=== solution
const tasks = ["Buy milk", "Walk the dog"];

function countTasks() {
  return tasks.length;
}

console.log(`Tasks: ${countTasks()}`);
=== tests
expr | tasks holds the two starting tasks | Array.isArray(tasks) && tasks.length === 2 && tasks[0] === 'Buy milk' && tasks[1] === 'Walk the dog'
expr | countTasks is a function | typeof countTasks === 'function'
expr | countTasks follows the array length | (tasks.push('Extra task'), countTasks() === 3)
output | Prints the count | Tasks: 2

=== quiz
? Which line causes an error?
```js
const quests = ["Defeat the slime"];
```
- `quests.push("Find the key");`
+ `quests = [];`
- `quests.pop();`
> `const` stops you from replacing the whole array, but you can still add and remove items.

? What does this print?
```js
const quests = ["a", "b"];
quests.push("c");
console.log(quests.length);
```
- `2`
+ `3`
- `4`
> After `push` the array holds three items, so `length` is `3`.

? Which expression gives the number of items in `quests`?
- `quests.length()`
- `quests.count`
+ `quests.length`
- `quests.size()`
> `length` is a property, not a method, so it has no parentheses.

? What does this print?
```js
const quests = ["a", "b"];
function countQuests() {
  quests.length;
}
console.log(countQuests());
```
- `2`
+ `undefined`
- `0`
> Without `return`, the function hands back `undefined`, even though it reads `quests.length`.

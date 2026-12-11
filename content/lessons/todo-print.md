---
title: Step 4: Print the List
kind: theory_practice
xp: 15
---
=== theory
Time for the finishing touch: a neat, **numbered** printout. Array indexes start at `0`, but humans count from `1`, so we print `i + 1`:

```js
const party = ["Knight", "Mage", "Healer"];

for (let i = 0; i < party.length; i++) {
  console.log(`${i + 1}. ${party[i]}`);
}
// 1. Knight
// 2. Mage
// 3. Healer
```

After the list, a one-line summary built from the `length` of both arrays shows how you're doing. 🎉 With this step your to-do app is complete!
=== task
Below the `// Step 4` comment:

1. Write a function `printTasks()` that:
   - prints every task in `tasks` as a numbered line, e.g. `1. Water plants`
   - then prints a summary line: `Done: <done count>, Left: <tasks count>`
2. Then add these lines:

```js
addTask("Read a book");
completeTask("Walk the dog");
printTasks();
```

The full output should be:

```
Tasks: 2
true
false
Tasks: 3
true
false
[ 'Buy milk' ]
1. Water plants
2. Read a book
Done: 2, Left: 2
```
=== hint
Loop with `for (let i = 0; i < tasks.length; i++)` and print `` `${i + 1}. ${tasks[i]}` ``, then `` `Done: ${done.length}, Left: ${tasks.length}` ``.
=== starter
const tasks = ["Buy milk", "Walk the dog"];

function countTasks() {
  return tasks.length;
}

console.log(`Tasks: ${countTasks()}`);

function addTask(task) {
  if (tasks.includes(task)) {
    return false;
  }
  tasks.push(task);
  return true;
}

console.log(addTask("Water plants"));
console.log(addTask("Buy milk"));
console.log(`Tasks: ${countTasks()}`);

const done = [];

function completeTask(task) {
  const index = tasks.indexOf(task);
  if (index === -1) {
    return false;
  }
  tasks.splice(index, 1);
  done.push(task);
  return true;
}

console.log(completeTask("Buy milk"));
console.log(completeTask("Fly to Mars"));
console.log(done);

// Step 4: write printTasks(), then try it out

=== solution
const tasks = ["Buy milk", "Walk the dog"];

function countTasks() {
  return tasks.length;
}

console.log(`Tasks: ${countTasks()}`);

function addTask(task) {
  if (tasks.includes(task)) {
    return false;
  }
  tasks.push(task);
  return true;
}

console.log(addTask("Water plants"));
console.log(addTask("Buy milk"));
console.log(`Tasks: ${countTasks()}`);

const done = [];

function completeTask(task) {
  const index = tasks.indexOf(task);
  if (index === -1) {
    return false;
  }
  tasks.splice(index, 1);
  done.push(task);
  return true;
}

console.log(completeTask("Buy milk"));
console.log(completeTask("Fly to Mars"));
console.log(done);

function printTasks() {
  for (let i = 0; i < tasks.length; i++) {
    console.log(`${i + 1}. ${tasks[i]}`);
  }
  console.log(`Done: ${done.length}, Left: ${tasks.length}`);
}

addTask("Read a book");
completeTask("Walk the dog");
printTasks();
=== tests
expr | printTasks is a function | typeof printTasks === 'function'
code | Uses a loop | /for\s*\(|forEach\s*\(|while\s*\(/
includes | Prints a numbered list | 1. Water plants\n2. Read a book
includes | Prints the summary line | Done: 2, Left: 2
output | Prints the expected output | Tasks: 2\ntrue\nfalse\nTasks: 3\ntrue\nfalse\n[ 'Buy milk' ]\n1. Water plants\n2. Read a book\nDone: 2, Left: 2

=== quiz
? Why does the numbered list print `i + 1` instead of `i`?
- `i` starts at `-1`
+ Array indexes start at `0`, but people count from `1`
- `i + 1` skips the first item
> The first item has index `0`, so adding 1 gives the human-friendly number `1`.

? What is the first line printed?
```js
const party = ["Knight", "Mage"];
for (let i = 0; i < party.length; i++) {
  console.log(`${i + 1}. ${party[i]}`);
}
```
- `0. Knight`
+ `1. Knight`
- `1. Mage`
> On the first pass `i` is `0`, so it prints `1.` and `party[0]`, which is `"Knight"`.

? What goes wrong if the loop uses `i <= party.length` for a 2-item array?
- Nothing changes
- The first item is skipped
+ An extra line `3. undefined` is printed
> With `<=`, `i` reaches `2`, and `party[2]` does not exist, so it is `undefined`.

? With `done = ["a", "b"]` and `tasks = ["c"]`, what does `` `Done: ${done.length}, Left: ${tasks.length}` `` produce?
- `Done: a,b, Left: c`
+ `Done: 2, Left: 1`
- `Done: ${done.length}, Left: ${tasks.length}`
> `${...}` inside backticks inserts each value, and `length` is the item count.

---
title: Step 3: Complete Tasks
kind: theory_practice
xp: 15
---
=== theory
Finishing a task feels great, so let's make the code celebrate too! When a task is completed we **remove** it from `tasks` and **move** it into a new `done` array.

To remove one item, find its position with `indexOf`, then cut it out with `splice`:

```js
const playlist = ["Intro", "Boss Theme", "Credits"];
const played = [];

const pos = playlist.indexOf("Boss Theme"); // 1
if (pos !== -1) {
  playlist.splice(pos, 1); // remove 1 item at index 1
  played.push("Boss Theme");
}

console.log(playlist); // [ 'Intro', 'Credits' ]
console.log(played);   // [ 'Boss Theme' ]
```

Remember: `indexOf` returns `-1` when the item isn't there, so always check before splicing!
=== task
Below the `// Step 3` comment:

1. Create an empty `const` array called `done`.
2. Write a function `completeTask(task)`:
   - find the task's index in `tasks`
   - if it's not found (`-1`), return `false`
   - otherwise remove it from `tasks` with `splice`, push it onto `done` and return `true`
3. Then add these lines:

```js
console.log(completeTask("Buy milk"));
console.log(completeTask("Fly to Mars"));
console.log(done);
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
```
=== hint
`const index = tasks.indexOf(task);` then `if (index === -1) { return false; }` and `tasks.splice(index, 1);`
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

// Step 3: create the done array, write completeTask(task), then try it out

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
=== tests
code | Uses indexOf and splice | /\.indexOf\s*\([\s\S]*\.splice\s*\(/
expr | Moves a task from tasks to done | typeof completeTask === 'function' && completeTask('Water plants') === true && !tasks.includes('Water plants') && done[done.length - 1] === 'Water plants'
expr | Returns false for a missing task | completeTask('Take a nap') === false && !done.includes('Take a nap')
output | Prints the expected output | Tasks: 2\ntrue\nfalse\nTasks: 3\ntrue\nfalse\n[ 'Buy milk' ]

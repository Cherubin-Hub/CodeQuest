---
title: Step 2: Add Tasks
kind: theory_practice
xp: 15
---
=== theory
A to-do list that lets you add "Buy milk" five times isn't very helpful. Our `addTask` function will **refuse duplicates** and tell the caller whether it worked by returning `true` or `false`:

```js
const inventory = ["sword"];

function pickUp(item) {
  if (inventory.includes(item)) {
    return false; // already have it
  }
  inventory.push(item);
  return true;
}

console.log(pickUp("shield")); // true
console.log(pickUp("sword"));  // false
```

Returning a boolean is a handy pattern: the function does its job *and* reports back, so the rest of the program can react.
=== task
Below the `// Step 2` comment:

1. Write a function `addTask(task)`:
   - if `task` is already in `tasks`, return `false` and change nothing
   - otherwise push it onto `tasks` and return `true`
2. Then add these lines:

```js
console.log(addTask("Water plants"));
console.log(addTask("Buy milk"));
console.log(`Tasks: ${countTasks()}`);
```

The full output should be:

```
Tasks: 2
true
false
Tasks: 3
```
=== hint
Start with `if (tasks.includes(task)) { return false; }`, then `tasks.push(task);` and `return true;`.
=== starter
const tasks = ["Buy milk", "Walk the dog"];

function countTasks() {
  return tasks.length;
}

console.log(`Tasks: ${countTasks()}`);

// Step 2: write addTask(task), then try it out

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
=== tests
code | Uses includes | /\.includes\s*\(/
expr | Refuses a duplicate | typeof addTask === 'function' && addTask('Walk the dog') === false && tasks.length === 3
expr | Adds a new task to the end | addTask('Bake cookies') === true && tasks[tasks.length - 1] === 'Bake cookies'
output | Prints the expected output | Tasks: 2\ntrue\nfalse\nTasks: 3

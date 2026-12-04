## Store data in an array
```js
const tasks = ["Buy milk", "Walk the dog"];
tasks.length; // 2
```

## Add only if missing
```js
function addTask(task) {
  if (tasks.includes(task)) {
    return false;
  }
  tasks.push(task);
  return true;
}
```

## Find and remove one item
```js
const index = tasks.indexOf(task); // -1 if missing
if (index !== -1) {
  tasks.splice(index, 1); // remove 1 item at index
}
```

## Numbered list (humans count from 1)
```js
for (let i = 0; i < tasks.length; i++) {
  console.log(`${i + 1}. ${tasks[i]}`);
}
```

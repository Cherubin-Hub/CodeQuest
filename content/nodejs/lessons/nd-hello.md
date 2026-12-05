---
title: Hello, Node.js!
kind: theory_practice
---
=== theory
JavaScript started life inside web browsers. **Node.js** lets the same language run on a computer or a server, with no browser at all. Developers use it to build web servers, command-line tools and scripts that work with files.

A Node program is a plain `.js` file. You run it from a terminal:

```bash
node index.js
```

Node reads the file from top to bottom and runs every line. Anything you pass to `console.log()` is printed in the terminal:

```js
console.log("Lighthouse keeper reporting for duty");
console.log("Lamps lit:", 3);
```

```
Lighthouse keeper reporting for duty
Lamps lit: 3
```

In CodeQuest, **Run** does the same as `node index.js`: your program's output appears in the **Console** tab.
=== task
Add a second line to `index.js` that prints `Node is running!` under the greeting.
=== hint
Copy the first line and change the text inside the quotes to `Node is running!`.
=== starter
console.log("Hello from the server side!");
// Print the second message on the next line
=== solution
console.log("Hello from the server side!");
console.log("Node is running!");
=== tests
output | The program prints both lines | Hello from the server side!\nNode is running!
code | You used console.log twice | /console\.log\([\s\S]*console\.log\(/

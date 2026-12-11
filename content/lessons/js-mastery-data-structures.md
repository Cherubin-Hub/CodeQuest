---
title: Org Chart Explorer
kind: mastery
---
=== theory
🏢 An HR tool shows a company org chart level by level and can explain the reporting line from the CEO down to any employee. Combine a head-index queue, an explicit stack, and a generator to explore the tree without recursion limits.
=== task
Each node is `{ name, reports }`; `reports` is an optional array of child nodes.

1. Write generator `levelOrder(root)` yielding `{ name, depth }` in breadth-first order (root has depth 0, siblings left to right). Use an array with a head index instead of `shift()`. Yield each node **before** reading its `reports`, so taking only the first value never touches the children. A `null` root yields nothing.
2. Write `chainTo(root, name)` returning the array of names from the root down to the first node with that name in depth-first, left-to-right order, or `null` when it is missing. Use an explicit stack (no recursion).

The starter prints:

```
0 Ada
1 Ben
1 Cy
2 Dee
2 Eve
Ada > Cy > Eve
null
```
=== hint
Queue entries can carry their depth: `{ node, depth }`. For `chainTo`, push `{ node, path }` pairs and push children from last to first.
=== starter
const org = {
  name: "Ada",
  reports: [
    { name: "Ben", reports: [{ name: "Dee" }] },
    { name: "Cy", reports: [{ name: "Eve" }] },
  ],
};

function* levelOrder(root) {
  // Your code here
}

function chainTo(root, name) {
  // Your code here
}

for (const { name, depth } of levelOrder(org)) console.log(depth, name);
console.log(chainTo(org, "Eve")?.join(" > "));
console.log(chainTo(org, "Zed"));
=== solution
const org = {
  name: "Ada",
  reports: [
    { name: "Ben", reports: [{ name: "Dee" }] },
    { name: "Cy", reports: [{ name: "Eve" }] },
  ],
};

function* levelOrder(root) {
  const queue = root ? [{ node: root, depth: 0 }] : [];
  let head = 0;
  while (head < queue.length) {
    const { node, depth } = queue[head];
    queue[head++] = undefined;
    yield { name: node.name, depth };
    for (const child of node.reports ?? []) queue.push({ node: child, depth: depth + 1 });
  }
}

function chainTo(root, name) {
  const stack = root ? [{ node: root, path: [root.name] }] : [];
  while (stack.length) {
    const { node, path } = stack.pop();
    if (node.name === name) return path;
    const children = node.reports ?? [];
    for (let i = children.length - 1; i >= 0; i--) {
      stack.push({ node: children[i], path: [...path, children[i].name] });
    }
  }
  return null;
}

for (const { name, depth } of levelOrder(org)) console.log(depth, name);
console.log(chainTo(org, "Eve")?.join(" > "));
console.log(chainTo(org, "Zed"));
=== tests
nocode | Avoids shifting the queue | /[.]shift[(]/
output | Prints the org chart and a reporting line | 0 Ada\n1 Ben\n1 Cy\n2 Dee\n2 Eve\nAda > Cy > Eve\nnull
expr | Visits a wider tree level by level | (()=>{const t={name:"r",reports:[{name:"a",reports:[{name:"c"},{name:"d"}]},{name:"b",reports:[{name:"e"}]}]};return [...levelOrder(t)].map(x=>x.depth+x.name).join()==="0r,1a,1b,2c,2d,2e"&&[...levelOrder(null)].length===0;})()
expr | Yields lazily before reading reports | (()=>{const it=levelOrder({name:"A",get reports(){throw new Error("too early");}});const first=it.next().value;return first.name==="A"&&first.depth===0;})()
expr | Finds the first match depth-first | (()=>{const t={name:"r",reports:[{name:"a",reports:[{name:"x"}]},{name:"x"}]};return chainTo(t,"x").join()==="r,a,x"&&chainTo(t,"r").join()==="r"&&chainTo(null,"r")===null;})()
expr | Handles very deep chains without recursion | (()=>{let node={name:"n0"};const root=node;for(let i=1;i<20000;i++){const c={name:"n"+i};node.reports=[c];node=c;}return chainTo(root,"n19999").length===20000&&[...levelOrder(root)].length===20000;})()

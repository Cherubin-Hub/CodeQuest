---
title: Search a Tree Iteratively
kind: theory_practice
---
=== theory
A tree node can contain `{ id, children }`. Depth-first search explores a branch before its siblings. An explicit stack avoids one function call per depth. Push children in reverse order to visit them in their original left-to-right order. For this lesson inputs are acyclic trees; graphs will need a visited set.
=== task
Write `findNode(root,id)` using an explicit stack. Return the first matching node in depth-first left-to-right order, or null. A null root is empty. Nodes without children are leaves.
=== hint
Pop one node at a time. Push its children from last to first so the leftmost child is visited next.
=== starter
function findNode(root,id) {
  // Use a work stack.
}
=== solution
function findNode(root, id) {
    const stack = root ? [root] : [];
    while (stack.length) {
        const node = stack.pop();
        if (node.id === id)
            return node;
        const children = node.children ?? [];
        for (let i = children.length - 1; i >= 0; i--)
            stack.push(children[i]);
    }
    return null;
}
=== tests
expr | Finds nested nodes and respects traversal order | (()=>{const first={id:"x"},second={id:"x"};const root={id:"r",children:[{id:"a",children:[first]},second]};return findNode(root,"x")===first&&findNode(root,"r")===root;})()
expr | Handles missing and empty trees | findNode(null,"x")===null && findNode({id:"a"},"z")===null
=== quiz
? Root `r` has children `a` and `b`; `a` has children `a1` and `a2`. What is the depth-first, left-to-right order?
+ `r, a, a1, a2, b`
- `r, a, b, a1, a2`
- `a1, a2, a, b, r`
> Depth-first finishes a branch before moving to the next sibling. Visiting level by level is breadth-first.

? What does this print?
```js
const stack = [];
stack.push("a", "b", "c");
console.log(stack.pop(), stack.pop());
```
+ `c b`
- `a b`
- `c a`
> A stack is last in, first out. `pop` takes from the end.

? What does this print?
```js
const tree = { id: "r", children: [{ id: "a" }, { id: "b" }] };
const stack = [tree];
const order = [];
while (stack.length) {
  const node = stack.pop();
  order.push(node.id);
  for (const child of node.children ?? []) stack.push(child);
}
console.log(order.join());
```
+ `r,b,a`
- `r,a,b`
- `a,b,r`
> Children were pushed left to right, so the last one pushed (`b`) is popped first. That breaks left-to-right order.

? How do you make the leftmost child the next node popped?
- Push children left to right
- Sort children by id
+ Push children from last to first
> The last item pushed is the first popped, so the leftmost child must be pushed last.

? Why would a graph search need a visited set when a tree search does not?
- Graphs have no root
+ A graph may contain cycles, so a node can be reached again
- Stacks cannot hold graph nodes
> In a tree each node has one path from the root. Cycles in a graph would make the search loop.

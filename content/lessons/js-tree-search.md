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

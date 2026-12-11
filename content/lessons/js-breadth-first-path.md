---
title: Find a Shortest Unweighted Path
kind: theory_practice
---
=== theory
Breadth-first search explores vertices by distance from the start. A queue gives first-in-first-out processing; a visited set prevents cycles from repeating work. Record each newly reached vertex’s parent to reconstruct a path. With adjacency lists, traversal costs O(V+E). This shortest-path guarantee assumes every edge has equal weight.
=== task
Write `shortestPath(graph,start,goal)` where graph is an object of neighbor arrays. Return a shortest path including both endpoints, or null if unreachable. Missing keys have no outgoing edges. start===goal returns [start]. Avoid repeated queue.shift calls.
=== hint
Mark vertices when enqueuing them, store parent links, and reconstruct backward from the goal when reached.
=== starter
function shortestPath(graph,start,goal) {
  // BFS with parent links, then reconstruct.
}
=== solution
function shortestPath(graph, start, goal) {
    const parent = new Map([[start, null]]), queue = [start];
    for (let head = 0; head < queue.length; head++) {
        const node = queue[head];
        if (node === goal) {
            const path = [];
            for (let x = goal; x !== null; x = parent.get(x))
                path.push(x);
            return path.reverse();
        }
        for (const next of (Object.hasOwn(graph, node) ? graph[node] : [])) {
            if (!parent.has(next)) {
                parent.set(next, node);
                queue.push(next);
            }
        }
    }
    return null;
}
=== tests
expr | Finds the shortest path through a cycle | JSON.stringify(shortestPath({a:["b","c"],b:["a","d"],c:["e"],d:["e"],e:[]},"a","e"))==='["a","c","e"]'
expr | Handles missing and equal endpoints | shortestPath({a:[]},"a","z")===null&&shortestPath({},"x","x").join()==="x"
expr | Handles object-prototype-looking vertices | shortestPath({a:["constructor"]},"a","constructor").join()==="a,constructor"

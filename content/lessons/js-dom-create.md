---
title: Create and Append Elements
kind: theory_practice
---
=== theory
document.createElement creates a node without adding it to the page. Set its properties, then append it to a parent. textContent treats user text as text; innerHTML parses markup and can introduce security problems. replaceChildren clears or replaces a container. A DocumentFragment can collect multiple nodes before inserting them together.
=== task
Write renderNames(names) replacing #names with one li per name, in order. Preserve literal text such as <img>. Empty input clears the list.
=== hint
Clear the container, create each li, set textContent, then append.
=== starter
function renderNames(names){}
=== setup
{"runtime":"browser","html":"<ul id=\"names\"></ul>"}
=== solution
function renderNames(names) {
    const list = document.querySelector("#names");
    list.replaceChildren();
    for (const name of names) {
        const li = document.createElement("li");
        li.textContent = name;
        list.append(li);
    }
}
=== tests
expr | Renders literal text and order | (()=>{renderNames(["A","<img>"]);const nodes=[...document.querySelectorAll("#names li")];return nodes.length===2&&nodes[1].textContent==="<img>"&&!document.querySelector("#names img");})()
expr | Replaces rather than accumulating | (()=>{renderNames(["B"]);if(document.querySelectorAll("li").length!==1)return false;renderNames([]);return document.querySelector("#names").children.length===0;})()

=== quiz
? After `const li = document.createElement("li");`, where is `li`?
- At the end of the page
- Inside the first list
+ Not in the page yet
> `createElement` only creates a node; you must append it to a parent.

? Why use `textContent` instead of `innerHTML` for a user's name?
+ `innerHTML` parses markup, so text like `<img ...>` could become a real element
- `textContent` is the only one that works on `li`
- `innerHTML` can't show text
> `textContent` keeps user text as literal text, which is safer.

? What does `list.replaceChildren()` with no arguments do?
- Nothing
+ Removes all of `list`'s children
- Removes `list` from the page
> `replaceChildren` replaces the children with whatever you pass, and with nothing it clears them.

? What is a `DocumentFragment` useful for?
- Deleting several nodes at once
+ Collecting several new nodes and inserting them together
- Copying the whole page
> Build items into the fragment, then append it once.

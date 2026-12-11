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

---
title: Render Untrusted Text Safely
kind: theory_practice
---
=== theory
Parsing untrusted text with innerHTML can turn data into executable markup. Prefer textContent and DOM creation when displaying names, comments, and messages. Escaping HTML is context-specific and does not automatically make a string safe in a URL, script, or CSS context. A trusted HTML sanitizer is a separate choice when rich markup is truly required.
=== task
Write renderComment(root,author,message) replacing root with one article containing strong author text and p message text. Treat all inputs as literal text.
=== hint
Create nodes and set textContent rather than building markup from input.
=== starter
function renderComment(root,author,message){}
=== setup
{"runtime":"browser","html":"<div id=\"app\"></div>"}
=== solution
function renderComment(root, author, message) {
    const article = document.createElement("article"), name = document.createElement("strong"), body = document.createElement("p");
    name.textContent = author;
    body.textContent = message;
    article.append(name, body);
    root.replaceChildren(article);
}
=== tests
expr | Does not interpret hostile markup | (()=>{const r=document.querySelector("#app");renderComment(r,"<img src=x>","<script>bad</script>");return r.querySelector("strong").textContent==="<img src=x>"&&r.querySelector("p").textContent==="<script>bad</script>"&&!r.querySelector("img,script");})()

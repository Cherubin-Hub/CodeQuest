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
=== quiz
? `el.innerHTML = name` is used, and `name` is `<img src=x onerror=alert(1)>`. What happens?
- The text is shown literally
- The browser rejects the assignment
+ An image element is created and its error handler can run
> `innerHTML` parses the string as markup, so data becomes executable HTML.

? What does the page show after `el.textContent = "<b>hi</b>"`?
- The word **hi** in bold
- Nothing
+ The literal text `<b>hi</b>`
> `textContent` sets plain text. Angle brackets are displayed, never parsed.

? Which code safely shows the author in a `<strong>` element?
+ `strong.textContent = author`
- `` root.innerHTML = `<strong>${author}</strong>` ``
- `strong.innerHTML = author`
> Creating the element and setting its text keeps the author as data. Both `innerHTML` options parse it.

? Is HTML escaping enough to put a user value into an `href`?
- Yes, escaped text is safe everywhere
+ No, a value like `javascript:...` is still dangerous in a URL
> Escaping is context-specific. URLs, scripts and CSS each need their own rules.

? Which call removes the root's existing content and inserts the new article?
- `root.append(article)`
+ `root.replaceChildren(article)`
- `root.textContent = article`
> `append` keeps existing children, and assigning an element to `textContent` would show `[object HTMLElement]`.

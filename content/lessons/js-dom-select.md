---
title: Select Elements and Handle Missing Matches
kind: theory_practice
---
=== theory
The browser exposes a document tree. document.querySelector uses a CSS selector and returns the first matching element or null. querySelectorAll returns a static collection of matches. Always decide what to do when an expected node is absent. The Preview tab contains the supplied HTML; your editor contains JavaScript that operates on it.
=== task
Write setHeading(text) finding #heading and setting its textContent. Return true if found, false otherwise. Do not interpret the text as HTML.
=== hint
Check the selector result before assigning textContent.
=== starter
function setHeading(text){}
=== setup
{"runtime":"browser","html":"<h1 id=\"heading\">Welcome</h1>"}
=== solution
function setHeading(text) {
    const el = document.querySelector("#heading");
    if (!el)
        return false;
    el.textContent = text;
    return true;
}
=== tests
expr | Updates text safely | setHeading("<b>Hello</b>")&&document.querySelector("#heading").textContent==="<b>Hello</b>"&&document.querySelector("#heading b")===null
expr | Handles a missing match | (()=>{document.querySelector("#heading").remove();return setHeading("x")===false;})()

=== quiz
? What does `document.querySelector("#missing")` return when nothing matches?
- `undefined`
+ `null`
- An empty list
> `querySelector` gives the first match or `null`, so check before using the result.

? Which selector finds the element with `id="heading"`?
- `"heading"`
- `".heading"`
+ `"#heading"`
> `#` selects by id, `.` by class, and a bare word by tag name.

? What does the page show after `el.textContent = "<b>Hi</b>";`?
+ The literal text `<b>Hi</b>`
- **Hi** in bold
- Nothing
> `textContent` treats the value as plain text, never as HTML.

? What happens with `document.querySelector("#missing").textContent = "Hi";`?
- Nothing; it's ignored
+ A `TypeError` is thrown
- A new element is created
> You can't set a property on `null`. Check the result first.

---
title: Register and Remove an Event Listener
kind: theory_practice
---
=== theory
addEventListener attaches a listener without replacing other listeners. Removing it requires the same event type and function reference. Returning a cleanup function makes ownership explicit and prevents repeated mounting from accumulating listeners. Use real button elements for actions so click behavior also works with keyboard activation.
=== task
Write connectCounter(button,output). Start at 0, display it, increment on each click, and return cleanup() removing the listener. Keep independent state per connection.
=== hint
Define a named local handler and close over it in cleanup.
=== starter
function connectCounter(button,output){}
=== setup
{"runtime":"browser","html":"<button>Count</button><output></output>"}
=== solution
function connectCounter(button, output) {
    let n = 0;
    output.textContent = "0";
    function click() {
        output.textContent = String(++n);
    }
    button.addEventListener("click", click);
    return () => button.removeEventListener("click", click);
}
=== tests
expr | Counts clicks and stops after cleanup | (()=>{const b=document.querySelector("button"),o=document.querySelector("output"),off=connectCounter(b,o);b.click();b.click();if(o.textContent!=="2")return false;off();off();b.click();return o.textContent==="2";})()

=== quiz
? You call `button.addEventListener("click", a)` and then `addEventListener("click", b)` with a different function `b`. What happens on a click?
- Only `b` runs
+ Both `a` and `b` run
- Only `a` runs
> `addEventListener` adds a listener without replacing existing ones.

? Why doesn't this remove anything?
```js
button.addEventListener("click", () => count++);
button.removeEventListener("click", () => count++);
```
+ The two arrows are different function objects
- `removeEventListener` only works on forms
- The event type should be `"onclick"`
> Removing needs the very same function reference, so store the handler in a variable.

? Why return a `cleanup()` function from a setup function?
- To make the click faster
+ So the caller can remove the listener and avoid piling up duplicates
- Browsers require it
> Explicit cleanup prevents repeated setups from adding more and more listeners.

? Why use a real `<button>` for an action?
- Only buttons can have click listeners
+ It works with the keyboard too, e.g. Enter and Space trigger `click`
- It looks nicer by default
> Buttons are focusable and keyboard-activatable without extra code.

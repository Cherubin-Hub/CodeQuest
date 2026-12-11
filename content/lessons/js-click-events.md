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

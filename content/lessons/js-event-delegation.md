---
title: Delegate Events to Dynamic Children
kind: theory_practice
---
=== theory
Events bubble from a target through its ancestors. One listener on a list can handle buttons added later. event.target may be an icon inside a button, so use closest to locate the action control. Check that the matched control belongs to the intended container. Delegation reduces listener management for changing collections.
=== task
Write delegateRemove(list) returning cleanup. On clicks inside a button with data-remove, remove its closest li only when that li belongs to list. Handle clicks on nested spans and buttons added after registration.
=== hint
Find the action button with closest, then find and verify the li.
=== starter
function delegateRemove(list){}
=== setup
{"runtime":"browser","html":"<ul><li><button data-remove><span>Delete</span></button></li></ul>"}
=== solution
function delegateRemove(list) {
    function click(e) {
        const button = e.target.closest("button[data-remove]");
        if (!button || !list.contains(button))
            return;
        const li = button.closest("li");
        if (li && li.parentElement === list)
            li.remove();
    }
    list.addEventListener("click", click);
    return () => list.removeEventListener("click", click);
}
=== tests
expr | Handles nested targets and future children | (()=>{const l=document.querySelector("ul"),off=delegateRemove(l);l.querySelector("span").click();if(l.children.length!==0)return false;const li=document.createElement("li");li.innerHTML="<button data-remove>Delete</button>";l.append(li);li.querySelector("button").click();off();return l.children.length===0;})()

=== quiz
? You click a `<span>` icon inside a `<button>`. What is `event.target`?
+ The `<span>`
- The `<button>`
- The element that has the listener
> `target` is the innermost element clicked. Use `closest("button")` to reach the button.

? What does `el.closest("[data-remove]")` return?
- Only children of `el` that match
+ `el` itself or its nearest ancestor that matches, or `null`
- Every matching element on the page
> `closest` walks up from the element (starting with itself) and returns the first match.

? Why can one listener on a list handle buttons added **later**?
- The browser copies the listener to new buttons
+ Clicks bubble up from the button to the list, where the listener is
- Listeners on lists run for every click on the page
> Bubbling lets an ancestor hear events from any descendant, old or new.

? Why check that the found `li` belongs to your list (e.g. `list.contains(li)`)?
- `closest` can return a text node
+ `closest` can climb past the list and match an `li` in an outer container
- Removed items still fire events
> Make sure the matched element is inside the container you meant to manage.

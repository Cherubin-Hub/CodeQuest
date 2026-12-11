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

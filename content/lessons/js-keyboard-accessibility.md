---
title: Support Keyboard Dismissal
kind: theory_practice
---
=== theory
Semantic controls handle most keyboard activation for you. Custom interactions such as a dismissible panel still need a keyboard contract: Escape closes it, focus returns to its trigger, and hidden content is not left visually active. Key events include many other keys, so handle only the intended one. This exercise is a panel, not a complete modal focus trap.
=== task
Write connectDismiss(panel,trigger) returning cleanup. On panel keydown Escape, set panel.hidden=true and focus trigger. Ignore other keys.
=== hint
Check event.key and call the trigger’s focus method after hiding the panel.
=== starter
function connectDismiss(panel,trigger){}
=== setup
{"runtime":"browser","html":"<button>Open panel</button><section tabindex=\"-1\">Details</section>"}
=== solution
function connectDismiss(panel, trigger) {
    function key(e) {
        if (e.key === "Escape") {
            panel.hidden = true;
            trigger.focus();
        }
    }
    panel.addEventListener("keydown", key);
    return () => panel.removeEventListener("keydown", key);
}
=== tests
expr | Ignores unrelated keys and restores focus on Escape | (()=>{const p=document.querySelector("section"),b=document.querySelector("button"),off=connectDismiss(p,b);p.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter"}));if(p.hidden)return false;p.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}));off();return p.hidden&&document.activeElement===b;})()

=== quiz
? Which check runs only for the Escape key?
- `event.key === "Esc"`
+ `event.key === "Escape"`
- `event.keyCode === "Escape"`
> Modern browsers report the Escape key as `event.key === "Escape"`.

? Why check the key at all in a `keydown` handler?
+ `keydown` fires for every key, so the panel would close on any keypress
- `keydown` only fires for Escape anyway
- To make the handler run faster
> Handle only the key your contract names, and ignore the others.

? After closing the panel with Escape, where should focus go?
- Nowhere, focus can stay on the hidden panel
- To the first link on the page
+ Back to the trigger that opened the panel
> Returning focus to the trigger keeps keyboard users where they were.

? What does `panel.hidden = true` do?
- Makes the panel transparent but still focusable
+ Hides the panel so it is no longer shown or active
- Deletes the panel from the page
> The `hidden` property hides the element without removing it.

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

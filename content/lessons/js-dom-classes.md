---
title: Update Classes and Accessible State
kind: theory_practice
---
=== theory
classList.add/remove/toggle changes CSS classes without replacing unrelated ones. Visual state should agree with programmatic state: a toggle button can expose aria-pressed for assistive technology. Attributes are strings, so use "true" or "false" explicitly. Appearance alone should not be the only indication that a control changed state.
=== task
Write setSelected(selected) updating #choice. Toggle class selected and set aria-pressed to the same boolean as text. Preserve its existing base class.
=== hint
classList.toggle takes a second argument that forces the desired state.
=== starter
function setSelected(selected){}
=== setup
{"runtime":"browser","html":"<button id=\"choice\" class=\"base\" aria-pressed=\"false\">Select</button>"}
=== solution
function setSelected(selected) {
    const button = document.querySelector("#choice");
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
}
=== tests
expr | Keeps visual and accessible state aligned | (()=>{setSelected(true);const b=document.querySelector("#choice");return b.classList.contains("selected")&&b.classList.contains("base")&&b.getAttribute("aria-pressed")==="true";})()
expr | Can return to the off state | (()=>{setSelected(false);const b=document.querySelector("#choice");return !b.classList.contains("selected")&&b.getAttribute("aria-pressed")==="false";})()

=== quiz
? An element has `class="choice"`. What happens with `el.className = "selected";`?
- It now has both `choice` and `selected`
+ `choice` is replaced; only `selected` remains
- Nothing changes
> Assigning `className` replaces all classes. `classList` adds or removes one without touching others.

? What does `el.classList.toggle("selected", false)` do?
+ Makes sure `selected` is removed
- Flips `selected` on or off
- Adds `selected`
> The second argument forces the state: `true` adds, `false` removes.

? What type is an attribute's value, such as `aria-pressed`?
- A boolean
+ A string, such as `"true"` or `"false"`
- A number
> Attributes are strings, so set `"true"` or `"false"` explicitly, e.g. with `String(selected)`.

? Why set `aria-pressed` as well as a CSS class?
- CSS classes don't work on buttons
+ Assistive technology can announce the state, not just show a color change
- It's needed for `classList` to work
> Appearance alone shouldn't be the only sign that a control changed.

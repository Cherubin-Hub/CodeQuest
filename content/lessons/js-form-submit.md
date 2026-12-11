---
title: Handle Form Submission
kind: theory_practice
---
=== theory
Listen for submit on the form instead of only click on its button; submission can also happen from the keyboard. preventDefault keeps the page from navigating while JavaScript handles the data. Read values, validate, update the interface, and clear an input only after a successful operation. Validation failures need understandable messages.
=== task
Write connectForm(form,output) returning cleanup. On submit prevent default; trim form.elements.name.value. Show Hello, <name>! for nonempty text and Name is required for blank text. Clear the input only on success.
=== hint
Call preventDefault at the start of the submit handler.
=== starter
function connectForm(form,output){}
=== setup
{"runtime":"browser","html":"<form><label>Name <input name=\"name\"></label><button>Greet</button></form><output role=\"status\"></output>"}
=== solution
function connectForm(form, output) {
    function submit(e) {
        e.preventDefault();
        const input = form.elements.namedItem("name"), name = input.value.trim();
        output.textContent = name ? `Hello, ${name}!` : "Name is required";
        if (name)
            input.value = "";
    }
    form.addEventListener("submit", submit);
    return () => form.removeEventListener("submit", submit);
}
=== tests
expr | Handles submit and prevents navigation | (()=>{const f=document.querySelector("form"),o=document.querySelector("output");connectForm(f,o);f.elements.name.value=" Ada ";const e=new Event("submit",{bubbles:true,cancelable:true});f.dispatchEvent(e);return e.defaultPrevented&&o.textContent==="Hello, Ada!"&&f.elements.name.value==="";})()
expr | Reports blank input | (()=>{const f=document.querySelector("form");f.elements.name.value=" ";f.dispatchEvent(new Event("submit",{cancelable:true}));return document.querySelector("output").textContent==="Name is required";})()

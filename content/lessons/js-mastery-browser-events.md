---
title: To-Do List with Events
kind: mastery
---
=== theory
✅ **Daily tasks!** A to-do widget needs to add tasks from a form, mark them done with one delegated listener, let the keyboard clear the field, and tidy up its listeners when it is removed.
=== task
The page contains:

```html
<form><label>Task <input name="task"></label><button>Add</button></form>
<output role="status"></output>
<ul></ul>
```

Write `connectTodos(form, status, list)` that returns `cleanup()`:

- **Submit** on the form: prevent the default, trim `form.elements.task.value`.
  - Blank: show `Task is required` in `status` and keep the input as it is.
  - Otherwise: append an `li` containing a `span` with the task text and a `button` with a `data-done` attribute and text `Done`. Show `Added: <task>` in `status` and clear the input.
- **Click** inside `list` (one delegated listener): when a `button[data-done]` is clicked, toggle class `done` on its `li` (only an `li` that belongs to `list`).
- **Keydown** `Escape` in the task input clears it; other keys do nothing.
- `cleanup()` removes every listener you added.
=== hint
Keep each handler in a named variable so `cleanup` can pass the same function to `removeEventListener`. In the click handler, start with `event.target.closest("button[data-done]")`.
=== starter
function connectTodos(form, status, list) {
  // Your code here
}
=== setup
{"runtime":"browser","html":"<form><label>Task <input name=\"task\"></label><button>Add</button></form><output role=\"status\"></output><ul></ul>"}
=== solution
function connectTodos(form, status, list) {
    const input = form.elements.task;
    function submit(e) {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) {
            status.textContent = "Task is required";
            return;
        }
        const li = document.createElement("li");
        const span = document.createElement("span");
        span.textContent = text;
        const button = document.createElement("button");
        button.setAttribute("data-done", "");
        button.textContent = "Done";
        li.append(span, button);
        list.append(li);
        status.textContent = `Added: ${text}`;
        input.value = "";
    }
    function click(e) {
        const button = e.target.closest("button[data-done]");
        if (!button || !list.contains(button))
            return;
        const li = button.closest("li");
        if (li && li.parentElement === list)
            li.classList.toggle("done");
    }
    function key(e) {
        if (e.key === "Escape")
            input.value = "";
    }
    form.addEventListener("submit", submit);
    list.addEventListener("click", click);
    input.addEventListener("keydown", key);
    return () => {
        form.removeEventListener("submit", submit);
        list.removeEventListener("click", click);
        input.removeEventListener("keydown", key);
    };
}
=== tests
expr | Adds a task on submit | (()=>{const f=document.querySelector("form"),s=document.querySelector("output"),l=document.querySelector("ul"),off=connectTodos(f,s,l);f.elements.task.value=" Water plants ";const e=new Event("submit",{bubbles:true,cancelable:true});f.dispatchEvent(e);off();const li=l.querySelector("li");return e.defaultPrevented&&li&&li.querySelector("span").textContent==="Water plants"&&li.querySelector("button[data-done]").textContent==="Done"&&s.textContent==="Added: Water plants"&&f.elements.task.value==="";})()
expr | Reports a blank task | (()=>{const f=document.querySelector("form"),s=document.querySelector("output"),l=document.querySelector("ul"),off=connectTodos(f,s,l);f.elements.task.value="  ";f.dispatchEvent(new Event("submit",{cancelable:true}));off();return s.textContent==="Task is required"&&l.children.length===1&&f.elements.task.value==="  ";})()
expr | Toggles done on new items through delegation | (()=>{const f=document.querySelector("form"),s=document.querySelector("output"),l=document.querySelector("ul"),off=connectTodos(f,s,l);f.elements.task.value="<i>Read</i>";f.dispatchEvent(new Event("submit",{cancelable:true}));const li=l.children[1],b=li.querySelector("button");b.click();const on=li.classList.contains("done");b.click();const off2=!li.classList.contains("done");li.querySelector("span").click();off();return on&&off2&&!li.classList.contains("done")&&!l.querySelector("i")&&!l.children[0].classList.contains("done");})()
expr | Escape clears the input, other keys do not | (()=>{const f=document.querySelector("form"),i=f.elements.task,off=connectTodos(f,document.querySelector("output"),document.querySelector("ul"));i.value="draft";i.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));const kept=i.value==="draft";i.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));off();return kept&&i.value==="";})()
expr | Cleanup removes every listener | (()=>{const f=document.querySelector("form"),s=document.querySelector("output"),l=document.querySelector("ul"),off=connectTodos(f,s,l);off();f.elements.task.value="Late";f.dispatchEvent(new Event("submit",{cancelable:true}));l.querySelector("button").click();const i=f.elements.task;i.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));return l.children.length===2&&!l.children[0].classList.contains("done")&&i.value==="Late";})()

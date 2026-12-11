---
title: Final Project: Accessible Task Board
kind: project
---
=== theory
Build an accessible task board in the real DOM preview. This is the Intermediate final project: combine records, arrays, event handling, validation, rendering and JSON persistence. Automated tests exercise behavior; you should also run the app, tab through its controls and try the failure cases yourself. The supplied localStorage implements Storage in memory and resets between runs, so it does not access your real browsing data.
=== task
Implement mountTaskBoard(root,storage=localStorage), returning cleanup(). Also mount it on #app for the Preview.
1. Render a form with a labelled input named title and an Add button, a select with aria-label="Filter tasks" and values all/active/done, a ul, and an output with role="status".
2. Submit trims the title, rejects blank or >100 characters with status "Invalid title", and adds a new active task with an increasing positive integer id. Clear and focus the input after success.
3. Render each task as li with its title in a span and a type=button toggle exposing aria-pressed. Use textContent for untrusted titles.
4. Clicking a toggle flips done. Filter changes show only matching tasks.
5. Status after a successful update is "<active> active, <done> done" for all tasks, regardless of filter.
6. Save the full task array as JSON under key task-board after adding or toggling. On saving failure, keep the working in-memory state and display "Changes not saved".
7. On mount, load only arrays whose records have unique positive safe-integer id, nonblank title of at most 100 trimmed characters, and boolean done. Invalid/malformed saved data becomes an empty list. New IDs exceed loaded IDs.
8. cleanup removes this mount’s form, filter, and list listeners; repeated cleanup is safe. An empty saved list is valid.
=== hint
Keep tasks private to the mount, render from state, validate storage before adopting it, and retain listener references for cleanup.
=== starter
function mountTaskBoard(root,storage=localStorage){
 // Build and connect the task board.
}
mountTaskBoard(document.querySelector("#app"));
=== setup
{"runtime":"browser","html":"<div id=\"app\"></div>"}
=== solution
function mountTaskBoard(root, storage = localStorage) {
    let tasks = [];
    try {
        const saved = JSON.parse(storage.getItem("task-board")), ids = new Set();
        if (Array.isArray(saved) && saved.every(t => t && Number.isSafeInteger(t.id) && t.id > 0 && typeof t.title === "string" && t.title.trim().length > 0 && t.title.trim().length <= 100 && typeof t.done === "boolean" && !ids.has(t.id) && (ids.add(t.id), true)))
            tasks = saved.map(t => ({ id: t.id, title: t.title.trim(), done: t.done }));
    }
    catch {
    }
    let next = tasks.reduce((n, t) => Math.max(n, t.id), 0) + 1;
    root.innerHTML = '<form><label>Task title <input name="title"></label><button type="submit">Add</button></form><label>Show <select aria-label="Filter tasks"><option value="all">All</option><option value="active">Active</option><option value="done">Done</option></select></label><ul></ul><output role="status"></output>';
    const form = root.querySelector("form"), input = form.elements.namedItem("title"), filter = root.querySelector("select"), list = root.querySelector("ul"), status = root.querySelector("output");
    function render() {
        list.replaceChildren();
        for (const task of tasks) {
            if (filter.value === "active" && task.done || filter.value === "done" && !task.done)
                continue;
            const li = document.createElement("li"), text = document.createElement("span"), button = document.createElement("button");
            text.textContent = task.title;
            button.type = "button";
            button.dataset.id = String(task.id);
            button.textContent = task.done ? "Mark active" : "Mark complete";
            button.setAttribute("aria-pressed", String(task.done));
            li.append(text, button);
            list.append(li);
        }
        status.textContent = `${tasks.filter(t => !t.done).length} active, ${tasks.filter(t => t.done).length} done`;
    }
    function save() {
        try {
            storage.setItem("task-board", JSON.stringify(tasks));
        }
        catch {
            status.textContent = "Changes not saved";
        }
    }
    function submit(e) {
        e.preventDefault();
        const title = input.value.trim();
        if (!title || title.length > 100) {
            status.textContent = "Invalid title";
            return;
        }
        tasks.push({ id: next++, title, done: false });
        input.value = "";
        render();
        save();
        input.focus();
    }
    function toggle(e) {
        const button = e.target.closest("button[data-id]");
        if (!button || !list.contains(button))
            return;
        const task = tasks.find(t => t.id === Number(button.dataset.id));
        if (task) {
            task.done = !task.done;
            render();
            save();
        }
    }
    form.addEventListener("submit", submit);
    filter.addEventListener("change", render);
    list.addEventListener("click", toggle);
    render();
    return () => {
        form.removeEventListener("submit", submit);
        filter.removeEventListener("change", render);
        list.removeEventListener("click", toggle);
    };
}
mountTaskBoard(document.querySelector("#app"));
=== tests
expr | Adds trimmed text safely and restores input focus | (()=>{localStorage.clear();const root=document.querySelector("#app");mountTaskBoard(root);const input=root.querySelector("input");input.value=" <img src=x> ";root.querySelector("form").dispatchEvent(new Event("submit",{cancelable:true}));return root.querySelector("li span").textContent==="<img src=x>"&&!root.querySelector("img")&&input.value===""&&document.activeElement===input&&root.querySelector("output").textContent==="1 active, 0 done";})()
expr | Rejects blank titles without adding records | (()=>{localStorage.clear();const root=document.querySelector("#app");mountTaskBoard(root);root.querySelector("input").value=" ";root.querySelector("form").dispatchEvent(new Event("submit",{cancelable:true}));return root.querySelectorAll("li").length===0&&root.querySelector("output").textContent==="Invalid title";})()
expr | Toggles accessible state and filters completed tasks | (()=>{localStorage.clear();const root=document.querySelector("#app");mountTaskBoard(root);const form=root.querySelector("form");for(const name of ["A","B"]){root.querySelector("input").value=name;form.dispatchEvent(new Event("submit",{cancelable:true}));}root.querySelector("li button").click();const pressed=root.querySelector("li button").getAttribute("aria-pressed");const select=root.querySelector("select");select.value="done";select.dispatchEvent(new Event("change"));return pressed==="true"&&root.querySelectorAll("li").length===1&&root.querySelector("li span").textContent==="A"&&root.querySelector("output").textContent==="1 active, 1 done";})()
expr | Reloads persisted records and increments IDs | (()=>{localStorage.setItem("task-board",JSON.stringify([{id:8,title:"Saved",done:true}]));const root=document.querySelector("#app");mountTaskBoard(root);root.querySelector("input").value="New";root.querySelector("form").dispatchEvent(new Event("submit",{cancelable:true}));const saved=JSON.parse(localStorage.getItem("task-board"));return saved.length===2&&saved[0].done&&saved[1].id>8&&root.querySelectorAll("li").length===2;})()
expr | Recovers from malformed and duplicate stored records | (()=>{const root=document.querySelector("#app");for(const saved of ["{",JSON.stringify([{id:1,title:"A",done:false},{id:1,title:"B",done:true}]),JSON.stringify([{id:1,title:"A",done:"yes"}])]){localStorage.setItem("task-board",saved);mountTaskBoard(root);if(root.querySelectorAll("li").length!==0)return false;}return true;})()
expr | Keeps usable state when storage fails | (()=>{const root=document.querySelector("#app"),storage={getItem(){return null;},setItem(){throw new Error("full");}};mountTaskBoard(root,storage);root.querySelector("input").value="Keep me";root.querySelector("form").dispatchEvent(new Event("submit",{cancelable:true}));return root.querySelectorAll("li").length===1&&root.querySelector("output").textContent==="Changes not saved";})()
expr | Cleanup stops event handling | (()=>{localStorage.clear();const root=document.querySelector("#app"),off=mountTaskBoard(root);off();off();root.querySelector("input").value="No work";root.querySelector("form").dispatchEvent(new Event("submit",{cancelable:true}));return root.querySelectorAll("li").length===0;})()

---
title: Shopping List Builder
kind: mastery
---
=== theory
🛒 **Grocery run!** A small shopping-list page has two inputs and a list. Read what the user typed, check it, and update the page safely, using only the DOM tools from this chapter.
=== task
The page contains:

```html
<label>Item <input id="item"></label>
<label>Qty <input id="qty" value="1"></label>
<p id="error" hidden></p>
<ul id="list"></ul>
```

Write `addItem()`:

- Read `#item` (trimmed) and `#qty` (trimmed). The quantity must be a whole number of at least `1`.
- **Invalid** (blank item, or blank, fractional, zero, negative or non-numeric quantity): set `#error`'s text to `Enter an item and a quantity of at least 1`, show it (`hidden = false`), set `aria-invalid="true"` on `#qty`, leave the list unchanged and return `false`.
- **Valid**: append an `li` with class `item` and text `<qty> x <item>` (e.g. `2 x Milk`) to `#list`, hide `#error`, set `aria-invalid="false"` on `#qty`, clear `#item`, and return `true`.
- Item names are text, never HTML.
=== hint
Validate both values first and return early on failure. For the item, build the `li` with `createElement` and set its `textContent`.
=== starter
function addItem() {
  // Your code here
}
=== setup
{"runtime":"browser","html":"<label>Item <input id=\"item\"></label><label>Qty <input id=\"qty\" value=\"1\"></label><p id=\"error\" hidden></p><ul id=\"list\"></ul>"}
=== solution
function addItem() {
    const itemInput = document.querySelector("#item");
    const qtyInput = document.querySelector("#qty");
    const error = document.querySelector("#error");
    const name = itemInput.value.trim();
    const qtyText = qtyInput.value.trim();
    const qty = Number(qtyText);
    if (name === "" || qtyText === "" || !Number.isInteger(qty) || qty < 1) {
        error.textContent = "Enter an item and a quantity of at least 1";
        error.hidden = false;
        qtyInput.setAttribute("aria-invalid", "true");
        return false;
    }
    const li = document.createElement("li");
    li.classList.add("item");
    li.textContent = `${qty} x ${name}`;
    document.querySelector("#list").append(li);
    error.hidden = true;
    qtyInput.setAttribute("aria-invalid", "false");
    itemInput.value = "";
    return true;
}
=== tests
expr | Adds a valid item and clears the name | (()=>{document.querySelector("#item").value=" Milk ";document.querySelector("#qty").value=" 2 ";const ok=addItem();const li=document.querySelector("#list li");return ok===true&&li&&li.textContent==="2 x Milk"&&li.classList.contains("item")&&document.querySelector("#item").value==="";})()
expr | Keeps names as literal text and appends in order | (()=>{document.querySelector("#item").value="<b>Tea</b>";document.querySelector("#qty").value="1";addItem();const items=[...document.querySelectorAll("#list li")];return items.length===2&&items[1].textContent==="1 x <b>Tea</b>"&&!document.querySelector("#list b");})()
expr | Rejects a bad quantity and shows the error | (()=>{document.querySelector("#item").value="Eggs";const q=document.querySelector("#qty"),e=document.querySelector("#error");return ["2.5","0","-1","lots",""," "].every(v=>{q.value=v;return addItem()===false;})&&!e.hidden&&e.textContent==="Enter an item and a quantity of at least 1"&&q.getAttribute("aria-invalid")==="true"&&document.querySelectorAll("#list li").length===2;})()
expr | Rejects a blank item | (()=>{document.querySelector("#item").value="   ";document.querySelector("#qty").value="3";return addItem()===false&&document.querySelectorAll("#list li").length===2;})()
expr | A valid add clears the error state | (()=>{document.querySelector("#item").value="Bread";document.querySelector("#qty").value="3";const ok=addItem(),e=document.querySelector("#error");return ok&&e.hidden&&document.querySelector("#qty").getAttribute("aria-invalid")==="false"&&document.querySelectorAll("#list li")[2].textContent==="3 x Bread";})()
nocode | Does not use innerHTML | /innerHTML/

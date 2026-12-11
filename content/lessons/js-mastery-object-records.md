---
title: Adventurer's Backpack
kind: mastery
---
=== theory
🎒 **Loot time!** Every adventurer carries a backpack record that maps item names to how many of each they own. Items can have any name, even odd ones like `constructor`.

Use object records, dynamic keys, own-property checks and entries to manage it without surprises.
=== task
Write two functions:

- `addItem(bag, name, qty)` — return a **new** bag object where `name`'s count is increased by `qty` (start from `0` if the bag doesn't **own** that key yet). Keep every other item, and leave `bag` unchanged.
- `describeBag(bag)` — return the bag's own items as text like `"potion x3, arrow x3"`, in the order they were added. Return `""` for an empty bag.

Then run this and print the description:

```js
let bag = {};
bag = addItem(bag, "potion", 2);
bag = addItem(bag, "arrow", 3);
bag = addItem(bag, "potion", 1);
console.log(describeBag(bag));
```

Expected output:

```
potion x3, arrow x3
```
=== hint
Read the old count with `Object.hasOwn(bag, name) ? bag[name] : 0`, then build the new record with a spread and a computed key `[name]`. `Object.entries` gives you `[name, count]` pairs to turn into text.
=== starter
function addItem(bag, name, qty) {
  // Your code here
}

function describeBag(bag) {
  // Your code here
}

let bag = {};
bag = addItem(bag, "potion", 2);
bag = addItem(bag, "arrow", 3);
bag = addItem(bag, "potion", 1);
console.log(describeBag(bag));
=== solution
function addItem(bag, name, qty) {
    const current = Object.hasOwn(bag, name) ? bag[name] : 0;
    return { ...bag, [name]: current + qty };
}

function describeBag(bag) {
    const parts = [];
    for (const [name, count] of Object.entries(bag))
        parts.push(`${name} x${count}`);
    return parts.join(", ");
}

let bag = {};
bag = addItem(bag, "potion", 2);
bag = addItem(bag, "arrow", 3);
bag = addItem(bag, "potion", 1);
console.log(describeBag(bag));
=== tests
output | Prints the backpack | potion x3, arrow x3
expr | Adds to existing and new items | (()=>{const b=addItem(addItem({rope:1},"rope",4),"torch",2);return b.rope===5&&b.torch===2;})()
expr | Leaves the original bag unchanged | (()=>{const a={gem:1};const b=addItem(a,"gem",2);return a!==b&&a.gem===1&&b.gem===3&&Object.keys(a).length===1;})()
expr | Handles inherited-looking names | addItem({},"constructor",2).constructor===2&&addItem({},"toString",1).toString===1
expr | Describes other and empty bags | describeBag({map:1,key:0})==="map x1, key x0"&&describeBag({})===""
expr | Ignores inherited fields | (()=>{const b=Object.create({hidden:9});b.coin=4;return describeBag(b)==="coin x4"&&addItem(b,"hidden",1).hidden===1;})()

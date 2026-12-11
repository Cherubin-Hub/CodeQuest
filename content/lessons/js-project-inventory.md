---
title: Mastery Project: Inventory Manager
kind: mastery
---
=== theory
Build an in-memory inventory API for a small shop. This Intermediate mastery project combines objects, validation, collection transforms, closures, and JSON. The store owns its records; callers must not be able to change stored state by editing an input object or a returned list. Prices are integer cents, so totals avoid fractional currency rounding. `Number.isSafeInteger(value)` checks that a value is an integer representable exactly within JavaScript's safe integer range; combine it with `value >= 0` for prices and stock. No browser or network APIs are needed.
=== task
Implement `createInventory()` returning these methods:
1. `add(item)` accepts `{id,name,price,stock}`: id and name must be nonempty strings after trimming; price and stock must be nonnegative safe integers. Store only these four fields, trimming id/name. Throw Error on invalid data or duplicate trimmed IDs; change nothing on failure.
2. `list()` returns copies sorted by id ascending (ASCII IDs).
3. `sell(id, quantity)` requires a positive safe integer quantity, an existing ID, and enough stock. Reduce stock; throw Error without mutation on failure.
4. `totalValue()` sums price times stock.
5. `exportJSON()` serializes the same sorted records as list().
Each inventory must have independent state. Build from the brief; tests use different products and inspect state after failures.
=== hint
Use a private array in a closure. Validate before pushing or selling. Implement list once, returning sorted copies, and reuse it for JSON export.
=== starter
function createInventory() {
  // Build the API from the brief.
}
=== solution
function createInventory() {
    const items = [];
    const valid = n => Number.isSafeInteger(n) && n >= 0;
    function list() {
        return [...items]
            .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
            .map(item => ({ ...item }));
    }
    return {
        add(item) {
            if (!item || typeof item.id !== "string" || !item.id.trim() ||
                typeof item.name !== "string" || !item.name.trim() ||
                !valid(item.price) || !valid(item.stock)) {
                throw new Error("Invalid item");
            }
            const id = item.id.trim();
            if (items.some(item => item.id === id))
                throw new Error("Duplicate ID");
            items.push({ id, name: item.name.trim(), price: item.price, stock: item.stock });
        },
        list,
        sell(id, quantity) {
            const item = items.find(item => item.id === id);
            if (!Number.isSafeInteger(quantity) || quantity <= 0 || !item || item.stock < quantity) {
                throw new Error("Invalid sale");
            }
            item.stock -= quantity;
        },
        totalValue() {
            return items.reduce((sum, item) => sum + item.price * item.stock, 0);
        },
        exportJSON() {
            return JSON.stringify(list());
        },
    };
}
=== tests
expr | Sorts IDs consistently without locale dependence | (() => { const s=createInventory(); for(const id of ["a","Z","A"]) s.add({id,name:id,price:0,stock:0}); return s.list().map(p=>p.id).join() === "A,Z,a"; })()
expr | Starts empty and independent | (() => {const a=createInventory(),b=createInventory(); a.add({id:"a",name:"Tea",price:200,stock:2});return b.list().length===0&&b.totalValue()===0&&a.totalValue()===400;})()
expr | Validates and normalizes records | (() => {const s=createInventory();s.add({id:" b ",name:" Tea ",price:0,stock:0,extra:true});let n=0;for(const p of [{id:"",name:"X",price:1,stock:1},{id:"x",name:"X",price:-1,stock:1},{id:"y",name:"Y",price:1,stock:1.5}])try{s.add(p);}catch{n++;}return n===3&&JSON.stringify(s.list())==='[{"id":"b","name":"Tea","price":0,"stock":0}]';})()
expr | Rejects duplicates without overwriting | (() => {const s=createInventory();s.add({id:"x",name:"X",price:5,stock:2});try{s.add({id:" x ",name:"Other",price:1,stock:1});return false;}catch{return s.list().length===1&&s.totalValue()===10;}})()
expr | Sells and rejects invalid sales atomically | (() => {const s=createInventory();s.add({id:"a",name:"A",price:3,stock:5});s.sell("a",2);let n=0;for(const [id,q] of [["a",4],["a",0],["a",1.5],["missing",1]])try{s.sell(id,q);}catch{n++;}return n===4&&s.list()[0].stock===3&&s.totalValue()===9;})()
expr | Defends state from input and output mutation | (() => {const s=createInventory(),p={id:"a",name:"A",price:2,stock:3};s.add(p);p.stock=90;const out=s.list();out[0].stock=80;return s.list()[0].stock===3;})()
expr | Exports sorted records | (() => {const s=createInventory();s.add({id:"z",name:"Z",price:1,stock:1});s.add({id:"a",name:"A",price:2,stock:3});return JSON.stringify(JSON.parse(s.exportJSON()))===JSON.stringify(s.list())&&s.list()[0].id==="a";})()

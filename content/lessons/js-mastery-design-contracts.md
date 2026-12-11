---
title: Wallet Transfer Service
kind: mastery
---
=== theory
👛 A wallet app moves money between accounts. The business rules must not know how balances are stored, expected mistakes should come back as explicit results, and money must never appear or vanish. Combine an adapter boundary, result contracts, and an invariant check.
=== task
Write `createTransferService(store)`. `store` is an adapter with async `load()` (returns a balances record like `{ alice: 500 }`, in cents) and async `save(balances)`. Return `{ transfer(from, to, amountText) }`, an async function resolving to:

- `{ ok: false, error: "Invalid amount" }` unless `amountText` is a string of digits for a positive integer;
- `{ ok: false, error: "Same account" }` when `from === to`;
- `{ ok: false, error: "Unknown account" }` when either account is not an own property of the balances;
- `{ ok: false, error: "Insufficient funds" }` when `from` has less than the amount;
- otherwise `{ ok: true, balances }` after saving the new balances.

Check the rules in that order, and call `save` only on success. Never mutate the record returned by `load`. Before saving, verify the invariant that the total is unchanged and throw an `Error` if it is not. Store failures should reject, not become results.

The starter prints:

```
{"ok":true,"balances":{"alice":250,"bob":350}}
{"ok":false,"error":"Insufficient funds"}
{"ok":false,"error":"Invalid amount"}
1
```
=== hint
Validate the text with a regex before converting it. Copy the loaded record with spread, update the copy, then compare totals with `Object.values(...).reduce(...)`.
=== starter
function createMemoryStore(initial) {
  let data = { ...initial };
  return {
    saves: 0,
    async load() { return { ...data }; },
    async save(balances) { this.saves++; data = { ...balances }; },
  };
}

function createTransferService(store) {
  // Your code here
}

const store = createMemoryStore({ alice: 500, bob: 100 });
const service = createTransferService(store);
console.log(JSON.stringify(await service.transfer("alice", "bob", "250")));
console.log(JSON.stringify(await service.transfer("alice", "bob", "900")));
console.log(JSON.stringify(await service.transfer("bob", "alice", "1.5")));
console.log(store.saves);
=== solution
function createMemoryStore(initial) {
  let data = { ...initial };
  return {
    saves: 0,
    async load() { return { ...data }; },
    async save(balances) { this.saves++; data = { ...balances }; },
  };
}

const total = record => Object.values(record).reduce((sum, value) => sum + value, 0);
const fail = error => ({ ok: false, error });

function createTransferService(store) {
  return {
    async transfer(from, to, amountText) {
      if (typeof amountText !== "string" || !/^[0-9]+$/.test(amountText)) return fail("Invalid amount");
      const amount = Number(amountText);
      if (!Number.isSafeInteger(amount) || amount <= 0) return fail("Invalid amount");
      if (from === to) return fail("Same account");

      const current = await store.load();
      if (!Object.hasOwn(current, from) || !Object.hasOwn(current, to)) return fail("Unknown account");
      if (current[from] < amount) return fail("Insufficient funds");

      const balances = { ...current, [from]: current[from] - amount, [to]: current[to] + amount };
      if (total(balances) !== total(current)) throw new Error("Transfer would change the total");
      await store.save(balances);
      return { ok: true, balances };
    },
  };
}

const store = createMemoryStore({ alice: 500, bob: 100 });
const service = createTransferService(store);
console.log(JSON.stringify(await service.transfer("alice", "bob", "250")));
console.log(JSON.stringify(await service.transfer("alice", "bob", "900")));
console.log(JSON.stringify(await service.transfer("bob", "alice", "1.5")));
console.log(store.saves);
=== tests
output | Transfers and reports expected failures | {"ok":true,"balances":{"alice":250,"bob":350}}\n{"ok":false,"error":"Insufficient funds"}\n{"ok":false,"error":"Invalid amount"}\n1
expr | Saves a new record without mutating the loaded one | await (async()=>{const loaded={a:10,b:0};let saved;const s=createTransferService({load:async()=>loaded,save:async b=>{saved=b;}});const r=await s.transfer("a","b","10");return r.ok===true&&saved.a===0&&saved.b===10&&loaded.a===10&&saved!==loaded&&r.balances.b===10;})()
expr | Validates amounts before loading | await (async()=>{let loads=0;const s=createTransferService({load:async()=>{loads++;return {a:5,b:5};},save:async()=>{}});const bad=["0","-1"," 1","1e2","2.5",3];for(const v of bad){const r=await s.transfer("a","b",v);if(r.ok!==false||r.error!=="Invalid amount")return false;}return loads===0;})()
expr | Checks rules in order and only saves on success | await (async()=>{let saves=0;const s=createTransferService({load:async()=>({a:5,b:5}),save:async()=>{saves++;}});const same=await s.transfer("a","a","1"),unknown=await s.transfer("a","toString","1"),poor=await s.transfer("a","b","6"),exact=await s.transfer("a","b","5");return same.error==="Same account"&&unknown.error==="Unknown account"&&poor.error==="Insufficient funds"&&exact.ok&&exact.balances.a===0&&saves===1;})()
expr | Lets store failures reject | await (async()=>{const e=new Error("db down");const s=createTransferService({load:async()=>({a:5,b:0}),save:async()=>{throw e;}});try{await s.transfer("a","b","1");return false;}catch(err){return err===e;}})()
expr | Conserves the total across many transfers | await (async()=>{let data={a:300,b:200,c:100};const s=createTransferService({load:async()=>({...data}),save:async b=>{data=b;}});const names=["a","b","c"];for(let i=0;i<60;i++){const r=await s.transfer(names[i%3],names[(i*7+1)%3],String(i*13%170));if(r.ok===false&&!["Insufficient funds","Invalid amount","Same account"].includes(r.error))return false;}return Object.values(data).reduce((x,y)=>x+y,0)===600&&Object.values(data).every(v=>v>=0);})()

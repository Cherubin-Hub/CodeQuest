---
title: Commit State Only after Success
kind: mastery
---
=== theory
A transaction can apply work to a private draft and publish it only if validation succeeds. This prevents a later failure from leaving earlier partial changes visible. For flat numeric records, a shallow copy is enough; nested structures require a deeper ownership strategy. This exercise is synchronous and does not provide database isolation or concurrent transaction semantics.
=== task
Write `transfer(balances,from,to,amount)` returning a new object after moving funds. Both accounts must be own properties with finite nonnegative balances; amount must be positive and finite, funds sufficient, and from/to different. Throw Error on failure. Never mutate the input, including after failure. Preserve unrelated accounts.
=== hint
Validate account ownership, finite balances and the full transfer before constructing the new balance object.
=== starter
function transfer(balances,from,to,amount) {
  // Validate the full operation, then return the committed copy.
}
=== solution
function transfer(balances, from, to, amount) {
    if (from === to || !Object.hasOwn(balances, from) || !Object.hasOwn(balances, to) || !Number.isFinite(balances[from]) || balances[from] < 0 || !Number.isFinite(balances[to]) || balances[to] < 0 || !Number.isFinite(amount) || amount <= 0 || balances[from] < amount || !Number.isFinite(balances[to] + amount))
        throw new Error("Invalid transfer");
    return { ...balances, [from]: balances[from] - amount, [to]: balances[to] + amount };
}
=== tests
expr | Conserves money and preserves input | (()=>{const a={x:10,y:2,z:4},b=transfer(a,"x","y",3);return b!==a&&b.x===7&&b.y===5&&b.z===4&&a.x===10&&a.y===2;})()
expr | Invalid operations leave all balances unchanged | (()=>{const a={x:5,y:1},before=JSON.stringify(a);let n=0;for(const [from,to,amount] of [["x","y",6],["x","x",1],["x","missing",1],["x","y",0],["x","y",NaN]])try{transfer(a,from,to,amount);}catch{n++;}return n===5&&JSON.stringify(a)===before;})()
expr | Does not treat inherited properties as accounts | (()=>{try{transfer({x:4},"x","constructor",1);return false;}catch{return true;}})()

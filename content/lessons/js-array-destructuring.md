---
title: Destructure Arrays and Rest Items
kind: theory_practice
---
=== theory
Array destructuring extracts values by position: `const [first,second] = pair`. A rest element gathers the remaining items: `const [head,...tail] = values`. Defaults apply when a position is undefined. Unlike a reference assignment, the rest array is a new array, although object elements inside it are still shared.
=== task
Write splitHead(values) returning {head,tail}. head is the first value or null when undefined; tail is a new array of remaining values. Preserve a first value of zero.
=== hint
Use [head = null, ...tail] in a destructuring declaration.
=== starter
function splitHead(values){}
=== solution
function splitHead(values) {
    const [head = null, ...tail] = values;
    return { head, tail };
}
=== tests
expr | Splits and handles empty data | splitHead([0,2,3]).head===0&&splitHead([0,2,3]).tail.join()==="2,3"&&splitHead([]).head===null
expr | Does not alias the source array | (()=>{const a=[1,2],r=splitHead(a);r.tail.push(3);return a.length===2;})()

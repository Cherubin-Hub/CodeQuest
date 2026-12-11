---
title: Recognize a Shallow Copy
kind: theory_practice
---
=== theory
Spreading an array copies the array container, not its object elements. Spreading a record copies that record, not every nested branch. If a function promises independent editable records, copy the records too. Deep copying is a separate decision: copying functions, Dates, Maps and cycles requires understanding the data contract.
=== task
Write copyScores(scores) returning a new array containing new copies of flat {name,score} records. Changing a copied score must not change the original.
=== hint
Map each element to an object spread copy.
=== starter
function copyScores(scores){}
=== solution
function copyScores(scores) {
    return scores.map(score => ({ ...score }));
}
=== tests
expr | Copies the array and records | (()=>{const a=[{name:"A",score:3}],b=copyScores(a);b[0].score=9;return a!==b&&a[0]!==b[0]&&a[0].score===3;})()
expr | Handles empty arrays | copyScores([]).length===0

=== quiz
? What does this print?
```js
const scores = [{ s: 1 }];
const copy = [...scores];
copy[0].s = 9;
console.log(scores[0].s);
```
- `1`
+ `9`
- `undefined`
> Spreading copies the array container, but both arrays hold the same record object.

? With the same `scores` and `copy`, what is `scores === copy`?
+ `false`
- `true`
> The arrays are different, even though their elements are shared.

? Which makes a new array of new, independent flat records?
- `[...scores]`
- `scores.slice()`
+ `scores.map(r => ({ ...r }))`
> Each record must be copied too; `map` with an object spread does that for flat records.

? Why is a general "deep copy" a separate decision?
- Deep copies are always faster
+ Functions, Dates, Maps and cycles need choices about how to copy them
- JavaScript can't copy nested objects at all
> Copying arbitrary nested data depends on the data contract; for flat records one level is enough.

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

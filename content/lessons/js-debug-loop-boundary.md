---
title: Repair an Off-by-One Error
kind: theory_practice
---
=== theory
An array of length n has valid indices 0 through n-1. Using <= length reads one extra undefined item. A loop can look correct on a quick glance while producing NaN or an extra line. Reproduce the bug with a singleton array, trace its indices, and check the condition before changing the loop body.
=== task
Repair sumValues so it sums every value and returns 0 for an empty array. Keep an indexed for loop.
=== hint
The next index must be strictly less than the array length.
=== starter
function sumValues(values){let total=0;for(let i=0;i<=values.length;i++){total+=values[i];}return total;}
=== solution
function sumValues(values) {
    let total = 0;
    for (let i = 0; i < values.length; i++) {
        total += values[i];
    }
    return total;
}
=== tests
expr | Checks empty and singleton arrays | sumValues([])===0&&sumValues([5])===5
expr | Checks every element exactly once | sumValues([2,4,6])===12&&sumValues([-3,3])===0

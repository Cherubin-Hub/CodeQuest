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

=== quiz
? An array has `length` 3. What are its valid indexes?
- `1` to `3`
+ `0` to `2`
- `0` to `3`
> Indexes start at `0` and end at `length - 1`.

? What does `[5][1]` give?
- `5`
- An error is thrown
+ `undefined`
> Reading past the end of an array gives `undefined`, not an error.

? What does `5 + undefined` evaluate to?
+ `NaN`
- `5`
- `"5undefined"`
> Adding `undefined` to a number gives `NaN`, which is how an extra loop pass spoils a sum.

? How many times does this loop body run for `values = [5]`?
```js
for (let i = 0; i <= values.length; i++) { /* ... */ }
```
- `1`
+ `2`
- `0`
> `i` takes the values `0` and `1`, because `1 <= 1` is still true. That's one pass too many.

? Which loop condition visits every index exactly once?
- `i <= values.length`
- `i < values.length - 1`
+ `i < values.length`
> Stop strictly before `length`. `length - 1` with `<` would skip the last item.

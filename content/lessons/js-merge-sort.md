---
title: Implement a Stable Merge Sort
kind: theory_practice
---
=== theory
Merge sort divides an array until each piece has at most one item, then merges sorted pieces. Taking the left item when comparator results tie preserves stability. The divide-and-merge structure gives O(n log n) comparisons. Return a new array; changing the caller’s input is a separate API decision.
=== task
Write `mergeSort(items,compare)` returning a stable sorted copy without using built-in sort/toSorted. compare follows the usual negative/zero/positive contract. Handle empty and singleton arrays.
=== hint
Stop at arrays shorter than two. Merge two sorted halves with separate indices, taking the left item on a tie.
=== starter
function mergeSort(items,compare) {
  // Recursively sort halves, then merge them.
}
=== solution
function mergeSort(items, compare) {
    if (items.length < 2)
        return items.slice();
    const mid = Math.floor(items.length / 2), a = mergeSort(items.slice(0, mid), compare), b = mergeSort(items.slice(mid), compare), out = [];
    let i = 0, j = 0;
    while (i < a.length && j < b.length)
        out.push(compare(a[i], b[j]) <= 0 ? a[i++] : b[j++]);
    return out.concat(a.slice(i), b.slice(j));
}
=== tests
nocode | Implements merging without built-in sorting | /[.](sort|toSorted)[(]/
expr | Sorts numbers without changing input | (()=>{const a=[4,-1,2,2,0];const b=mergeSort(a,(x,y)=>x-y);return b.join()==="-1,0,2,2,4"&&a.join()==="4,-1,2,2,0"&&b!==a;})()
expr | Preserves tie order | mergeSort([{k:2,id:"a"},{k:1,id:"b"},{k:2,id:"c"}],(a,b)=>a.k-b.k).map(x=>x.id).join()==="b,a,c"
expr | Handles base cases | mergeSort([],()=>0).length===0&&mergeSort([7],()=>0)[0]===7
=== quiz
? When does merge sort stop dividing?
- When the piece is already sorted
+ When a piece has at most one item
- After `log n` levels, whatever the size
> A piece of zero or one item is sorted by definition, so it is the base case.

? What does this print?
```js
const items = [5, 1, 4, 2, 3];
const mid = Math.floor(items.length / 2);
console.log(items.slice(0, mid), items.slice(mid));
```
+ `[ 5, 1 ] [ 4, 2, 3 ]`
- `[ 5, 1, 4 ] [ 2, 3 ]`
- `[ 5, 1 ] [ 2, 3 ]`
> `slice(0, mid)` stops before `mid`, and `slice(mid)` takes the rest, so no item is lost or repeated.

? What does a stable sort guarantee?
- It never throws on bad input
- It runs in the same time for every input
+ Items that compare equal keep their original relative order
> Stability matters when sorting records by one field that several records share.

? While merging, the left and right heads compare equal. Which one should be taken first?
- The right one
+ The left one
- Either; it makes no difference
> The left half holds items that came earlier in the input, so taking it first keeps the sort stable.

? What does this print?
```js
const a = [3, 1, 2];
a.slice(0, 1);
console.log(a.length);
a.splice(0, 1);
console.log(a.length);
```
+ `3`, then `2`
- `3`, then `3`
- `2`, then `1`
> `slice` returns a copy and leaves the array alone; `splice` removes items from it. Use non-mutating tools to return a new array.

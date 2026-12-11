---
title: Binary Search with a Precise Invariant
kind: theory_practice
---
=== theory
Binary search works on sorted input by maintaining the interval that may contain the target. Each comparison removes roughly half of that interval. To find the first duplicate, remember a match and keep searching left. This gives O(log n) comparisons and O(1) auxiliary space. Unsorted input violates the precondition.
=== task
Write `firstIndex(sorted,target)` using binary search on an ascending numeric array. Return the first matching index or -1. Do not use indexOf, findIndex, or a linear scan.
=== hint
When sorted[mid] is at least the target, move high left; remember equality and continue left to find the first duplicate.
=== starter
function firstIndex(sorted,target) {
  // Shrink the interval; keep looking left after a match.
}
=== solution
function firstIndex(sorted, target) {
    let low = 0, high = sorted.length - 1, result = -1;
    while (low <= high) {
        const mid = low + Math.floor((high - low) / 2);
        if (sorted[mid] >= target) {
            if (sorted[mid] === target)
                result = mid;
            high = mid - 1;
        }
        else
            low = mid + 1;
    }
    return result;
}
=== tests
nocode | Does not delegate to a linear search | /[.](indexOf|findIndex)[(]/
expr | Finds the first duplicate and boundaries | firstIndex([1,2,2,2,8],2)===1&&firstIndex([1,2,8],1)===0&&firstIndex([1,2,8],8)===2
expr | Handles absent and empty inputs | firstIndex([],4)===-1&&firstIndex([2],1)===-1
expr | Counts actual numeric property reads | (() => { let reads = 0; const data = new Proxy(Array.from({length:4096}, (_,i)=>i), {get(target,key) { if (typeof key === "string" && key !== "" && Number.isInteger(Number(key))) reads++; return target[key]; }}); return firstIndex(data,4000) === 4000 && reads > 0 && reads < 80; })()
expr | Uses logarithmic reads on a large input | (()=>{let reads=0;const a=new Proxy(Array.from({length:4096},(_,i)=>i),{get(t,k){if(/^\d+$/.test(String(k)))reads++;return t[k];}});return firstIndex(a,3000)===3000&&reads<80;})()
=== quiz
? What must be true of the input for binary search to work?
+ It must be sorted
- It must have no duplicates
- Its length must be a power of two
> Discarding half the interval is only valid when order tells you which half can hold the target.

? About how many comparisons does binary search need for 1,000,000 sorted items?
- About 1,000
+ About 20
- About 500,000
> Each comparison halves the interval, and 2^20 is just over a million, so it is O(log n).

? What does this print?
```js
const lo = 3;
const hi = 8;
console.log(Math.floor((lo + hi) / 2));
```
- `5.5`
- `6`
+ `5`
> `Math.floor` rounds the midpoint down to a whole index.

? What does this print?
```js
function anyIndex(a, t) {
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === t) return mid;
    if (a[mid] < t) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
console.log(anyIndex([1, 2, 2, 2, 8], 2));
```
- `1`
- `3`
+ `2`
> Returning on the first match gives *a* matching index, not necessarily the first one.

? Searching for the first `2` in `[1, 2, 2, 2, 8]`, the midpoint matches. What should happen next?
+ Remember the match and keep searching the left half
- Return the midpoint
- Continue searching the right half
> An earlier duplicate can only be to the left, so record the match and shrink the interval leftward.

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

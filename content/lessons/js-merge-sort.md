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

---
title: Solve a Sorted Pair Search
kind: theory_practice
---
=== theory
For an ascending numeric array, start one pointer at each end. If their sum is too small, moving the left pointer right is the only useful direction; if too large, move the right pointer left. The pointers move at most n times, yielding O(n) time and O(1) extra space. A pair must use two distinct positions.
=== task
Write `hasPairSum(sorted,target)` using two pointers, returning whether two distinct elements sum to target. Do not sort or mutate input. Empty and singleton arrays return false.
=== hint
If the current sum is too small, increment left; if too large, decrement right. Stop when the indices meet.
=== starter
function hasPairSum(sorted,target) {
  // Move the pointer justified by the current sum.
}
=== solution
function hasPairSum(sorted, target) {
    let left = 0, right = sorted.length - 1;
    while (left < right) {
        const sum = sorted[left] + sorted[right];
        if (sum === target)
            return true;
        if (sum < target)
            left++;
        else
            right--;
    }
    return false;
}
=== tests
expr | Finds pairs including negatives and duplicates | hasPairSum([-4,-1,2,5],1)&&hasPairSum([3,3],6)
expr | Requires distinct positions | !hasPairSum([3],6)&&!hasPairSum([],0)&&!hasPairSum([1,2,4],8)
=== quiz
? The two ends of a sorted array sum to less than the target. Which move makes sense?
- Move the right pointer left
+ Move the left pointer right
- Move both pointers inward
> Moving left gives a larger value. Moving right inward could only make the sum smaller.

? Why must the input be sorted for this technique?
- So duplicates are removed
+ So moving a pointer predictably increases or decreases the sum
- So the array can be searched with `indexOf`
> The pointer decisions depend on order. Without it, skipping a value could skip the answer.

? What does this print?
```js
const a = [1, 2, 4, 7];
let l = 0;
let r = a.length - 1;
let steps = 0;
while (l < r) {
  const s = a[l] + a[r];
  steps++;
  if (s === 6) break;
  if (s < 6) l++;
  else r--;
}
console.log(a[l], a[r], steps);
```
+ `2 4 3`
- `1 4 2`
- `2 4 2`
> 1+7 is too big (move right), 1+4 is too small (move left), then 2+4 = 6 after 3 checks.

? Why loop while `left < right` instead of `left <= right`?
- `<=` would skip the last pair
- `<` is faster
+ With `<=`, both pointers could use the same element twice
> A pair needs two distinct positions, so the pointers must not meet on one item.

? How does two pointers compare with checking every pair?
- Both are O(n²)
+ Two pointers is O(n) time and O(1) extra space
- Two pointers is O(n log n) because of sorting inside
> Each step moves one pointer, so there are at most n steps. Nested loops check about n²/2 pairs.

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

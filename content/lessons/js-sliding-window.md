---
title: Maintain a Sliding Window
kind: theory_practice
---
=== theory
Recomputing every fixed-size window from scratch costs O(n*k). A sliding sum adds the entering value and subtracts the leaving value, so the total work is O(n). Establish the first complete window before comparing maxima. Starting the maximum at zero gives a wrong answer when all windows sum to negative numbers.
=== task
Write `maxWindowSum(numbers,k)` returning the largest sum of exactly k consecutive values. Require integer k from 1 through numbers.length; otherwise throw RangeError. Use a sliding sum with O(n) work.
=== hint
Initialize the sum and best from the first k values. Each move subtracts the old left value and adds the new right one.
=== starter
function maxWindowSum(numbers,k) {
  // Build the first window, then slide it.
}
=== solution
function maxWindowSum(numbers, k) {
    if (!Number.isInteger(k) || k < 1 || k > numbers.length)
        throw new RangeError("Invalid window");
    let sum = 0;
    for (let i = 0; i < k; i++)
        sum += numbers[i];
    let best = sum;
    for (let i = k; i < numbers.length; i++) {
        sum += numbers[i] - numbers[i - k];
        best = Math.max(best, sum);
    }
    return best;
}
=== tests
expr | Finds a fixed-width maximum | maxWindowSum([2,1,5,1,3,2],3)===9&&maxWindowSum([1,2],2)===3
expr | Handles all-negative data | maxWindowSum([-5,-2,-7],2)===-7
expr | Rejects invalid windows | (()=>{let n=0;for(const k of [0,4,1.5])try{maxWindowSum([1,2,3],k);}catch(e){if(e instanceof RangeError)n++;}return n===3;})()

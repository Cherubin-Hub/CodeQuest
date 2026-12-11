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
=== quiz
? In `[2, 1, 5, 1, 3, 2]` with `k = 3`, the first window sums to 8. What is the next window's sum, computed by sliding?
+ `7`
- `9`
- `6`
> Subtract the value leaving (2) and add the value entering (1): 8 - 2 + 1 = 7.

? What does this print?
```js
const sums = [-7, -9];
let best = 0;
for (const s of sums) if (s > best) best = s;
console.log(best);
```
- `-7`
+ `0`
- `-9`
> No sum beats 0, so the wrong start value is returned. Start from the first complete window instead.

? How much work does recomputing every window from scratch take?
+ O(n * k)
- O(n)
- O(log n)
> Each of about n windows re-adds k values. Sliding updates each window in constant time, for O(n) total.

? How many windows of size 3 are there in 6 numbers?
- `6`
- `3`
+ `4`
> There are `n - k + 1` complete windows: 6 - 3 + 1 = 4.

? For `[1, 2, 3]`, which `k` should throw a `RangeError`?
- `1`
- `3`
+ `4`
> `k` must be a whole number from 1 to the array length. A window of 4 cannot fit in 3 values.

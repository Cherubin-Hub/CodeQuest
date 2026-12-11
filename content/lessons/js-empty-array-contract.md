---
title: Define Empty-Input Behavior
kind: theory_practice
---
=== theory
A function’s contract should say what happens for empty input. An average is not defined when there are no values, so blindly dividing a zero sum by zero produces NaN. Choose a deliberate result and test it. Returning null is a useful way to signal that no average exists while keeping zero as a valid average.
=== task
Write average(numbers) using a loop. Return null for [], otherwise return the numeric average. Do not format it as text.
=== hint
Return early for an empty array, then sum and divide by length.
=== starter
function average(numbers){
 // Handle empty input before division.
}
=== solution
function average(numbers) {
    if (numbers.length === 0)
        return null;
    let total = 0;
    for (const n of numbers)
        total += n;
    return total / numbers.length;
}
=== tests
expr | Defines empty and singleton results | average([])===null&&average([7])===7
expr | Handles zero and negative averages | average([-2,2])===0&&average([2,4,9])===5

=== quiz
? What does `0 / 0` give in JavaScript?
- `0`
- An error is thrown
+ `NaN`
> Dividing zero by zero is not a number, so JavaScript returns `NaN` instead of throwing.

? Why return `null` (not `0`) for an empty array?
+ `0` is a real average, e.g. for `[-2, 2]`, so it can't also mean "no values"
- `null` is a number
- Returning `0` throws an error
> `null` clearly signals "no average exists" and keeps `0` meaning a real average.

? Where should the empty-array check go?
- After dividing by `numbers.length`
+ At the start, before any division
- Inside the loop
> Return early before the division so the `0 / 0` case never happens.

? What is the average of `[1, 2, 6]`?
- `9`
+ `3`
- `2`
> The sum is `9`, and `9 / 3` is `3`.

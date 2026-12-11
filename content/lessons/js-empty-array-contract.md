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

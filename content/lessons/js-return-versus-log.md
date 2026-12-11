---
title: Separate a Return Value from Console Output
kind: theory_practice
---
=== theory
console.log is an observation tool; return sends a result back to the caller. A function that only logs its answer returns undefined. Keep calculations reusable by returning values, then print them at the call site. This makes the same calculation usable in a browser interface, another function, or an automated test.
=== task
Repair double(number) so it returns twice the number. Print double(6) once from outside the function.
=== hint
Replace the internal console.log with return, then call console.log outside.
=== starter
function double(number){console.log(number*2);}
// Print the returned result here.
=== solution
function double(number) {
    return number * 2;
}
console.log(double(6));
=== tests
expr | Returns reusable values | double(4)===8&&double(0)===0&&double(-2)===-4
output | Prints only the requested result | 12

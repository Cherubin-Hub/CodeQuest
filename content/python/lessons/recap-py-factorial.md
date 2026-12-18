---
title: Recap: Factorial
kind: mastery
---
=== theory
Quick recap: `for` with `range()` repeats a block for each number, and an accumulator collects a result across rounds. For a running **product**, start the accumulator at `1` (starting at 0 would make everything 0) and use `*=`. Printing inside the loop lets you watch the value grow step by step.
=== task
The factorial of `n` (written `n!`) is `1 × 2 × 3 × ... × n`. Given `n = 6`, compute the factorial in a variable `result` using a loop, printing each step as `i! = value`, then print the final line.

Expected output:

```
1! = 1
2! = 2
3! = 6
4! = 24
5! = 120
6! = 720
Factorial of 6 is 720
```
=== hint
Loop `i` from 1 up to and including `n` (remember, the stop value isn't included: `range(1, ___)`). Each round, multiply `result` by `i` with `*=`, then print the step.
=== starter
n = 6
result = 1
# Your code here

=== solution
n = 6
result = 1
for i in range(1, n + 1):
    result *= i
    print(f"{i}! = {result}")
print(f"Factorial of {n} is {result}")
=== tests
code | Uses a loop | /\b(for|while)\b/
code | Multiplies into the accumulator | /\*=|\bresult\s*=[^\n]*\*/
expr | result is 720 | result == 720
output | Prints every step | 1! = 1\n2! = 2\n3! = 6\n4! = 24\n5! = 120\n6! = 720\nFactorial of 6 is 720

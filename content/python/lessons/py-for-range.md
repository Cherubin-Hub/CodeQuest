---
title: Counting with for and range()
kind: theory_practice
---
=== theory
A `for` loop repeats an indented block once for every value it is given. `range()` hands out whole numbers. The values inside its parentheses are called **arguments**, and `range()` takes one, two or three of them:

| Call | Numbers produced |
|---|---|
| `range(4)` | 0, 1, 2, 3 |
| `range(2, 6)` | 2, 3, 4, 5 |
| `range(10, 0, -3)` | 10, 7, 4, 1 |

With one argument it starts at 0. With two, the first one is the start. The third one is the step: how much to add each time. A negative step counts down. The stop value itself is **never** included, so `range(1, 4)` stops at 3.

```python
for lap in range(1, 4):
    print(f"Lap {lap} complete!")
```

The variable (`lap`) takes each value in turn, and everything indented under the `for` line runs once per value.
=== task
A rocket is getting ready for launch.

1. Use a `for` loop with `range(1, 6)` to print `Check 1 OK` up to `Check 5 OK`.
2. Below it, use a second `for` loop with `range()` and **three arguments** to count down the even numbers from `10` to `2`, one per line.
3. After the countdown loop (not indented), print `Liftoff!`.

Expected output:

```
Check 1 OK
Check 2 OK
Check 3 OK
Check 4 OK
Check 5 OK
10
8
6
4
2
Liftoff!
```
=== hint
Loop 1 prints an f-string with the loop variable in it. For loop 2, start at `10` and use a step of `-2`. The stop value is never included, so it must be just past `2`: `range(10, ___, -2)`.
=== starter
# 1. Print Check 1 OK to Check 5 OK with range(1, 6)

# 2. Count down 10, 8, 6, 4, 2 with a three-argument range()

# 3. Print Liftoff!

=== solution
# 1. Print Check 1 OK to Check 5 OK with range(1, 6)
for n in range(1, 6):
    print(f"Check {n} OK")

# 2. Count down 10, 8, 6, 4, 2 with a three-argument range()
for n in range(10, 0, -2):
    print(n)

# 3. Print Liftoff!
print("Liftoff!")
=== tests
code | Loops with range(1, 6) | /for\s+\w+\s+in\s+range\s*\(\s*1\s*,\s*6\s*\)/
code | Uses range() with three arguments | /range\s*\([^,)]+,[^,)]+,[^,)]+\)/
output | Prints the checks, the countdown and Liftoff! | Check 1 OK\nCheck 2 OK\nCheck 3 OK\nCheck 4 OK\nCheck 5 OK\n10\n8\n6\n4\n2\nLiftoff!
=== quiz
? What does this print?
```python
for n in range(3):
    print(n)
```
- `1`, `2`, `3`, one per line
+ `0`, `1`, `2`, one per line
- `0`, `1`, `2`, `3`, one per line
> With one argument, `range()` starts at 0 and stops *before* the number you give it.

? How many numbers does `range(1, 5)` produce?
- 5
+ 4
- 6
> It gives 1, 2, 3 and 4. The stop value, 5, is never included.

? Which call produces 5, 4, 3, 2, 1?
- `range(5, 1, -1)`
+ `range(5, 0, -1)`
- `range(5, 0)`
- `range(1, 5, -1)`
> Counting down needs a negative step, and the stop must be one past the last number you want, so `0`. Without a step, `range(5, 0)` produces nothing at all.

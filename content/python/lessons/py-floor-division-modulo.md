---
title: Floor Division and Modulo
kind: theory_practice
---
=== theory
Sometimes you want whole groups and a leftover, not a decimal. Python has two operators for that:

- `//` **floor division**: how many *whole* times does it fit?
- `%` **modulo**: what's *left over*?

```python
cookies = 17
print(cookies // 5)   # 3  (three full boxes of 5)
print(cookies % 5)    # 2  (two cookies left over)
```

Compare with `/`, which gives `3.4`.

Modulo is surprisingly useful:

- `n % 2` is `0` for even numbers and `1` for odd ones.
- Converting units: `135 // 60` is `2` hours and `135 % 60` is `15` minutes.
=== task
A movie lasts `minutes = 135`.

1. Create `hours` using `//` and `leftover` using `%` (divide by 60).
2. Print exactly:

```
2 hours 15 minutes
```

Your code must work for other values of `minutes` too, so calculate with the variable.
=== hint
There are 60 minutes in an hour. `//` gives the whole hours and `%` gives the minutes left over, so divide `minutes` by `60` with each one.
=== starter
minutes = 135
# Your code here
=== solution
minutes = 135
hours = minutes // 60
leftover = minutes % 60
print(hours, "hours", leftover, "minutes")
=== tests
expr | hours is 2 | hours == 2
expr | leftover is 15 | leftover == 15
code | Uses // and % on minutes | /minutes\s*\/\/\s*60[\s\S]*minutes\s*%\s*60|minutes\s*%\s*60[\s\S]*minutes\s*\/\/\s*60/
output | Prints the duration | 2 hours 15 minutes
=== quiz
? What does this print?
```python
print(23 // 5)
```
- `4.6`
+ `4`
- `5`
> `//` counts how many *whole* times 5 fits into 23. That's 4, with no rounding up.

? What does this print?
```python
print(23 % 5)
```
+ `3`
- `4`
- `0.6`
> Four 5s make 20, and `%` gives what's left over: 23 - 20 = 3.

? How can you tell that a number `n` is even?
- `n // 2` is `0`
+ `n % 2` is `0`
- `n / 2` is `0`
> An even number divides by 2 with nothing left over, so the remainder `n % 2` is `0`.

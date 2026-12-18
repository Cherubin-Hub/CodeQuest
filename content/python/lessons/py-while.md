---
title: The while Loop
kind: theory_practice
---
=== theory
A `while` loop keeps running **as long as its condition is True**. It is perfect when you don't know in advance how many rounds you need.

```python
energy = 3
while energy > 0:
    print(f"Running... energy {energy}")
    energy -= 1
print("Time for a snack!")
```

Each round Python checks `energy > 0`. When it becomes `False`, the loop ends and the code after it runs.

Watch out: something inside the loop must change the condition. If `energy` never goes down, the loop runs forever (an *infinite loop*).

| Use `for` when... | Use `while` when... |
|---|---|
| you know the count | you wait for a condition |
=== task
A piggy bank starts with `savings = 0`. Each week you add `15` coins. Use a `while` loop that keeps adding while `savings` is less than `100`, printing `Week N: X coins` each week. Keep a `weeks` counter.

Expected output:

```
Week 1: 15 coins
Week 2: 30 coins
Week 3: 45 coins
Week 4: 60 coins
Week 5: 75 coins
Week 6: 90 coins
Week 7: 105 coins
```

After the loop, `savings` should be `105` and `weeks` should be `7`.
=== hint
The loop keeps going while `savings` is below `100`. Inside it, do three things in this order: add 1 to `weeks`, add 15 to `savings`, then print the week.
=== starter
savings = 0
weeks = 0
# Your code here

=== solution
savings = 0
weeks = 0
while savings < 100:
    weeks += 1
    savings += 15
    print(f"Week {weeks}: {savings} coins")
=== tests
code | Uses a while loop | /\bwhile\b/
nocode | No for loop needed | /\bfor\b/
expr | savings ends at 105 | savings == 105
expr | weeks ends at 7 | weeks == 7
output | Prints every week | Week 1: 15 coins\nWeek 2: 30 coins\nWeek 3: 45 coins\nWeek 4: 60 coins\nWeek 5: 75 coins\nWeek 6: 90 coins\nWeek 7: 105 coins
=== quiz
? How many times does this print `Tick`?
```python
t = 0
while t < 3:
    print("Tick")
    t += 1
```
- 2
+ 3
- 4
> The loop runs while `t` is 0, 1 and 2. When `t` reaches 3, `t < 3` is `False` and the loop stops.

? What does this print?
```python
lives = 3
while lives > 0:
    lives -= 1
print(lives)
```
+ `0`
- `1`
- `3`
- `-1`
> The loop stops as soon as `lives > 0` is `False`, which happens when `lives` is `0`.

? Why would a `while` loop run forever?
+ Nothing inside it ever makes the condition `False`
- It has too many lines inside it
- Its condition is `False` from the very start
> Something in the loop must change the condition. If the condition is `False` at the start, the loop doesn't run at all.

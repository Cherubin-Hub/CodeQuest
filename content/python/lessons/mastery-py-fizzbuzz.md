---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put loops, `%` and `if`/`elif` together! You are a dungeon guard counting monsters as they march past the gate — but some numbers are special. Order matters: always check the **most specific** rule first.
=== task
Loop through the numbers `1` to `20` and print one line per number:

- If the number is divisible by both `4` and `5`, print `Dragon`
- Otherwise, if it is divisible by `4`, print `Goblin`
- Otherwise, if it is divisible by `5`, print `Troll`
- Otherwise, print the number itself

Also count how many times `Goblin` is printed in a variable `goblins`.

Expected output:

```
1
2
3
Goblin
Troll
6
7
Goblin
9
Troll
11
Goblin
13
14
Troll
Goblin
17
18
19
Dragon
```
=== hint
Inside the loop, use `if`/`elif`/`elif`/`else`, checking the "both 4 and 5" rule first, then 4, then 5. Add 1 to `goblins` in the Goblin branch only.
=== starter
goblins = 0
# Your code here

=== solution
goblins = 0
for n in range(1, 21):
    if n % 4 == 0 and n % 5 == 0:
        print("Dragon")
    elif n % 4 == 0:
        print("Goblin")
        goblins += 1
    elif n % 5 == 0:
        print("Troll")
    else:
        print(n)
=== tests
code | Uses a loop | /\b(for|while)\b/
code | Uses the % operator | /%/
expr | Counts 4 goblins | goblins == 4
includes | 20 becomes Dragon | Dragon
output | Prints all 20 lines | 1\n2\n3\nGoblin\nTroll\n6\n7\nGoblin\n9\nTroll\n11\nGoblin\n13\n14\nTroll\nGoblin\n17\n18\n19\nDragon

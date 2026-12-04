---
title: Looping Over Text
kind: theory_practice
---
=== theory
A `for` loop can walk through a string **one character at a time**:

```python
for ch in "mew":
    print(ch)
```

This prints `m`, `e` and `w` on separate lines. Spaces and punctuation count as characters too.

Combine this with `in` and a counter to analyse text:

```python
spell = "abracadabra"
a_count = 0
for ch in spell:
    if ch == "a":
        a_count += 1
print(a_count)   # 5
```

To check for several letters at once, test whether the character is `in` a string of options, like `ch in "xyz"`. Use `.lower()` first if capitals should count too.
=== task
Count the vowels (`a`, `e`, `i`, `o`, `u`, upper or lower case) in `pet_name`. Store the result in `vowels`, then print:

```
Vowels in Captain Whiskers: 5
```
=== hint
Loop with `for ch in pet_name.lower():` and check `if ch in "aeiou":`.
=== starter
pet_name = "Captain Whiskers"
vowels = 0
# Your code here

=== solution
pet_name = "Captain Whiskers"
vowels = 0
for ch in pet_name.lower():
    if ch in "aeiou":
        vowels += 1
print(f"Vowels in {pet_name}: {vowels}")
=== tests
code | Loops over the string | /for\s+\w+\s+in\s+pet_name/
expr | vowels is 5 | vowels == 5
output | Prints the count | Vowels in Captain Whiskers: 5

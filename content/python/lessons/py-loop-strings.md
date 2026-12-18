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
Make the name lowercase with `.lower()` so capitals count too, loop over its characters, and add 1 to `vowels` when the character is `in` a string holding the five vowels.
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
code | Loops over the characters | /\bfor\s+\w+\s+in\b/
expr | vowels is 5 | vowels == 5
output | Prints the count | Vowels in Captain Whiskers: 5
=== quiz
? How many times does this loop run?
```python
for ch in "hi there":
    print(ch)
```
- 2
- 7
+ 8
> The loop runs once per character, and the space counts as a character too.

? What does this print?
```python
count = 0
for ch in "Anna":
    if ch == "a":
        count += 1
print(count)
```
+ `1`
- `2`
- `0`
> `"A"` and `"a"` are different characters, so only the last letter matches. Use `.lower()` first if capitals should count.

? What is the value of `"e" in "aeiou"`?
+ `True`
- `False`
- `"e"`
> `in` checks whether the text on the left appears inside the string on the right, and gives back a boolean.

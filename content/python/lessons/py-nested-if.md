---
title: Nested if
kind: theory_practice
---
=== theory
You can put an `if` **inside** another `if`. The inner check only happens when the outer one is `True`. Each level gets one more step of indentation:

```python
has_map = True
steps = 900

if has_map:
    if steps >= 1000:
        print("Treasure found!")
    else:
        print("Keep walking...")
else:
    print("You need a map first.")
```

Read it like a conversation: "Do you have a map? Yes. Then, have you walked far enough? Not yet." Here the output is `Keep walking...`.

Nesting is handy when the second question only makes sense after the first one is answered. Try not to go too deep though: two or three levels is usually plenty, otherwise the code gets hard to follow.
=== task
At the theme park, `has_ticket` is `True` and `age` is `11`. Use a **nested** `if`:

- If the visitor has a ticket:
  - if `age` is `12` or more, print `Enjoy the big coaster!`
  - otherwise, print `Try the junior coaster!`
- Without a ticket, print `Please buy a ticket first.`

Expected output:

```
Try the junior coaster!
```
=== hint
Inside the `if has_ticket:` block, add a second `if`/`else` that checks `age`, indented one more level. The no-ticket `else:` lines up with `if has_ticket:`.
=== starter
has_ticket = True
age = 11

# Your code here
=== solution
has_ticket = True
age = 11

if has_ticket:
    if age >= 12:
        print("Enjoy the big coaster!")
    else:
        print("Try the junior coaster!")
else:
    print("Please buy a ticket first.")
=== tests
code | Checks has_ticket | /if\s+has_ticket/
code | Has an indented (nested) if | /\n[ \t]+if\b/
code | Handles the no-ticket case | /Please buy a ticket first\./
output | Prints the junior coaster message | Try the junior coaster!
=== quiz
? What does this print?
```python
has_key = False
coins = 50
if has_key:
    if coins >= 10:
        print("Door opens")
else:
    print("Find the key")
```
- `Door opens`
+ `Find the key`
- Nothing at all
> `has_key` is `False`, so Python skips the whole outer block, inner check included, and runs the outer `else`.

? When does Python check the inner `if`?
+ Only when the outer `if` condition is `True`
- Always, before the outer `if`
- Only when the outer `if` condition is `False`
> The inner `if` lives inside the outer block, so it only runs when Python goes into that block.

? How does Python know which `if` an `else` belongs to?
+ By its indentation: it pairs with the `if` at the same level
- It always belongs to the first `if` in the program
- It always belongs to the `if` on the line just above it
> An `else` lines up with its own `if`. That's why careful indentation matters so much in nested code.

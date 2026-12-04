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
Put `if age >= 12:` (with its own `else:`) indented inside `if has_ticket:`.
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

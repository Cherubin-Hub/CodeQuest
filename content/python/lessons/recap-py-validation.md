---
title: Recap: Validation
kind: mastery
---
=== theory
Recap time! You can define functions with `def`, take parameters, `return` results and return early when a check fails. You can also search a loop: return `True` as soon as you find a match, and `return False` after the loop. Combine that with `len()` and `in`, and you can check whether a value follows a set of rules — exactly what sign-up forms do.
=== task
Write `valid_username(name)` that returns `True` only if **all** these rules hold, otherwise `False`:

1. It is between `4` and `12` characters long (inclusive).
2. It contains no spaces.
3. It contains at least one digit (`0`–`9`).

Use early returns for the failing rules and a `for` loop over the characters to look for a digit.

Then print the result for each of these names, one per line: `"pix3l"`, `"bob"`, `"night owl7"`, `"starlight"`.

Expected output:

```
True
False
False
False
```
=== hint
Handle the failing rules first, each with its own `return False`. A name is too short **or** too long when `len(name)` is below `4` or above `12`. Then search the characters for a digit, the same way `has_vowel` searched for vowels in Returning Early.
=== starter
def valid_username(name):
    pass  # placeholder: replace this with your code


# Your code here

=== solution
def valid_username(name):
    if len(name) < 4 or len(name) > 12:
        return False
    if " " in name:
        return False
    for ch in name:
        if ch in "0123456789":
            return True
    return False


print(valid_username("pix3l"))
print(valid_username("bob"))
print(valid_username("night owl7"))
print(valid_username("starlight"))
=== tests
code | Loops over the characters | /for\s+\w+\s+in\s+name/
expr | Accepts good names | valid_username("pix3l") is True and valid_username("ab12") is True and valid_username("player123456") is True
expr | Rejects bad lengths | valid_username("a1") is False and valid_username("abcdefghijk12") is False
expr | Rejects spaces | valid_username("ace 99") is False
expr | Requires a digit | valid_username("starlight") is False and valid_username("Robin") is False
output | Prints the four results | True\nFalse\nFalse\nFalse

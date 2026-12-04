---
title: Keyword Arguments
kind: theory_practice
---
=== theory
Normally arguments are matched by **position**: first to first, second to second. With **keyword arguments** you name the parameter when calling, so the order no longer matters:

```python
def make_pet(name, species, age):
    return f"{name} the {species}, age {age}"

print(make_pet("Biscuit", "hamster", 2))
print(make_pet(age=2, name="Biscuit", species="hamster"))
```

Both lines print the same thing. Keyword arguments make calls easier to read, especially with many parameters or when skipping defaults:

```python
def order(item, size="medium", sugar=1):
    print(item, size, sugar)

order("tea", sugar=0)   # keep the default size
```

You can mix both styles, but positional arguments must come **first**. You have already used one: `print(..., end=" ")`!
=== task
The function `greet_player(name, level=1, title="Rookie")` is given. Call it **using keyword arguments** to print exactly:

```
Rookie Mira reached level 1
Champion Leo reached level 1
Wizard Sam reached level 12
```

For the second line, set only `name` and `title` (keep the default level). For the third, pass all three as keywords in the order `title`, `level`, `name`.
=== hint
`greet_player(name="Leo", title="Champion")` keeps `level` at 1.
=== starter
def greet_player(name, level=1, title="Rookie"):
    print(f"{title} {name} reached level {level}")


greet_player("Mira")
# Your code here

=== solution
def greet_player(name, level=1, title="Rookie"):
    print(f"{title} {name} reached level {level}")


greet_player("Mira")
greet_player(name="Leo", title="Champion")
greet_player(title="Wizard", level=12, name="Sam")
=== tests
code | Passes title as a keyword | /title\s*=\s*["']Champion["']/
code | Uses keywords in the order title, level, name | /title\s*=\s*["']Wizard["']\s*,\s*level\s*=\s*12\s*,\s*name\s*=\s*["']Sam["']/
output | Prints all three lines | Rookie Mira reached level 1\nChampion Leo reached level 1\nWizard Sam reached level 12

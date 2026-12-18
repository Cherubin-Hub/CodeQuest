---
title: Instance Attributes
kind: theory_practice
---
=== theory
The values stored on an object, like `self.flavor`, are called **attributes**. You can read them, and you can change them later with a plain assignment.

Not every attribute has to come from a parameter. `__init__` can also give a starting value:

```python
class Aquarium:
    def __init__(self, name):
        self.name = name
        self.fish = 0

coral = Aquarium("Coral Cove")
kelp = Aquarium("Kelp Forest")

coral.fish += 12
kelp.name = "Kelp Garden"

print(coral.name, coral.fish)
print(kelp.name, kelp.fish)
```

```
Coral Cove 12
Kelp Garden 0
```

The key idea: **each object has its own attributes**. Adding fish to `coral` doesn't touch `kelp`, even though both came from the same class. The class is one blueprint; the objects are separate things built from it.

Attributes behave like normal variables: you can use `+=`, compare them, put them in f-strings or store lists in them.
=== task
Create a class `Machine` for an arcade. Its `__init__` takes `title` and `tokens` and stores them, and also sets `self.plays = 0`.

Then:

1. Create `racer = Machine("Turbo Racer", 2)` and `claw = Machine("Claw Grab", 1)`.
2. Add `5` to `racer.plays` and `2` to `claw.plays`.
3. Change `claw.tokens` to `3`.
4. Print one line per machine in the format `<title>: <plays> plays, <tokens> tokens`:

```
Turbo Racer: 5 plays, 2 tokens
Claw Grab: 2 plays, 3 tokens
```
=== hint
`self.plays = 0` goes inside `__init__`. Later, `racer.plays += 5` changes only that one machine.
=== starter
class Machine:
    def __init__(self, title, tokens):
        # Your code here
        pass


# Create the machines, update them and print them

=== solution
class Machine:
    def __init__(self, title, tokens):
        self.title = title
        self.tokens = tokens
        self.plays = 0


racer = Machine("Turbo Racer", 2)
claw = Machine("Claw Grab", 1)

racer.plays += 5
claw.plays += 2
claw.tokens = 3

for machine in [racer, claw]:
    print(f"{machine.title}: {machine.plays} plays, {machine.tokens} tokens")
=== tests
expr | A new machine starts with 0 plays | Machine("Pinball", 4).plays == 0 and Machine("Pinball", 4).tokens == 4 and Machine("Pinball", 4).title == "Pinball"
expr | Each machine keeps its own attributes | racer.plays == 5 and claw.plays == 2 and claw.tokens == 3 and racer.tokens == 2
code | Sets plays inside __init__ | /self\.plays\s*=\s*0/
output | Prints both machines | Turbo Racer: 5 plays, 2 tokens\nClaw Grab: 2 plays, 3 tokens
=== quiz
? What does this print?
```python
class Jar:
    def __init__(self):
        self.cookies = 10

a = Jar()
b = Jar()
a.cookies -= 4
print(b.cookies)
```
- `6`
+ `10`
- `4`
> `a` and `b` are separate objects. Taking cookies from `a` leaves `b` with its own `10`.

? Which line correctly changes an attribute of the object `shop`?
- `shop["open"] = True`
+ `shop.open = True`
- `self.open = True` (written outside the class)
> Attributes use dot syntax. `self` only exists inside the class's methods.

? An `__init__` sets `self.visits = 0` without a `visits` parameter. What does that mean?
+ Every new object starts with `visits` equal to `0`
- `visits` can never be changed later
- All objects share one single `visits` value
> It's a starting value. Each object gets its own `visits`, which you can change afterwards.

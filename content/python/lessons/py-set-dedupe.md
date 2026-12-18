---
title: Removing Duplicates
kind: theory_practice
---
=== theory
Duplicates sneak into data all the time: a form submitted twice, a name typed again. A set removes them in one step:

```python
signups = ["Ravi", "Elsa", "Ravi", "Moe", "Elsa"]
print(len(set(signups)))   # 3
```

But a set forgets the order. If the order matters (first come, first served!), keep a **seen** set next to a result list:

```python
seen = set()
queue = []
for name in signups:
    if name not in seen:
        seen.add(name)
        queue.append(name)
print(queue)   # ['Ravi', 'Elsa', 'Moe']
```

The list keeps the order, and the set answers "have I met this one before?" quickly.

There's also a one-line shortcut. A dict can't repeat keys and remembers insertion order, so `dict.fromkeys()` does the same job:

```python
print(list(dict.fromkeys(signups)))   # ['Ravi', 'Elsa', 'Moe']
```

The seen-set loop is worth knowing because you can bend it: for example, compare `name.lower()` so that `"ravi"` and `"Ravi"` count as the same person.
=== task
A sports club's sign-up sheet has repeats.

1. Write `count_unique(items)` that returns how many different items the list holds, using `set()`.
2. Write `unique_in_order(items)` that returns a new list without duplicates, keeping the **first** time each item appeared. Use a `seen` set and a result list.
3. Write `unique_names(names)` that works like `unique_in_order`, but treats names as the same when they match ignoring case. Keep the spelling of the first one seen.
4. The starter prints the results.

Expected output:

```
Different sign-ups: 5
Queue: ['Juno', 'Abe', 'juno', 'Pita', 'ABE']
Members: ['Juno', 'Abe', 'Pita']
```
=== hint
In `unique_names`, store `name.lower()` in `seen`, but append the original `name` to the result.
=== starter
sheet = ["Juno", "Abe", "Juno", "juno", "Pita", "Abe", "ABE"]


def count_unique(items):
    # Your code here
    pass


def unique_in_order(items):
    # Your code here
    pass


def unique_names(names):
    # Your code here
    pass


print(f"Different sign-ups: {count_unique(sheet)}")
print(f"Queue: {unique_in_order(sheet)}")
print(f"Members: {unique_names(sheet)}")
=== solution
sheet = ["Juno", "Abe", "Juno", "juno", "Pita", "Abe", "ABE"]


def count_unique(items):
    return len(set(items))


def unique_in_order(items):
    seen = set()
    result = []
    for item in items:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result


def unique_names(names):
    seen = set()
    result = []
    for name in names:
        key = name.lower()
        if key not in seen:
            seen.add(key)
            result.append(name)
    return result


print(f"Different sign-ups: {count_unique(sheet)}")
print(f"Queue: {unique_in_order(sheet)}")
print(f"Members: {unique_names(sheet)}")
=== tests
expr | count_unique() counts different items | count_unique([3, 1, 3, 3, 2]) == 3 and count_unique([]) == 0
expr | unique_in_order() keeps first-seen order | unique_in_order(["kiwi", "fig", "kiwi", "lime", "fig"]) == ["kiwi", "fig", "lime"]
expr | unique_names() ignores case | unique_names(["Lou", "LOU", "Ana", "lou", "ana"]) == ["Lou", "Ana"]
code | Uses a seen set | /seen\s*=\s*set\s*\(\s*\)/
output | Prints the cleaned lists | Different sign-ups: 5\nQueue: ['Juno', 'Abe', 'juno', 'Pita', 'ABE']\nMembers: ['Juno', 'Abe', 'Pita']
=== quiz
? What does this print?
```python
codes = ["B", "A", "B", "C", "A"]
print(len(set(codes)))
```
- `5`
+ `3`
- `2`
> The set keeps `A`, `B` and `C` once each.

? Why does the seen-set pattern use **both** a set and a list?
- Because sets can't hold strings
+ The list keeps the original order, and the set makes "seen before?" checks fast
- Because `add()` returns the list
> Sets have no order, so the list records the order while the set does the membership checks.

? What does this print?
```python
print(list(dict.fromkeys(["x", "y", "x", "z"])))
```
- `['x', 'y', 'x', 'z']`
+ `['x', 'y', 'z']`
- `{'x', 'y', 'z'}`
> Dict keys can't repeat and keep the order they were first added, so this removes duplicates in order.

---
title: Choosing the Right Structure
kind: theory_practice
---
=== theory
The same job can be fast or slow depending on where you keep the data.

| Operation | `list` | `set` / `dict` | `deque` |
|---|---|---|---|
| `x in items` | `O(n)`: checks one by one | `O(1)`: jumps straight to it | `O(n)` |
| add at the end | `O(1)` | `O(1)` | `O(1)` |
| remove from the front | `O(n)`: shifts everything | | `O(1)` |

A set or dict uses **hashing**: Python turns the value into a number that says where it lives, so a lookup doesn't scan anything. If you check membership many times, build a set once and reuse it.

```python
from collections import deque

season_pass = set(["mia", "theo", "ravi"])   # fast membership
line = deque(["theo", "ravi"])               # fast at both ends
line.append("mia")                           # join the back
first = line.popleft()                       # leave from the front
print(first, "rides first;", "mia" in season_pass)
```

```
theo rides first; True
```

`list.pop(0)` works too, but every remaining item has to slide one place left. With 100,000 riders that adds up. A `deque` ("deck", a double-ended queue) removes from the front in one step.
=== task
The bike rental shop only lets members join its waiting line.

1. Build `member_set`, a **set** made from the `members` list.
2. Write `build_line(arrivals: list[str], allowed: set[str]) -> deque[str]` that returns a `deque` of the arrivals who are in `allowed`, in arrival order.
3. Write `serve(line: deque[str], count: int) -> list[str]` that removes up to `count` people from the **front** of `line` with `popleft()` and returns their names in order. Stop early if the line runs out.
4. Run the program in the starter. Expected output:

```
Waiting: 4
Served: ['bo', 'ana']
Still waiting: ['cy', 'dee']
```
=== hint
`while line and len(served) < count:` keeps going until you've served enough people or the line is empty.
=== starter
from collections import deque

members = ["ana", "bo", "cy", "dee", "eli"]
arrivals = ["bo", "zed", "ana", "cy", "max", "dee"]

member_set = set()  # build it from members


def build_line(arrivals: list[str], allowed: set[str]) -> deque[str]:
    # Your code here
    return deque()


def serve(line: deque[str], count: int) -> list[str]:
    # Your code here
    return []


line = build_line(arrivals, member_set)
print(f"Waiting: {len(line)}")
print(f"Served: {serve(line, 2)}")
print(f"Still waiting: {list(line)}")
=== solution
from collections import deque

members = ["ana", "bo", "cy", "dee", "eli"]
arrivals = ["bo", "zed", "ana", "cy", "max", "dee"]

member_set = set(members)


def build_line(arrivals: list[str], allowed: set[str]) -> deque[str]:
    return deque(name for name in arrivals if name in allowed)


def serve(line: deque[str], count: int) -> list[str]:
    served = []
    while line and len(served) < count:
        served.append(line.popleft())
    return served


line = build_line(arrivals, member_set)
print(f"Waiting: {len(line)}")
print(f"Served: {serve(line, 2)}")
print(f"Still waiting: {list(line)}")
=== tests
expr | member_set is a set of every member | isinstance(member_set, set) and member_set == {"ana", "bo", "cy", "dee", "eli"}
expr | build_line() returns a deque of allowed arrivals in order | (lambda d: type(d).__name__ == "deque" and list(d) == ["kim", "lu", "kim"])(build_line(["kim", "pat", "lu", "kim"], {"kim", "lu"}))
expr | serve() takes people from the front and stops when the line is empty | (lambda d: serve(d, 1) == ["p"] and serve(d, 5) == ["q", "r"] and len(d) == 0)(__import__("collections").deque(["p", "q", "r"]))
code | Uses popleft() | /\.popleft\s*\(\s*\)/
output | Prints the waiting line report | Waiting: 4\nServed: ['bo', 'ana']\nStill waiting: ['cy', 'dee']
=== quiz
? You need to check 10,000 times whether a ticket code is valid. The 50,000 valid codes are in a list. What's the best fix?
- Sort the list first, then keep using `in` on the list
+ Turn the list into a set once, then use `in` on the set
- Turn the list into a deque
> A set lookup is `O(1)` on average, so building it once makes every later check fast. `in` on a sorted list still scans one by one.

? What does this print?
```python
from collections import deque
q = deque(["a", "b"])
q.append("c")
q.popleft()
print(list(q))
```
- `['a', 'b']`
+ `['b', 'c']`
- `['a', 'b', 'c']`
> `append` adds `"c"` at the back and `popleft` removes `"a"` from the front.

? Why is `my_list.pop(0)` slow on a very long list?
- It has to search for the item first
+ Every remaining item has to move one place to the left
- It copies the whole list into a new one and returns it
> Lists store items side by side, so removing the first one shifts all the others: `O(n)` work. A `deque` avoids that.

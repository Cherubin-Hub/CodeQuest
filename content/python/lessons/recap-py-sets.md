---
title: Recap: Sets
kind: mastery
---
=== theory
Quick recap of your set toolkit:

- `set()` makes an empty set; `set(a_list)` drops the duplicates.
- `add()`, `remove()` (must exist) and `discard()` (never fails).
- `|` union, `&` intersection, `-` difference, `^` symmetric difference.
- Sets have no order, so print `sorted(s)`.

Now combine them to check training attendance at a rowing club!
=== task
`members` is the set of everyone in the club, and `sessions` is a list of sets: who came to each training session.

1. `always_there(sessions)` returns a set of the people who came to **every** session. Start from a copy of the first session (`set(sessions[0])`) and keep intersecting with the others.
2. `came_once_or_more(sessions)` returns a set of everyone who came to **at least one** session.
3. `never_came(members, sessions)` returns a set of the members who came to no session at all. Reuse `came_once_or_more`.
4. Print the report below. Print the sets as sorted lists.

Expected output:

```
Every session: ['Ines', 'Tom']
Never came: ['Bo', 'Wen']
Came at least once: 5 of 7
```
=== hint
Loop with `result = result & s` for "every session" and `result = result | s` for "at least one". Then `never_came` is one difference.
=== starter
members = {"Ines", "Tom", "Bo", "Ula", "Wen", "Kofi", "Max"}
sessions = [
    {"Ines", "Tom", "Ula", "Kofi"},
    {"Tom", "Ines", "Max"},
    {"Ines", "Kofi", "Tom"},
]


def always_there(sessions):
    # Your code here
    pass


def came_once_or_more(sessions):
    # Your code here
    pass


def never_came(members, sessions):
    # Your code here
    pass


# Print the report here

=== solution
members = {"Ines", "Tom", "Bo", "Ula", "Wen", "Kofi", "Max"}
sessions = [
    {"Ines", "Tom", "Ula", "Kofi"},
    {"Tom", "Ines", "Max"},
    {"Ines", "Kofi", "Tom"},
]


def always_there(sessions):
    result = set(sessions[0])
    for session in sessions:
        result = result & session
    return result


def came_once_or_more(sessions):
    result = set()
    for session in sessions:
        result = result | session
    return result


def never_came(members, sessions):
    return members - came_once_or_more(sessions)


print(f"Every session: {sorted(always_there(sessions))}")
print(f"Never came: {sorted(never_came(members, sessions))}")
print(f"Came at least once: {len(came_once_or_more(sessions))} of {len(members)}")
=== tests
expr | always_there() finds the regulars | always_there([{1, 2, 3}, {2, 3, 4}, {3, 2}]) == {2, 3}
expr | came_once_or_more() combines every session | came_once_or_more([{"a"}, {"b", "a"}, {"c"}]) == {"a", "b", "c"}
expr | never_came() finds absent members | never_came({"p", "q", "r", "s"}, [{"p"}, {"r"}]) == {"q", "s"}
expr | always_there() doesn't change the first session | (lambda s: always_there(s) == {"x"} and s[0] == {"x", "y"})([{"x", "y"}, {"x"}])
code | Uses set operators | /&/
output | Prints the attendance report | Every session: ['Ines', 'Tom']\nNever came: ['Bo', 'Wen']\nCame at least once: 5 of 7

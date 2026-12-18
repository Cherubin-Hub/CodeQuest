---
title: Recap: Tuples & Unpacking
kind: mastery
---
=== theory
Quick recap of this chapter:

- A tuple `(a, b)` is a fixed record; `(x,)` is a one-item tuple.
- `name, size = pair` unpacks, `a, b = b, a` swaps, and `first, *rest` collects leftovers.
- `return x, y` sends back a tuple the caller can unpack.
- `zip()` walks parallel lists, one tuple per step.

Time to plan some hikes with all of them!
=== task
1. Write `trail_stats(distance, climb)` that returns two values, `(difficulty, minutes)`:
   - `difficulty` is `"hard"` when `climb` is 500 or more, otherwise `"easy"`.
   - `minutes` is `distance * 12 + climb / 10`, rounded to a whole number with `round()`.
2. Loop over `trails`, `distances` and `climbs` together with `zip()`. Unpack the result of `trail_stats(...)` into two variables and print `<trail>: <km> km, <difficulty>, about <minutes> min`.
3. Keep track of the longest hike in a tuple `longest = (trail, minutes)`. Start it as `("", 0)` and replace it whenever a trail takes more minutes.
4. After the loop, unpack `longest` and print `Longest: <trail> (<minutes> min)`.

Expected output:

```
Pine Loop: 5.2 km, easy, about 74 min
Eagle Ridge: 11.8 km, hard, about 228 min
Mossy Creek: 3.4 km, easy, about 45 min
Summit Dash: 8.0 km, hard, about 157 min
Longest: Eagle Ridge (228 min)
```
=== hint
Inside the loop: `difficulty, minutes = trail_stats(km, climb)`. Compare with `longest[1]` to see if a trail is longer.
=== starter
trails = ["Pine Loop", "Eagle Ridge", "Mossy Creek", "Summit Dash"]
distances = [5.2, 11.8, 3.4, 8.0]
climbs = [120, 860, 45, 610]


def trail_stats(distance, climb):
    # Your code here
    pass


longest = ("", 0)
# Your loop here

=== solution
trails = ["Pine Loop", "Eagle Ridge", "Mossy Creek", "Summit Dash"]
distances = [5.2, 11.8, 3.4, 8.0]
climbs = [120, 860, 45, 610]


def trail_stats(distance, climb):
    difficulty = "easy"
    if climb >= 500:
        difficulty = "hard"
    minutes = round(distance * 12 + climb / 10)
    return difficulty, minutes


longest = ("", 0)
for trail, km, climb in zip(trails, distances, climbs):
    difficulty, minutes = trail_stats(km, climb)
    print(f"{trail}: {km} km, {difficulty}, about {minutes} min")
    if minutes > longest[1]:
        longest = (trail, minutes)

top_trail, top_minutes = longest
print(f"Longest: {top_trail} ({top_minutes} min)")
=== tests
expr | trail_stats() returns difficulty and minutes | trail_stats(10.0, 500) == ("hard", 170) and trail_stats(2.5, 0) == ("easy", 30)
expr | longest holds the longest hike | longest == ("Eagle Ridge", 228)
code | Uses zip() | /\bzip\s*\(/
code | Unpacks the result of trail_stats() | /\w+\s*,\s*\w+\s*=\s*trail_stats\s*\(/
output | Prints the hike plan | Pine Loop: 5.2 km, easy, about 74 min\nEagle Ridge: 11.8 km, hard, about 228 min\nMossy Creek: 3.4 km, easy, about 45 min\nSummit Dash: 8.0 km, hard, about 157 min\nLongest: Eagle Ridge (228 min)

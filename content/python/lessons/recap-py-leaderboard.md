---
title: Recap: Leaderboard
kind: mastery
---
=== theory
Time to combine the chapter! `sorted(..., reverse=True)` gives a new list from highest to lowest without touching the original, and a slice like `[:3]` keeps just the first three items. Chain them and you have a podium:

```python
best = sorted([5, 9, 2, 7], reverse=True)[:2]  # [9, 7]
```

Then loop with `enumerate()` (or `range(len(...))`) to print a rank next to each value. Inside quotes, `#` is just a normal character, not a comment, so `"#1"` prints `#1`.
=== task
1. Write a function `top_scores(all_scores, n)` that returns a **new** list with the `n` highest scores, from highest to lowest. It must not change the list passed in.
2. Store `top_scores(scores, 3)` in `podium`.
3. Loop over `podium` and print each entry as `#rank: score`, starting at rank 1.

Expected output:

```
#1: 1500
#2: 1200
#3: 990
```
=== hint
Chain two tools in one `return` line: sort a new list from highest to lowest, then slice off the first `n` items. In the loop, remember that indexes start at 0, so the rank is one more than the index (or use `start=1`).
=== starter
scores = [340, 1200, 875, 990, 410, 1500]


def top_scores(all_scores, n):
    pass  # placeholder: replace this with your code


# Your code here
=== solution
scores = [340, 1200, 875, 990, 410, 1500]


def top_scores(all_scores, n):
    return sorted(all_scores, reverse=True)[:n]


podium = top_scores(scores, 3)
for index, score in enumerate(podium):
    print(f"#{index + 1}: {score}")
=== tests
output | Prints the ranked podium | #1: 1500\n#2: 1200\n#3: 990
expr | top_scores works for other lists | top_scores([3, 8, 1, 9], 2) == [9, 8] and top_scores([7], 3) == [7]
expr | The original list is not changed | scores == [340, 1200, 875, 990, 410, 1500]
code | Sorts the scores | /\bsorted\s*\(|\.sort\s*\(/
code | Uses a slice | /\[\s*\w*\s*:\s*\w+\s*\]/

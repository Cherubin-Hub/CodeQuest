---
title: Recap: Modules & the Standard Library
kind: mastery
---
=== theory
Your standard-library toolkit so far:

- `import module`, `from module import name` and `import module as nickname`.
- `random` for choices, dice and shuffles; `random.seed()` makes runs repeatable.
- `Counter` tallies items; `defaultdict` creates missing values.
- `date`, `timedelta`, `date.fromisoformat()` and `strftime()` handle the calendar.
- `json.loads()` reads JSON text and `json.dumps()` writes it.

Now combine `json`, `Counter` and `datetime` into one report for a coffee roaster.
=== task
`orders_json` holds a coffee roaster's orders as JSON text. Each order has a `"bean"`, a number of `"bags"` and a `"date"` like `"2026-06-01"`.

Write `build_report(text)` that loads the JSON and returns a dict with these four keys, **in this order**:

1. `"total_bags"`: the sum of all `"bags"`.
2. `"top_bean"`: the bean with the most bags in total. Count with a `Counter`, adding each order's bags to its bean.
3. `"first"`: the earliest order date, formatted with `strftime("%d %b %Y")`.
4. `"days"`: the number of days from the earliest to the latest order.

Then print `json.dumps(build_report(orders_json), indent=2)`. Expected output:

```
{
  "total_bags": 7,
  "top_bean": "Ethiopia",
  "first": "01 Jun 2026",
  "days": 7
}
```
=== hint
`bags[order["bean"]] += order["bags"]` works on a `Counter`. Turn the date strings into dates with `date.fromisoformat()`, then use `min()` and `max()`.
=== starter
orders_json = """[
  {"bean": "Ethiopia", "bags": 2, "date": "2026-06-01"},
  {"bean": "Colombia", "bags": 1, "date": "2026-06-03"},
  {"bean": "Ethiopia", "bags": 3, "date": "2026-06-08"},
  {"bean": "Kenya", "bags": 1, "date": "2026-06-08"}
]"""


def build_report(text):
    # Your code here
    pass


# Print the report as indented JSON
=== solution
import json
from collections import Counter
from datetime import date

orders_json = """[
  {"bean": "Ethiopia", "bags": 2, "date": "2026-06-01"},
  {"bean": "Colombia", "bags": 1, "date": "2026-06-03"},
  {"bean": "Ethiopia", "bags": 3, "date": "2026-06-08"},
  {"bean": "Kenya", "bags": 1, "date": "2026-06-08"}
]"""


def build_report(text):
    orders = json.loads(text)
    bags = Counter()
    for order in orders:
        bags[order["bean"]] += order["bags"]
    dates = [date.fromisoformat(order["date"]) for order in orders]
    first = min(dates)
    last = max(dates)
    return {
        "total_bags": sum(order["bags"] for order in orders),
        "top_bean": bags.most_common(1)[0][0],
        "first": first.strftime("%d %b %Y"),
        "days": (last - first).days,
    }


print(json.dumps(build_report(orders_json), indent=2))
=== tests
expr | build_report works on other orders | build_report('[{"bean": "Peru", "bags": 2, "date": "2026-01-30"}, {"bean": "Laos", "bags": 4, "date": "2026-01-02"}, {"bean": "Peru", "bags": 3, "date": "2026-01-10"}]') == {"total_bags": 9, "top_bean": "Peru", "first": "02 Jan 2026", "days": 28}
expr | Handles a single order | build_report('[{"bean": "Java", "bags": 6, "date": "2026-12-01"}]') == {"total_bags": 6, "top_bean": "Java", "first": "01 Dec 2026", "days": 0}
expr | Keys come in the required order | list(build_report(orders_json)) == ["total_bags", "top_bean", "first", "days"]
code | Counts with Counter | /Counter\s*\(/
output | Prints the report as indented JSON | {\n  "total_bags": 7,\n  "top_bean": "Ethiopia",\n  "first": "01 Jun 2026",\n  "days": 7\n}

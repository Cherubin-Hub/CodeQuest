---
title: Dates with datetime
kind: theory_practice
---
=== theory
The `datetime` module knows about calendars: month lengths, leap years, weekdays. A `date` holds a year, month and day, and a `timedelta` holds a span of time.

```python
from datetime import date, timedelta

opening = date(2026, 7, 28)
print(opening + timedelta(days=5))    # 2026-08-02, crosses the month for you
print(opening.year, opening.month)    # 2026 7
```

Subtracting two dates gives a `timedelta`, and its `.days` is the gap as a whole number:

```python
closing = date(2026, 8, 9)
print((closing - opening).days)       # 12
```

Dates compare with `<` and `>` too, so `min()` and `max()` find the earliest and latest.

To turn text like `"2026-07-28"` into a date, use `date.fromisoformat("2026-07-28")`. To turn a date into friendly text, use `strftime()` with format codes:

| Code | Means | Example |
|---|---|---|
| `%Y` | year | 2026 |
| `%m` / `%d` | month / day, 2 digits | 07 / 28 |
| `%B` / `%b` | month name / short | July / Jul |
| `%A` | weekday | Tuesday |

```python
print(opening.strftime("%A %d %b %Y"))   # Tuesday 28 Jul 2026
```
=== task
The library lends books for 21 days.

1. Set `due` to `borrowed` plus 21 days, using `timedelta`.
2. Set `days_late` to the number of days between `due` and `returned`.
3. Write `late_fee(due, returned)` that returns `0.5` for every day `returned` is after `due`, and `0` when the book came back on time or early.
4. Print the three lines below. Format the due date with `strftime("%A %d %B %Y")` and the fee with 2 decimals.

Expected output:

```
Due: Tuesday 31 March 2026
Days late: 4
Fee: $2.00
```
=== hint
`(returned - due).days` gives the gap. In `late_fee`, `max(0, ...)` stops early returns from becoming a negative fee.
=== starter
from datetime import date, timedelta

borrowed = date(2026, 3, 10)
returned = date(2026, 4, 4)

# Your code here
=== solution
from datetime import date, timedelta

borrowed = date(2026, 3, 10)
returned = date(2026, 4, 4)

due = borrowed + timedelta(days=21)
days_late = (returned - due).days


def late_fee(due, returned):
    return max(0, (returned - due).days) * 0.5


print(f"Due: {due.strftime('%A %d %B %Y')}")
print(f"Days late: {days_late}")
print(f"Fee: ${late_fee(due, returned):.2f}")
=== tests
expr | due is 21 days after borrowed | due == date(2026, 3, 31) and days_late == 4
expr | late_fee charges 0.5 per late day | late_fee(date(2026, 1, 28), date(2026, 2, 3)) == 3.0 and late_fee(date(2026, 1, 5), date(2026, 1, 1)) == 0 and late_fee(date(2026, 1, 5), date(2026, 1, 5)) == 0
code | Uses timedelta | /timedelta\s*\(\s*days\s*=\s*21\s*\)/
code | Formats with strftime | /\.strftime\s*\(/
output | Prints the loan summary | Due: Tuesday 31 March 2026\nDays late: 4\nFee: $2.00
=== quiz
? What does this print?
```python
from datetime import date, timedelta
print(date(2026, 1, 30) + timedelta(days=3))
```
- `2026-01-33`
+ `2026-02-02`
- `2026-02-03`
> `timedelta` knows January has 31 days, so three days after the 30th is 2 February.

? What is `(date(2026, 5, 1) - date(2026, 4, 1)).days`?
+ `30`
- `31`
- `1`
> Subtracting dates gives a `timedelta`. April has 30 days, so the gap is 30.

? What is `strftime()` for?
- Turning text like `"2026-05-01"` into a date
+ Turning a date into text, using codes like `%Y` and `%B`
- Adding days to a date
> `strftime` formats a date as a string. To go the other way, from text to a date, use `date.fromisoformat()`.

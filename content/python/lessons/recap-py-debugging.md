---
title: Recap: Debugging & Logging
kind: mastery
---
=== theory
Your debugging toolkit:

- Read tracebacks from the bottom up. The `traceback` module reads them in code.
- `logging` gives every message a level and a named logger, and `basicConfig()` decides what shows.
- Custom exceptions inherit from `Exception`, and `raise ... from err` keeps the original cause.

The sports club's billing code has a bug and no proper errors. Time to fix it up!
=== task
Club memberships cost a monthly fee per plan (see `fees`), with **15% off for 12 months or more**. The current `renewal_cost()` gives the wrong price for long renewals.

1. Define `MembershipError(Exception)`.
2. Fix `renewal_cost(plan: str, months: int) -> float`:
   - if `months` is below `1`, raise `MembershipError("Months must be at least 1")`
   - for an unknown plan, raise `MembershipError("Unknown plan: <plan>")` **from** the `KeyError`
   - fix the discount bug, and return the cost rounded to 2 decimals
3. Configure logging (`INFO`, format `"%(levelname)s %(name)s: %(message)s"`, `stream=sys.stdout`) and create the logger `"club.billing"`.
4. For each request, log `info` with `"<plan> x <months> months = <cost with 2 decimals>"`, or catch `MembershipError` and log `error` with `"Rejected: <message>"`. No `print()` needed.

Expected output:

```
INFO club.billing: adult x 3 months = 45.00
INFO club.billing: junior x 12 months = 81.60
ERROR club.billing: Rejected: Unknown plan: platinum
ERROR club.billing: Rejected: Months must be at least 1
```
=== hint
15% off means multiplying by `0.85`. For the log line, use `log.info("%s x %d months = %.2f", plan, months, cost)`.
=== starter
import logging
import sys

fees = {"junior": 8.0, "adult": 15.0, "senior": 10.0}


def renewal_cost(plan, months):
    monthly = fees[plan]
    total = monthly * months
    if months >= 12:
        total = total - 0.15
    return total


requests = [("adult", 3), ("junior", 12), ("platinum", 6), ("senior", 0)]

# Your code here: MembershipError, fix renewal_cost(), logging, then process all the requests

# For now, only the first two requests are tried (the others crash):
for plan, months in requests[:2]:
    print(plan, months, renewal_cost(plan, months))
=== solution
import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(name)s: %(message)s",
    stream=sys.stdout,
)
log = logging.getLogger("club.billing")

fees = {"junior": 8.0, "adult": 15.0, "senior": 10.0}


class MembershipError(Exception):
    """A renewal request that can't be priced."""


def renewal_cost(plan: str, months: int) -> float:
    if months < 1:
        raise MembershipError("Months must be at least 1")
    try:
        monthly = fees[plan]
    except KeyError as err:
        raise MembershipError(f"Unknown plan: {plan}") from err
    total = monthly * months
    if months >= 12:
        total *= 0.85
    return round(total, 2)


requests = [("adult", 3), ("junior", 12), ("platinum", 6), ("senior", 0)]

for plan, months in requests:
    try:
        cost = renewal_cost(plan, months)
    except MembershipError as err:
        log.error("Rejected: %s", err)
    else:
        log.info("%s x %d months = %.2f", plan, months, cost)
=== tests
expr | renewal_cost() gives 15% off for 12+ months | renewal_cost("adult", 12) == 153.0 and renewal_cost("senior", 2) == 20.0 and renewal_cost("junior", 24) == 163.2
expr | Bad requests raise MembershipError | issubclass(MembershipError, Exception) and __import__("unittest").TestCase().assertRaises(MembershipError, renewal_cost, "gold", 1) is None and __import__("unittest").TestCase().assertRaises(MembershipError, renewal_cost, "adult", 0) is None
code | Chains the KeyError | /raise\s+MembershipError\s*\(.*\)\s+from\s+\w+/
code | Uses the club.billing logger | /getLogger\(\s*["']club\.billing["']\s*\)/
output | Logs every request | INFO club.billing: adult x 3 months = 45.00\nINFO club.billing: junior x 12 months = 81.60\nERROR club.billing: Rejected: Unknown plan: platinum\nERROR club.billing: Rejected: Months must be at least 1

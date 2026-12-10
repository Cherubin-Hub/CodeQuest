## Final Challenges
- Parse text with `F.regexp_extract(col, r"pattern", group)` and cast the numeric parts.
- Leaderboards: aggregate to the ranking level, `dense_rank()` over a partition, filter, and compute shares with a whole-partition window.
- Inactivity: `max(order_date)` per customer + `F.datediff(ref, last)`, plus a `left_anti` join for customers who never ordered.
- Use a fixed reference date to keep reports reproducible.

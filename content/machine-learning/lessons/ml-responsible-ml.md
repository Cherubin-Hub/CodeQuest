---
title: Responsible ML and Fairness Checks
kind: theory_practice
xp: 15
---
=== theory
Models make decisions about people: loans, job interviews, medical follow-ups. A model can have great overall accuracy and still treat one group much worse, usually because the **training data** reflected past bias or had few examples of that group.

Responsible ML means asking questions beyond "what's the accuracy?":

- **Evaluate per group**: compute metrics separately for each group (age band, region, gender...). An average can hide a group the model fails.
- **Selection rate**: the fraction of each group the model approves (predicts `1`). A big gap between groups (the **demographic parity gap**) is a warning sign worth investigating.
- **Data and features**: dropping a sensitive column isn't enough when other features (like postcode) act as a **proxy** for it.
- **Transparency**: document what the model is for, what data it learned from, and where it shouldn't be used (a "model card"), and keep a human in the loop for high-stakes decisions.

> Libraries like **Fairlearn** provide `MetricFrame` for per-group metrics and `demographic_parity_difference` for the gap.
=== task
Each row of `decisions` has a `"group"`, the true outcome `"y_true"` and the model's decision `"y_pred"`.

1. Write `group_report(rows)` that returns a dictionary `{group: {"accuracy": ..., "selection_rate": ...}}` with both values rounded to 2 decimals. Selection rate is the fraction of the group's rows with `y_pred == 1`.
2. Write `parity_gap(report)` that returns the largest selection rate minus the smallest, rounded to 2 decimals.
3. Print each group (in sorted order) as `group: accuracy=... selection_rate=...`, then `parity gap: ...`:

```
A: accuracy=0.83 selection_rate=0.67
B: accuracy=0.67 selection_rate=0.17
parity gap: 0.5
```
=== hint
First group the rows: `by_group.setdefault(row["group"], []).append(row)`. Then for each group compute the two fractions. In `parity_gap`, collect `[r["selection_rate"] for r in report.values()]` and use `max` and `min`.
=== starter
decisions = [
    {"group": "A", "y_true": 1, "y_pred": 1},
    {"group": "A", "y_true": 1, "y_pred": 1},
    {"group": "A", "y_true": 0, "y_pred": 1},
    {"group": "A", "y_true": 1, "y_pred": 1},
    {"group": "A", "y_true": 0, "y_pred": 0},
    {"group": "A", "y_true": 0, "y_pred": 0},
    {"group": "B", "y_true": 1, "y_pred": 0},
    {"group": "B", "y_true": 1, "y_pred": 1},
    {"group": "B", "y_true": 0, "y_pred": 0},
    {"group": "B", "y_true": 1, "y_pred": 0},
    {"group": "B", "y_true": 0, "y_pred": 0},
    {"group": "B", "y_true": 0, "y_pred": 0},
]


def group_report(rows):
    pass


def parity_gap(report):
    pass


# print one line per group, then the parity gap
=== solution
decisions = [
    {"group": "A", "y_true": 1, "y_pred": 1},
    {"group": "A", "y_true": 1, "y_pred": 1},
    {"group": "A", "y_true": 0, "y_pred": 1},
    {"group": "A", "y_true": 1, "y_pred": 1},
    {"group": "A", "y_true": 0, "y_pred": 0},
    {"group": "A", "y_true": 0, "y_pred": 0},
    {"group": "B", "y_true": 1, "y_pred": 0},
    {"group": "B", "y_true": 1, "y_pred": 1},
    {"group": "B", "y_true": 0, "y_pred": 0},
    {"group": "B", "y_true": 1, "y_pred": 0},
    {"group": "B", "y_true": 0, "y_pred": 0},
    {"group": "B", "y_true": 0, "y_pred": 0},
]


def group_report(rows):
    by_group = {}
    for row in rows:
        by_group.setdefault(row["group"], []).append(row)
    report = {}
    for group, items in by_group.items():
        n = len(items)
        correct = sum(1 for r in items if r["y_true"] == r["y_pred"])
        selected = sum(1 for r in items if r["y_pred"] == 1)
        report[group] = {"accuracy": round(correct / n, 2), "selection_rate": round(selected / n, 2)}
    return report


def parity_gap(report):
    rates = [r["selection_rate"] for r in report.values()]
    return round(max(rates) - min(rates), 2)


report = group_report(decisions)
for group in sorted(report):
    stats = report[group]
    print(f"{group}: accuracy={stats['accuracy']} selection_rate={stats['selection_rate']}")
print("parity gap:", parity_gap(report))
=== tests
expr | group_report() computes accuracy per group | group_report([{"group": "x", "y_true": 1, "y_pred": 1}, {"group": "x", "y_true": 0, "y_pred": 1}, {"group": "y", "y_true": 0, "y_pred": 0}]) == {"x": {"accuracy": 0.5, "selection_rate": 1.0}, "y": {"accuracy": 1.0, "selection_rate": 0.0}}
expr | group_report() rounds to 2 decimals | group_report([{"group": "g", "y_true": 1, "y_pred": 1}, {"group": "g", "y_true": 0, "y_pred": 0}, {"group": "g", "y_true": 0, "y_pred": 0}])["g"] == {"accuracy": 1.0, "selection_rate": 0.33}
expr | parity_gap() is the largest minus the smallest selection rate | parity_gap({"a": {"selection_rate": 0.7}, "b": {"selection_rate": 0.2}, "c": {"selection_rate": 0.4}}) == 0.5
output | Prints the fairness report | A: accuracy=0.83 selection_rate=0.67\nB: accuracy=0.67 selection_rate=0.17\nparity gap: 0.5

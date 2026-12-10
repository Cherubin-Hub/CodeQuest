---
title: Mastery: Rows and Collecting Results
kind: mastery
xp: 25
gems: 5
---
=== theory
Actions that return data give you **`Row`** objects. A `Row` is a read-only tuple with named fields:

```python
from pyspark.sql import Row

r = Row(name="Ana", score=91)
print(r)            # Row(name='Ana', score=91)
print(r.name)       # Ana        (attribute access)
print(r["score"])   # 91         (key access)
print(r[0])         # Ana        (position access)
print(r.asDict())   # {'name': 'Ana', 'score': 91}
```

You can also build a DataFrame **from** Rows. The field names become the column names:

```python
df = spark.createDataFrame([Row(name="Ana", score=91), Row(name="Ben", score=78)])
```

Actions that bring rows to the driver:

| Action | Returns |
|---|---|
| `df.collect()` | a list of **all** rows |
| `df.first()` / `df.head()` | the first `Row` (or `None` if empty) |
| `df.take(n)` / `df.head(n)` | a list of the first `n` rows |
| `df.count()` | the number of rows |

Once rows are on the driver they are ordinary Python, so list comprehensions work: `[r.name for r in df.collect()]`.
=== task
A team's results are given as `Row` objects.
1. Create `results` from the list `rows`.
2. Store the first row in `first_row` and the first **two** rows in `top_two`.
3. Store a list of every player name in `names` (use `collect()`).
4. Store the total of all `points` in `total_points` (plain Python on the collected rows).
5. Store the first row as a dictionary in `first_dict` and print it.
=== hint
`sum(r.points for r in results.collect())` adds the points on the driver.
=== starter
from pyspark.sql import SparkSession, Row

spark = SparkSession.builder.appName("Rows").getOrCreate()

rows = [
    Row(player="Ivy", team="Red", points=31),
    Row(player="Jon", team="Blue", points=24),
    Row(player="Kai", team="Red", points=17),
]

# 1. results = ...

# 2. first_row = ...   top_two = ...

# 3. names = ...

# 4. total_points = ...

# 5. first_dict = ... and print it
=== solution
from pyspark.sql import SparkSession, Row

spark = SparkSession.builder.appName("Rows").getOrCreate()

rows = [
    Row(player="Ivy", team="Red", points=31),
    Row(player="Jon", team="Blue", points=24),
    Row(player="Kai", team="Red", points=17),
]

# 1. results = ...
results = spark.createDataFrame(rows)

# 2. first_row = ...   top_two = ...
first_row = results.first()
top_two = results.take(2)

# 3. names = ...
names = [r.player for r in results.collect()]

# 4. total_points = ...
total_points = sum(r.points for r in results.collect())

# 5. first_dict = ... and print it
first_dict = first_row.asDict()
print(first_dict)
=== tests
expr | results uses the Row field names as columns | results.columns == ["player", "team", "points"]
expr | first_row is Ivy's Row | first_row == Row(player="Ivy", team="Red", points=31)
expr | top_two holds the first two rows | len(top_two) == 2 and [r.player for r in top_two] == ["Ivy", "Jon"]
expr | names lists all players | names == ["Ivy", "Jon", "Kai"]
expr | total_points is 72 | total_points == 72
output | Prints the first row as a dict | {'player': 'Ivy', 'team': 'Red', 'points': 31}

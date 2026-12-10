---
title: Mean, Variance, and Standard Deviation
kind: theory_practice
xp: 10
---
=== theory
Three numbers describe a column of numbers:

- **Mean** (average): `sum(xs) / len(xs)`. Where the values are centred.
- **Variance**: the average **squared distance** from the mean. Big variance means the values are spread out.
- **Standard deviation** (std): the square root of the variance, which brings it back to the original units.

```python
xs = [2, 4, 4, 4, 5, 5, 7, 9]
m = 5.0
squared = [(x - m) ** 2 for x in xs]   # [9, 1, 1, 1, 0, 0, 4, 16]
variance = sum(squared) / len(xs)      # 4.0
std = variance ** 0.5                  # 2.0
```

Dividing by `n` gives the **population** variance, which is what feature scaling uses. (Statistics courses sometimes divide by `n - 1` for a "sample" variance; we won't need that here.)

> NumPy: `np.mean(xs)`, `np.var(xs)`, `np.std(xs)` (they divide by `n` by default). pandas: `df["col"].mean()`.
=== task
Without importing `statistics`, write:

1. `mean(xs)`: the average of the list.
2. `variance(xs)`: the population variance (divide by `len(xs)`).
3. `std(xs)`: the square root of the variance.

Then print the three values for `heights`, each rounded to 2 decimals, on one line separated by spaces.
=== hint
Reuse your own functions: `variance` can call `mean(xs)` once, store it, and average `(x - m) ** 2`. `std` is `variance(xs) ** 0.5` (or `math.sqrt`).
=== starter
heights = [160, 172, 168, 181, 175, 158]


def mean(xs):
    pass


def variance(xs):
    pass


def std(xs):
    pass


# print mean, variance and std of heights rounded to 2 decimals
=== solution
heights = [160, 172, 168, 181, 175, 158]


def mean(xs):
    return sum(xs) / len(xs)


def variance(xs):
    m = mean(xs)
    return sum((x - m) ** 2 for x in xs) / len(xs)


def std(xs):
    return variance(xs) ** 0.5


print(round(mean(heights), 2), round(variance(heights), 2), round(std(heights), 2))
=== tests
nocode | Builds the maths yourself instead of importing statistics | /import\s+statistics|from\s+statistics/
expr | mean() averages the values | mean([2, 4, 9]) == 5 and mean([1.5]) == 1.5
expr | variance() uses the population formula | abs(variance([2, 4, 4, 4, 5, 5, 7, 9]) - 4.0) < 1e-9 and variance([3, 3, 3]) == 0
expr | std() is the square root of the variance | abs(std([2, 4, 4, 4, 5, 5, 7, 9]) - 2.0) < 1e-9 and abs(std([0, 10]) - 5.0) < 1e-9
output | Prints the three statistics | 169.0 65.33 8.08

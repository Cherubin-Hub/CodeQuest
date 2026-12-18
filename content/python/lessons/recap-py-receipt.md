---
title: Recap: Cafe Receipt
kind: mastery
---
=== theory
Quick recap of your output and type tools:

- `int()` / `float()` turn text into numbers you can calculate with.
- f-strings show any expression, and `{x:.2f}` gives money-style decimals.
- `print()` can use `sep=` and `end=`.
- `str()` and `round()` help when you need text or a tidy number.

The cafe's till sends everything as text. Let's turn it into a proper receipt!
=== task
The quantities and prices arrive as **text**. Convert them to numbers (`qty1`, `qty2` as ints, `price1`, `price2` as floats), work out each line total and the overall `total`, then print:

```
Coffee x3 @ 2.75 = 8.25
Bagel x2 @ 1.60 = 3.20
Total: 11.45
```

All money values are shown with 2 decimals.
=== hint
Convert first: `int()` for the quantities, `float()` for the prices. A line total is quantity times price. In your f-strings, put `:.2f` after every money value, like `{price1:.2f}`.
=== starter
item1 = "Coffee"
qty1_text = "3"
price1_text = "2.75"

item2 = "Bagel"
qty2_text = "2"
price2_text = "1.6"

# Your code here
=== solution
item1 = "Coffee"
qty1_text = "3"
price1_text = "2.75"

item2 = "Bagel"
qty2_text = "2"
price2_text = "1.6"

qty1 = int(qty1_text)
price1 = float(price1_text)
qty2 = int(qty2_text)
price2 = float(price2_text)

line1 = qty1 * price1
line2 = qty2 * price2
total = line1 + line2

print(f"{item1} x{qty1} @ {price1:.2f} = {line1:.2f}")
print(f"{item2} x{qty2} @ {price2:.2f} = {line2:.2f}")
print(f"Total: {total:.2f}")
=== tests
expr | Quantities are ints | qty1 == 3 and qty2 == 2 and type(qty1) is int and type(qty2) is int
expr | Prices are floats | price1 == 2.75 and price2 == 1.6 and type(price1) is float and type(price2) is float
expr | total is 11.45 | abs(total - 11.45) < 1e-9
code | Formats money with .2f | /:\.2f\}/
output | Prints the receipt | Coffee x3 @ 2.75 = 8.25\nBagel x2 @ 1.60 = 3.20\nTotal: 11.45

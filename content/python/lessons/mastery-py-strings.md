---
title: Mastery Challenge
kind: mastery
---
=== theory
The farmers' market stall keeps its stock in a hand-typed list, and it's chaos: random capitals, underscores, extra spaces, blank names and a quantity written as a word. Time to use every string tool from this chapter, cleaning, splitting, checking and aligning, to turn it into a price board you'd be proud to hang up.
=== task
Each line of `raw_stock` holds `name;price;quantity`.

1. Write `clean_name(raw)`: replace underscores with spaces, squash any run of whitespace into a single space (no spaces at the ends), and return it in title case. For example `clean_name("  wild_rose   JAM ")` returns `"Wild Rose Jam"`.
2. Write `format_row(name, price, qty)` that returns the name left-aligned in 20 characters, the price right-aligned in 8 with 2 decimals, and the quantity right-aligned in 7 with a thousands separator.
3. After the header lines in the starter, loop over `raw_stock`. Split each line at `";"`, clean the name, and strip the spaces around the price and the quantity.
   - If the cleaned name is empty, or the quantity isn't made only of digits, add 1 to `skipped` and move on.
   - Otherwise print `format_row(...)` with the price as a `float` and the quantity as an `int`, and add the quantity to `total_units`.
4. Finish with `Total units: <total>` (thousands separator) and `Skipped rows: <skipped>`.

Expected output:

```
Item                   Price    Qty
-----------------------------------
Heirloom Tomatoes       3.50    120
Wildflower Honey        9.00     35
Sourdough Loaf          6.25  1,200
Blue Corn Tortillas     3.00     48
Total units: 1,403
Skipped rows: 2
```
=== hint
`" ".join(text.split())` squashes spaces. Use `continue` to skip a bad row.
=== starter
raw_stock = [
    "  heirloom TOMATOES ;3.5;120",
    "wildflower_HONEY; 9 ;35",
    "sourdough    loaf;6.25;1200",
    "   ;2;10",
    "goat cheese;4.75;ten",
    "BLUE_corn tortillas ; 3 ; 48",
]


def clean_name(raw):
    # Your code here
    pass


def format_row(name, price, qty):
    # Your code here
    pass


print(f"{'Item':<20}{'Price':>8}{'Qty':>7}")
print("-" * 35)

total_units = 0
skipped = 0
# Your loop here

=== solution
raw_stock = [
    "  heirloom TOMATOES ;3.5;120",
    "wildflower_HONEY; 9 ;35",
    "sourdough    loaf;6.25;1200",
    "   ;2;10",
    "goat cheese;4.75;ten",
    "BLUE_corn tortillas ; 3 ; 48",
]


def clean_name(raw):
    words = raw.replace("_", " ").split()
    return " ".join(words).title()


def format_row(name, price, qty):
    return f"{name:<20}{price:>8.2f}{qty:>7,}"


print(f"{'Item':<20}{'Price':>8}{'Qty':>7}")
print("-" * 35)

total_units = 0
skipped = 0
for line in raw_stock:
    parts = line.split(";")
    name = clean_name(parts[0])
    price_text = parts[1].strip()
    qty_text = parts[2].strip()
    if name == "" or not qty_text.isdigit():
        skipped += 1
        continue
    print(format_row(name, float(price_text), int(qty_text)))
    total_units += int(qty_text)

print(f"Total units: {total_units:,}")
print(f"Skipped rows: {skipped}")
=== tests
expr | clean_name() tidies any messy name | clean_name("  wild_rose   JAM ") == "Wild Rose Jam" and clean_name("PEAR") == "Pear" and clean_name("   ") == ""
expr | format_row() aligns all three columns | format_row("Plum", 2.5, 3000) == "Plum" + " " * 20 + "2.50" + "  3,000"
expr | Counts units and skipped rows | total_units == 1403 and skipped == 2
code | Uses split() and join() | /\.split\s*\([\s\S]*\.join\s*\(|\.join\s*\([\s\S]*\.split\s*\(/
code | Checks the quantity with isdigit() | /\.isdigit\s*\(\s*\)/
output | Prints the full price board | Item                   Price    Qty\n-----------------------------------\nHeirloom Tomatoes       3.50    120\nWildflower Honey        9.00     35\nSourdough Loaf          6.25  1,200\nBlue Corn Tortillas     3.00     48\nTotal units: 1,403\nSkipped rows: 2

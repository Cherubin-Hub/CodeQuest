---
title: Final Project: Library Book Tracker
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass it and you complete the level!

Your school library still tracks its books on paper, and the librarian has asked you for help. You'll build a small **Library Book Tracker** that can add new books, check books out, take them back, work out late fees and print a tidy report of what's on the shelves.

This time there are no steps to follow: you start from an almost empty editor and build the whole thing yourself. It pulls together everything from the Beginner level:

- **Variables and lists** to store the books and the ones that are checked out
- **Functions** with parameters and `return` values
- **Decisions** with `if` / `elif` / `else` and `in` checks
- **Loops** and `enumerate()` to walk through the books
- **f-strings** to format messages and money

A few tips before you start:

1. **Plan first.** Read all the requirements and write the function names down before any code.
2. **Run often.** Build one function at a time and run your code after each one, so mistakes are easy to find.
3. **Test with your own values.** The checker will call your functions with books you've never seen, so try a few calls of your own, like `print(check_out("Holes"))`.
=== task
You're given two lists: `books` (every book the library owns) and `checked_out` (the books currently borrowed). Build the following:

1. `add_book(title)`: if `title` is already in `books`, return `False`. Otherwise add it to the end of `books` and return `True`.
2. `check_out(title)`: return a message and update `checked_out`:
   - `Not in library: <title>` if the book isn't in `books`,
   - `Already checked out: <title>` if it's already in `checked_out`,
   - otherwise add it to `checked_out` and return `Checked out: <title>`.
3. `return_book(title)`: if `title` is in `checked_out`, remove it and return `True`. Otherwise return `False`.
4. `available_books(all_books, out_books)`: return a **new list** of the titles in `all_books` that are not in `out_books`, in the same order. Don't change either list.
5. `late_fee(days)`: return the fee for a book returned `days` late: `0.25` per day, but never more than `5.0`. If `days` is `0` or less, the fee is `0`.
6. `print_report()`: print every book in `books`, numbered from 1, as `number. [In] title` or `number. [Out] title` (`[Out]` if it's in `checked_out`). Then print `Available: X of Y`, where X is the number of available books and Y is the total number of books.
7. Below your functions, run this exact program:

```python
print(add_book("Coraline"))
print(add_book("Dune"))
print(check_out("Dune"))
print(check_out("Dune"))
print(check_out("Holes"))
print(return_book("Matilda"))
print(return_book("Wonder"))
print(f"Late fee: ${late_fee(6):.2f}")
print_report()
```

Expected output:

```
True
False
Checked out: Dune
Already checked out: Dune
Not in library: Holes
True
False
Late fee: $1.50
1. [Out] Dune
2. [In] Matilda
3. [Out] The Hobbit
4. [In] Wonder
5. [In] Coraline
Available: 3 of 5
```
=== hint
Every function is a few lines built from `in` / `not in` checks:

- `add_book` and `return_book` start with an `if` and use `.append()` or `.remove()`.
- In `check_out`, check "not in the library" first, then "already out", and only then append.
- `available_books` starts with an empty list and loops over `all_books`, appending each title that is `not in out_books`.
- For `late_fee`, multiply first, then use an `if` to cap the result at `5.0`.
- `print_report` can loop with `enumerate(books, start=1)`, pick the mark with `if`/`else`, and finish with `len()` of `available_books(books, checked_out)`.
=== starter
# Library Book Tracker
books = ["Dune", "Matilda", "The Hobbit", "Wonder"]
checked_out = ["Matilda", "The Hobbit"]

# 1. add_book(title)

# 2. check_out(title)

# 3. return_book(title)

# 4. available_books(all_books, out_books)

# 5. late_fee(days)

# 6. print_report()

# 7. Run the program from the task

=== solution
# Library Book Tracker
books = ["Dune", "Matilda", "The Hobbit", "Wonder"]
checked_out = ["Matilda", "The Hobbit"]


def add_book(title):
    if title in books:
        return False
    books.append(title)
    return True


def check_out(title):
    if title not in books:
        return f"Not in library: {title}"
    if title in checked_out:
        return f"Already checked out: {title}"
    checked_out.append(title)
    return f"Checked out: {title}"


def return_book(title):
    if title in checked_out:
        checked_out.remove(title)
        return True
    return False


def available_books(all_books, out_books):
    available = []
    for title in all_books:
        if title not in out_books:
            available.append(title)
    return available


def late_fee(days):
    if days <= 0:
        return 0
    fee = days * 0.25
    if fee > 5.0:
        fee = 5.0
    return fee


def print_report():
    for number, title in enumerate(books, start=1):
        if title in checked_out:
            mark = "[Out]"
        else:
            mark = "[In]"
        print(f"{number}. {mark} {title}")
    available = available_books(books, checked_out)
    print(f"Available: {len(available)} of {len(books)}")


print(add_book("Coraline"))
print(add_book("Dune"))
print(check_out("Dune"))
print(check_out("Dune"))
print(check_out("Holes"))
print(return_book("Matilda"))
print(return_book("Wonder"))
print(f"Late fee: ${late_fee(6):.2f}")
print_report()
=== tests
output | Prints the full program output | True\nFalse\nChecked out: Dune\nAlready checked out: Dune\nNot in library: Holes\nTrue\nFalse\nLate fee: $1.50\n1. [Out] Dune\n2. [In] Matilda\n3. [Out] The Hobbit\n4. [In] Wonder\n5. [In] Coraline\nAvailable: 3 of 5
expr | add_book() adds a new book once and refuses duplicates | add_book("Holes") == True and add_book("Holes") == False and books[-1] == "Holes" and len(books) == 6
expr | check_out() lends an available book | check_out("Wonder") == "Checked out: Wonder" and "Wonder" in checked_out
expr | check_out() refuses a book that's already out | check_out("The Hobbit") == "Already checked out: The Hobbit"
expr | check_out() reports books the library doesn't own | check_out("Emma") == "Not in library: Emma" and "Emma" not in checked_out
expr | return_book() takes a book back only if it was out | return_book("Dune") == True and "Dune" not in checked_out and return_book("Dune") == False
expr | available_books() returns the books that aren't out, in order | available_books(["A", "B", "C", "D"], ["C", "A"]) == ["B", "D"] and available_books(["X"], []) == ["X"]
expr | available_books() doesn't change the lists it's given | (lambda a, o: available_books(a, o) == ["B"] and a == ["A", "B"] and o == ["A"])(["A", "B"], ["A"])
expr | late_fee() charges 0.25 per day late | late_fee(3) == 0.75 and late_fee(10) == 2.5
expr | late_fee() is capped at 5.0 and free when not late | late_fee(40) == 5.0 and late_fee(20) == 5.0 and late_fee(0) == 0 and late_fee(-2) == 0
code | Defines print_report() | /def\s+print_report\s*\(\s*\)/
nocode | Builds the report with a loop instead of typing each line | /["']\s*\d+\.\s*\[(In|Out)\]|["']Available:\s*\d/

---
title: Custom Exceptions
kind: theory_practice
---
=== theory
`ValueError` and `KeyError` are fine for general problems, but your program has problems of its own. Give them names! A custom exception is a class that inherits from `Exception`:

```python
class GardenError(Exception):
    """Base class for every garden problem."""

class PlotTakenError(GardenError):
    def __init__(self, plot: int, owner: str) -> None:
        super().__init__(f"Plot {plot} belongs to {owner}")
        self.plot = plot
        self.owner = owner
```

Passing the message to `super().__init__()` makes `str(err)` show it. Extra attributes let the code that catches it react properly.

A shared base class builds a **hierarchy**. Callers can catch one specific error, or every garden error at once with `except GardenError`.

When you catch a low-level error and raise your own, chain them with `from`:

```python
try:
    owner = plots[number]
except KeyError as err:
    raise GardenError(f"No plot {number}") from err
```

The new error keeps the original in `err.__cause__`, and the traceback shows both. You hide the internal detail, but you don't lose it.
=== task
Build the library's error classes and use them in `borrow()`:

1. `LibraryError(Exception)`, the base class.
2. `BookNotFoundError(LibraryError)`, created as `BookNotFoundError(isbn)`. It stores `self.isbn`, and its message is `"No book with ISBN <isbn>"`.
3. `AlreadyBorrowedError(LibraryError)`, created as `AlreadyBorrowedError(title, borrower)`. It stores `self.title` and `self.borrower`, and its message is `"<title> is already borrowed by <borrower>"`.
4. Finish `borrow(isbn: str, member: str) -> str`:
   - look the book up in `catalog`. On a `KeyError`, raise `BookNotFoundError(isbn)` **from** that error
   - if the book's `"borrower"` isn't `None`, raise `AlreadyBorrowedError`
   - otherwise set its `"borrower"` to `member` and return `"<member> borrowed <title>"`

The loop at the bottom catches every `LibraryError`. Expected output:

```
Rosa borrowed Night Garden
Theo borrowed Comet Cookbook
AlreadyBorrowedError: Night Garden is already borrowed by Rosa
BookNotFoundError: No book with ISBN 999
```
=== hint
Inside `try:` only do `book = catalog[isbn]`. In `except KeyError as err:` write `raise BookNotFoundError(isbn) from err`.
=== starter
# Your code here: LibraryError, BookNotFoundError, AlreadyBorrowedError

catalog = {
    "111": {"title": "Night Garden", "borrower": None},
    "222": {"title": "Comet Cookbook", "borrower": None},
}


def borrow(isbn: str, member: str) -> str:
    # Your code here
    return ""


# Uncomment these lines when your error classes are ready:
# requests = [("111", "Rosa"), ("222", "Theo"), ("111", "Theo"), ("999", "Rosa")]
# for isbn, member in requests:
#     try:
#         print(borrow(isbn, member))
#     except LibraryError as err:
#         print(f"{type(err).__name__}: {err}")
=== solution
class LibraryError(Exception):
    """Base class for every library problem."""


class BookNotFoundError(LibraryError):
    def __init__(self, isbn: str) -> None:
        super().__init__(f"No book with ISBN {isbn}")
        self.isbn = isbn


class AlreadyBorrowedError(LibraryError):
    def __init__(self, title: str, borrower: str) -> None:
        super().__init__(f"{title} is already borrowed by {borrower}")
        self.title = title
        self.borrower = borrower


catalog = {
    "111": {"title": "Night Garden", "borrower": None},
    "222": {"title": "Comet Cookbook", "borrower": None},
}


def borrow(isbn: str, member: str) -> str:
    try:
        book = catalog[isbn]
    except KeyError as err:
        raise BookNotFoundError(isbn) from err
    if book["borrower"] is not None:
        raise AlreadyBorrowedError(book["title"], book["borrower"])
    book["borrower"] = member
    return f"{member} borrowed {book['title']}"


requests = [("111", "Rosa"), ("222", "Theo"), ("111", "Theo"), ("999", "Rosa")]
for isbn, member in requests:
    try:
        print(borrow(isbn, member))
    except LibraryError as err:
        print(f"{type(err).__name__}: {err}")
=== tests
expr | The errors form a hierarchy | issubclass(LibraryError, Exception) and issubclass(BookNotFoundError, LibraryError) and issubclass(AlreadyBorrowedError, LibraryError)
expr | The errors keep their details | (lambda a, b: a.isbn == "404" and str(a) == "No book with ISBN 404" and b.title == "Maps" and b.borrower == "Ivy" and str(b) == "Maps is already borrowed by Ivy")(BookNotFoundError("404"), AlreadyBorrowedError("Maps", "Ivy"))
expr | borrow() raises the right errors | __import__("unittest").TestCase().assertRaises(BookNotFoundError, borrow, "000", "Ada") is None and __import__("unittest").TestCase().assertRaises(AlreadyBorrowedError, borrow, "111", "Ada") is None
code | Chains the KeyError with raise ... from | /raise\s+BookNotFoundError\s*\([^)]*\)\s+from\s+\w+/
output | Prints every result | Rosa borrowed Night Garden\nTheo borrowed Comet Cookbook\nAlreadyBorrowedError: Night Garden is already borrowed by Rosa\nBookNotFoundError: No book with ISBN 999
=== quiz
? Which `except` catches both a `BookNotFoundError` and an `AlreadyBorrowedError`?
- `except BookNotFoundError:`
+ `except LibraryError:`
- `except AlreadyBorrowedError:`
> Both inherit from `LibraryError`, so catching the base class catches every subclass.

? What does this print?
```python
class TrailError(Exception):
    pass

try:
    raise TrailError("Bridge closed")
except TrailError as err:
    print(type(err).__name__, "-", err)
```
- `Exception - Bridge closed`
+ `TrailError - Bridge closed`
- `TrailError - TrailError('Bridge closed')`
> `type(err).__name__` is the class name, and `str(err)` (used by `print`) is the message.

? After `raise PlotError("No plot 7") from err`, where is the original `KeyError` kept?
- It is thrown away
- In `PlotError.__name__`
+ In the new error's `__cause__`
> `from` chains the errors. The original is stored in `__cause__`, and the traceback shows both.

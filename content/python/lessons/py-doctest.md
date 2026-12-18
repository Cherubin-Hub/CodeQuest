---
title: Doctests
kind: theory_practice
---
=== theory
A docstring is the best place to show how a function is used. With **doctest**, those examples also become tests. Write them as if typed at the Python prompt: `>>> ` before the call, and the expected result on the next line.

```python
def badge(name: str) -> str:
    """Make a name badge for the sports club.

    >>> badge("mo")
    'MO'
    >>> badge("  Kit ")
    'KIT'
    """
    return name.strip().upper()
```

The expected line is exactly what the prompt would show. Strings appear in quotes because the prompt shows the `repr()`. Anything `print()`ed appears without quotes.

doctest runs every `>>>` line and compares the result with the text below it:

```python
import doctest
doctest.run_docstring_examples(badge, globals(), name="badge")
```

When every example matches, it prints **nothing**. When one doesn't, it prints a report with the example, what was expected and what it got.

To check every docstring in the file at once, put `doctest.testmod()` at the bottom instead. Checking one function at a time, as here, is handy while you're still working on it.
=== task
Two recipe-box helpers need doctests:

1. Write `make_slug(title: str) -> str`. It lowercases a title and joins its words with `-`, ignoring extra spaces. Give it a docstring with **at least 3** examples, including these two:
   - `make_slug("Lemon Drizzle Cake")` gives `'lemon-drizzle-cake'`
   - `make_slug("  Banana   Bread ")` gives `'banana-bread'`
2. `servings_label()` already has doctests, and one fails. Run the code to see the report, then fix the function: one serving says `"Serves 1 person"`, and any other number says `"Serves <n> people"`.
3. Below the functions, the starter checks both with `run_docstring_examples` and then prints two results.

When everything passes, the doctests print nothing, so the output is:

```
lemon-drizzle-cake
Serves 1 person
```
=== hint
`"-".join(title.lower().split())` handles the extra spaces, because `split()` with no argument skips runs of whitespace.
=== starter
import doctest


def make_slug(title: str) -> str:
    # Your code here: a docstring with examples, then the code
    pass


def servings_label(count: int) -> str:
    """Describe how many people a recipe feeds.

    >>> servings_label(4)
    'Serves 4 people'
    >>> servings_label(1)
    'Serves 1 person'
    """
    return f"Serves {count} people"


doctest.run_docstring_examples(make_slug, globals(), name="make_slug")
doctest.run_docstring_examples(servings_label, globals(), name="servings_label")
print(make_slug("Lemon Drizzle Cake"))
print(servings_label(1))
=== solution
import doctest


def make_slug(title: str) -> str:
    """Turn a recipe title into a lowercase, dash-separated slug.

    >>> make_slug("Lemon Drizzle Cake")
    'lemon-drizzle-cake'
    >>> make_slug("  Banana   Bread ")
    'banana-bread'
    >>> make_slug("Soup")
    'soup'
    """
    return "-".join(title.lower().split())


def servings_label(count: int) -> str:
    """Describe how many people a recipe feeds.

    >>> servings_label(4)
    'Serves 4 people'
    >>> servings_label(1)
    'Serves 1 person'
    """
    return f"Serves {count} {'person' if count == 1 else 'people'}"


doctest.run_docstring_examples(make_slug, globals(), name="make_slug")
doctest.run_docstring_examples(servings_label, globals(), name="servings_label")
print(make_slug("Lemon Drizzle Cake"))
print(servings_label(1))
=== tests
expr | make_slug() works on new titles | make_slug("Apple Crumble") == "apple-crumble" and make_slug(" Hot   Cross Buns ") == "hot-cross-buns"
expr | make_slug() has at least 3 passing doctest examples | (lambda d: (lambda r: all(r.run(t, out=lambda s: None).failed == 0 for t in d.DocTestFinder().find(make_slug, "make_slug", globs=dict(globals()))) and r.tries >= 3)(d.DocTestRunner()))(__import__("doctest"))
expr | servings_label() is fixed | servings_label(1) == "Serves 1 person" and servings_label(6) == "Serves 6 people"
code | Has doctest examples | />>>\s*make_slug\(/
output | Doctests pass and the results print | lemon-drizzle-cake\nServes 1 person
=== quiz
? A function returns the string `paws`. Which expected line should its doctest example have?
- `paws`
+ `'paws'`
- `print('paws')`
> The prompt shows a returned string's `repr()`, which includes the quotes. Text that is printed shows without quotes.

? What does `doctest.run_docstring_examples(...)` print when every example passes?
- `OK`
- `All tests passed`
+ Nothing
> doctest stays quiet on success and only reports the examples that didn't match.

? What marks the start of a doctest example inside a docstring?
- `#>`
+ `>>> `
- `Example:`
- `assert`
> Examples look like a session at the Python prompt: `>>> ` before the code, and the expected result on the line below.

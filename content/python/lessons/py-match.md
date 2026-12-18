---
title: match and case
kind: theory_practice
---
=== theory
When you compare one value against several exact options, a long `if`/`elif` chain gets repetitive. Python's `match` statement is a tidy alternative:

```python
emote = "wave"

match emote:
    case "wave":
        print("Your hero waves hello.")
    case "dance" | "spin":
        print("Your hero busts a move!")
    case _:
        print("Your hero shrugs.")
```

- `match` names the value to check, and each `case` is one possible option.
- Only the first matching case runs, then Python leaves the `match`.
- `|` means "or": `case "dance" | "spin":` matches either word.
- `case _:` is the catch-all. The underscore matches anything, so put it last, just like `else`.
=== task
The variable `command` is `"up"`. Use `match` to print:

| command | output |
|---|---|
| `"north"` or `"up"` | `Heading north!` |
| `"south"` or `"down"` | `Heading south!` |
| `"quit"` | `Goodbye, adventurer!` |
| anything else | `Unknown command.` |

Use `|` for the two-word cases and `case _:` for the default. Expected output:

```
Heading north!
```
=== hint
Give each output its own `case`. When two words lead to the same output, list both in one case, joined by `|`. Put `case _:` last.
=== starter
command = "up"

# Your code here
=== solution
command = "up"

match command:
    case "north" | "up":
        print("Heading north!")
    case "south" | "down":
        print("Heading south!")
    case "quit":
        print("Goodbye, adventurer!")
    case _:
        print("Unknown command.")
=== tests
code | Uses match | /\bmatch\s+command\s*:/
code | Uses `|` to match either value | /case[^\n]*\|/
code | Has a case _: default | /case\s+_\s*:/
output | Prints Heading north! | Heading north!
=== quiz
? What does this print?
```python
snack = "chips"
match snack:
    case "apple" | "pear":
        print("Fruit")
    case "chips":
        print("Salty")
    case _:
        print("Mystery")
```
- `Fruit`
+ `Salty`
- `Salty` and then `Mystery`
- `Mystery`
> Only the first matching case runs. `case _:` is used only when nothing above it matched.

? What does `case _:` do?
+ It matches any value, so it catches everything the cases above missed
- It matches only empty text
- It matches only the underscore character
> The underscore is the catch-all, just like `else`. Put it last.

? What does `|` mean in `case "tea" | "coffee":`?
+ "or": the case matches either word
- "and": the value must be both words
- It divides `"tea"` by `"coffee"`
> `|` lists several options for one case. The value only has to equal one of them.

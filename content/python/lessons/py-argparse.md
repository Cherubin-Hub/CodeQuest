---
title: Command-Line Tools with argparse
kind: theory_practice
---
=== theory
Command-line tools get their input as words typed after the command: `python market.py apples --qty 3 --organic`. The standard `argparse` module turns those words into a tidy object, writes the `--help` text for you, and rejects bad input.

```python
import argparse

parser = argparse.ArgumentParser(prog="roaster", description="Log a coffee roast")
parser.add_argument("bean")                             # positional: required
parser.add_argument("--grams", type=int, default=250)   # option with a value
parser.add_argument("--dark", action="store_true")      # flag: True when present

args = parser.parse_args(["geisha", "--grams", "300"])
print(args.bean, args.grams, args.dark)
```

```
geisha 300 False
```

- Positional arguments are required and come in order. Options start with `--` and are optional.
- `type=int` converts the text, `default` fills in a missing option, and `choices=["S", "M"]` refuses anything else.
- Dashes become underscores: `--max-weight` is read as `args.max_weight`.

Normally you call `parser.parse_args()` with no list, and it reads the real command line (`sys.argv[1:]`). Passing a list lets you test your CLI from code, which is what we do here. On bad input (a missing bean, `--grams lots`), argparse prints a usage message to stderr and raises `SystemExit` with code `2`.
=== task
Build the order tool for a farmers' market stall.

1. `build_parser() -> argparse.ArgumentParser` creates a parser with `prog="market"` and adds:
   - a positional argument `item`
   - an option `--qty` that converts to `int`, with default `1`
   - a flag `--organic` (`action="store_true"`)
2. `describe(args: argparse.Namespace) -> str` returns `"<qty> x <item>"`, with `" (organic)"` added when the flag is set: `"3 x apples (organic)"`, `"1 x kale"`.
3. In `main()`, parse each list in `ORDERS` with `parser.parse_args(argv)` and print `describe(args)`. The last order has no item, so argparse raises `SystemExit`: catch it and print `Rejected: ` plus the list.

Expected output:

```
3 x apples (organic)
1 x kale
2 x honey
Rejected: ['--qty', '4']
```

(argparse's own error message goes to stderr, which the lesson output doesn't show.)
=== hint
Wrap the `parse_args()` call in `try`/`except SystemExit:` and `continue` to the next order when it fails.
=== starter
import argparse

ORDERS = [
    ["apples", "--qty", "3", "--organic"],
    ["kale"],
    ["honey", "--qty", "2"],
    ["--qty", "4"],
]


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="market")
    # Your code here
    return parser


def describe(args: argparse.Namespace) -> str:
    # Your code here
    return ""


def main() -> None:
    parser = build_parser()
    for argv in ORDERS:
        # Your code here
        pass


if __name__ == "__main__":
    main()
=== solution
import argparse

ORDERS = [
    ["apples", "--qty", "3", "--organic"],
    ["kale"],
    ["honey", "--qty", "2"],
    ["--qty", "4"],
]


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="market")
    parser.add_argument("item")
    parser.add_argument("--qty", type=int, default=1)
    parser.add_argument("--organic", action="store_true")
    return parser


def describe(args: argparse.Namespace) -> str:
    text = f"{args.qty} x {args.item}"
    if args.organic:
        text += " (organic)"
    return text


def main() -> None:
    parser = build_parser()
    for argv in ORDERS:
        try:
            args = parser.parse_args(argv)
        except SystemExit:
            print(f"Rejected: {argv}")
            continue
        print(describe(args))


if __name__ == "__main__":
    main()
=== tests
expr | --qty defaults to 1 and --organic to False | build_parser().parse_args(["pears"]).qty == 1 and build_parser().parse_args(["pears"]).organic is False
expr | --qty is converted to an int | build_parser().parse_args(["figs", "--qty", "12"]).qty == 12
expr | describe() builds the order line | describe(build_parser().parse_args(["figs", "--qty", "5", "--organic"])) == "5 x figs (organic)" and describe(build_parser().parse_args(["plums"])) == "1 x plums"
code | --organic is a store_true flag | /["']--organic["'][^)]*store_true/
output | Prints every order | 3 x apples (organic)\n1 x kale\n2 x honey\nRejected: ['--qty', '4']
=== quiz
? What does this print?
```python
parser = argparse.ArgumentParser()
parser.add_argument("--max-weight", type=int, default=20)
args = parser.parse_args(["--max-weight", "35"])
print(args.max_weight + 5)
```
- `355`
+ `40`
- `25`
- `AttributeError`
> `type=int` turns `"35"` into the number 35, and the dash in `--max-weight` becomes an underscore in `args.max_weight`.

? A parser has a required positional argument `bean`. What happens on `parser.parse_args([])`?
- `args.bean` is `None`
- It raises `KeyError: 'bean'`
+ argparse prints a usage error to stderr and raises `SystemExit`
> Missing required arguments are a usage error. argparse explains the problem on stderr and exits with code 2.

? `--organic` was added with `action="store_true"`. What is `args.organic` after `parse_args(["kale"])`?
+ `False`
- `None`
- `True`
> A `store_true` flag is `False` unless it appears on the command line.

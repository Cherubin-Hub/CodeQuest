---
title: Recap: Modules, Packages & CLIs
kind: mastery
---
=== theory
Your toolkit so far: modules import by file name, `__all__` lists the public names, `pyproject.toml` describes a package, the main guard stops code running on import, and `argparse` turns command-line words into `args`.

Real CLIs add two habits. `main(argv: list[str] | None = None) -> int` passes `argv` to `parse_args()` (`None` means "read the real command line") and returns an exit code, `0` for success. And **subcommands**, like `git add`, come from `parser.add_subparsers(dest="command")`: each `add_parser("name")` gets its own arguments.
=== task
Build `beans`, a tiny CLI for a coffee roaster.

1. `build_parser() -> argparse.ArgumentParser` creates a parser with `prog="beans"` and `sub = parser.add_subparsers(dest="command", required=True)`. Add two subcommands:
   - `price`: a positional `grams` (`int`) and an option `--per-kg` (`float`, default `32.0`)
   - `roast`: a positional `bean` and an option `--level` with `choices=["light", "medium", "dark"]`, default `"medium"`
2. `main(argv: list[str] | None = None) -> int` parses `argv`. If argparse raises `SystemExit`, return `2`. Otherwise:
   - for `price`, print `<grams> g costs $<cost>`, where cost is grams / 1000 × per-kg, with 2 decimals
   - for `roast`, print `Roasting <bean> (<level>)`

   Then return `0`.
3. Under a main guard, loop over `SAMPLES`, call `main(argv)` for each, and print `exit <code>` after each call.

Expected output (argparse's own error message for `burnt` goes to stderr, which isn't shown):

```
250 g costs $8.00
exit 0
Roasting geisha (light)
exit 0
1000 g costs $28.50
exit 0
exit 2
```
=== hint
After parsing, `args.command` holds the name of the subcommand that was used. `--per-kg` is read as `args.per_kg`.
=== starter
import argparse

SAMPLES = [
    ["price", "250"],
    ["roast", "geisha", "--level", "light"],
    ["price", "1000", "--per-kg", "28.5"],
    ["roast", "mocha", "--level", "burnt"],
]


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="beans")
    # Your code here
    return parser


def main(argv: list[str] | None = None) -> int:
    # Your code here
    return 0


# Your code here: the main guard
=== solution
import argparse

SAMPLES = [
    ["price", "250"],
    ["roast", "geisha", "--level", "light"],
    ["price", "1000", "--per-kg", "28.5"],
    ["roast", "mocha", "--level", "burnt"],
]


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="beans")
    sub = parser.add_subparsers(dest="command", required=True)

    price = sub.add_parser("price")
    price.add_argument("grams", type=int)
    price.add_argument("--per-kg", type=float, default=32.0)

    roast = sub.add_parser("roast")
    roast.add_argument("bean")
    roast.add_argument("--level", choices=["light", "medium", "dark"], default="medium")
    return parser


def main(argv: list[str] | None = None) -> int:
    try:
        args = build_parser().parse_args(argv)
    except SystemExit:
        return 2
    if args.command == "price":
        cost = args.grams / 1000 * args.per_kg
        print(f"{args.grams} g costs ${cost:.2f}")
    elif args.command == "roast":
        print(f"Roasting {args.bean} ({args.level})")
    return 0


if __name__ == "__main__":
    for argv in SAMPLES:
        code = main(argv)
        print(f"exit {code}")
=== tests
expr | --per-kg defaults to 32.0 and --level to medium | build_parser().parse_args(["price", "100"]).per_kg == 32.0 and build_parser().parse_args(["roast", "kona"]).level == "medium"
expr | main() returns 0 on success | main(["price", "500", "--per-kg", "40"]) == 0 and main(["roast", "kona", "--level", "dark"]) == 0
expr | main() returns 2 on bad input | main(["roast"]) == 2 and main(["grind", "fine"]) == 2 and main(["price", "lots"]) == 2
code | Uses subcommands | /add_subparsers\s*\(/
code | Runs inside a main guard | /if\s+__name__\s*==\s*["']__main__["']\s*:/
output | Prints every sample run | 250 g costs $8.00\nexit 0\nRoasting geisha (light)\nexit 0\n1000 g costs $28.50\nexit 0\nexit 2

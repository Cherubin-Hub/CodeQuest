## The main guard
```python
def main() -> None:
    print("Shop is open")

if __name__ == "__main__":   # True only when the file is run directly
    main()
```

| How the file is used | `__name__` |
|---|---|
| `python shop.py` | `"__main__"` |
| `import shop` | `"shop"` |

## Importing your own modules
```python
import tank_tools                     # tank_tools.fish_capacity(240)
from tank_tools import fish_capacity  # fish_capacity(240)
import tank_tools as tt               # tt.fish_capacity(240)
```

## Module attributes
```python
tank_tools.__name__    # 'tank_tools'
tank_tools.__doc__     # the module docstring
tank_tools.__all__     # public names, used by `from tank_tools import *`
dir(tank_tools)        # every attribute
```

## Packages
```
src/plant_pal/
    __init__.py        # makes the folder a package
    watering.py        # from plant_pal.watering import next_watering
```

## pyproject.toml
```toml
[project]
name = "plant-pal"
version = "0.4.1"
requires-python = ">=3.12"
dependencies = ["requests>=2.31"]

[project.scripts]
plant-pal = "plant_pal.cli:main"
```

## Virtual environments and pip
```
python -m venv .venv
source .venv/bin/activate     (Windows: .venv\Scripts\activate)
pip install requests
pip install -e .
```

## Reading TOML
```python
import tomllib

with open("pyproject.toml", "rb") as f:   # binary mode
    config = tomllib.load(f)
data = tomllib.loads('name = "kiln"')       # from a string
```

## argparse
```python
import argparse

parser = argparse.ArgumentParser(prog="market")
parser.add_argument("item")                            # positional, required
parser.add_argument("--qty", type=int, default=1)      # option with a value
parser.add_argument("--organic", action="store_true")  # flag
parser.add_argument("--size", choices=["S", "M", "L"])
args = parser.parse_args(["kale", "--qty", "2"])       # test with a list
args.qty                                               # 2
```

## Subcommands
```python
sub = parser.add_subparsers(dest="command", required=True)
price = sub.add_parser("price")
price.add_argument("grams", type=int)
args = parser.parse_args(["price", "250"])
args.command                                           # 'price'
```

## A CLI's main()
```python
def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)   # None reads sys.argv[1:]
    ...
    return 0                                 # exit code: 0 means success

if __name__ == "__main__":
    raise SystemExit(main())
```

Bad input makes argparse print usage to stderr and raise `SystemExit(2)`.

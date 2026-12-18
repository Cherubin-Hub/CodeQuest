## Reading a traceback
- Start at the **bottom**: the exception type and message.
- The frame just above it is where the error happened.
- Going up shows the callers, back to `<module>` (top-level code).

## The traceback module
```python
import traceback

try:
    run_report()
except ValueError as err:
    frames = traceback.extract_tb(err.__traceback__)
    print([f.name for f in frames])          # top to bottom
    print(frames[-1].name, frames[-1].lineno)
    print(traceback.format_exception_only(err)[-1].strip())
    print(traceback.format_exc())            # the full traceback text
```

## Logging setup
```python
import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(name)s: %(message)s",
    stream=sys.stdout,
)
log = logging.getLogger("shop.orders")
```

## Levels (lowest to highest)
| Level | For |
|---|---|
| `log.debug()` | details while hunting a bug |
| `log.info()` | normal events |
| `log.warning()` | odd, but handled |
| `log.error()` | an operation failed |
| `log.critical()` | the program is in trouble |

Only messages at or above `level` are shown.

## Placeholders
```python
log.info("Sold %d %s", 3, "mugs")
log.warning("Stock at %.1f%%", 4.5)
```

## Custom exceptions
```python
class ShopError(Exception):
    """Base class for shop problems."""

class OutOfStockError(ShopError):
    def __init__(self, item: str) -> None:
        super().__init__(f"{item} is out of stock")
        self.item = item

try:
    ...
except ShopError as err:                  # catches every subclass
    print(type(err).__name__, err)
```

## Chaining
```python
try:
    price = prices[item]
except KeyError as err:
    raise ShopError(f"No price for {item}") from err   # kept in __cause__
```

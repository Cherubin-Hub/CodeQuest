## Composition (has-a)
```python
class Engine:
    def start(self):
        return "vroom"

class Scooter:
    def __init__(self, engine):
        self.engine = engine          # Scooter HAS AN Engine

    def go(self):
        return self.engine.start()    # delegate to the part
```

| Relationship | Use |
|---|---|
| "is a" (Cactus is a Plant) | inheritance |
| "has a" (Bakery has an Oven) | composition |

## Decorators
```python
from functools import wraps

def shout(func):
    @wraps(func)                      # keep func's __name__ and docstring
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        return result.upper()
    return wrapper

@shout                                # same as: greet = shout(greet)
def greet(name):
    return f"hi {name}"
```

## Registering decorator
```python
HANDLERS = []

def handler(func):
    HANDLERS.append(func)
    return func                       # unchanged
```

## Context managers
```python
class Session:
    def __enter__(self):
        print("open")
        return self                   # becomes the "as" name

    def __exit__(self, exc_type, exc, tb):
        print("close")                # runs even after an error
        return False                  # don't swallow errors

from contextlib import contextmanager

@contextmanager
def session():
    print("open")
    try:
        yield "value for as"
    finally:
        print("close")
```

## Strategy
```python
class Sorter:
    def __init__(self, key_func):
        self.key_func = key_func      # swappable behaviour

    def run(self, items):
        return sorted(items, key=self.key_func)

Sorter(len).run(["kiwi", "fig"])      # ['fig', 'kiwi']
```

## Observer
```python
class Feed:
    def __init__(self):
        self.subscribers = []

    def subscribe(self, callback):
        if callback not in self.subscribers:
            self.subscribers.append(callback)

    def publish(self, event):
        for callback in self.subscribers:
            callback(event)
```

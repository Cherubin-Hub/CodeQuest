## Importing
```python
import math                    # math.sqrt(16)
from math import ceil, floor   # ceil(2.1)
import statistics as stats     # stats.mean([2, 4])
```

## math and statistics
```python
math.ceil(4.2)                 # 5
math.floor(4.8)                # 4
math.sqrt(81)                  # 9.0
math.pi                        # 3.141592653589793
stats.mean([4, 5, 3])          # 4
stats.median([3, 9, 4])        # 4
```

## random
```python
import random
random.seed(7)                 # same results every run
random.choice(["a", "b"])      # one item
random.randint(1, 6)           # 1 to 6, both included
random.shuffle(cards)          # in place, returns None
```

## Counter
```python
from collections import Counter
c = Counter(["tea", "mug", "tea"])
c["tea"]                       # 2
c["cup"]                       # 0
c.most_common(1)               # [('tea', 2)]
c["mug"] += 3
```

## defaultdict
```python
from collections import defaultdict
groups = defaultdict(list)
groups["red"].append("apple")  # list created on first use
tally = defaultdict(int)
tally["x"] += 1                # starts at 0
dict(groups)                   # plain dict for printing
```

## Dates
```python
from datetime import date, timedelta
d = date(2026, 3, 10)
d + timedelta(days=21)         # date(2026, 3, 31)
(date(2026, 4, 4) - d).days    # 25
date.fromisoformat("2026-06-01")
d.strftime("%A %d %B %Y")      # 'Tuesday 10 March 2026'
```

| Code | Example |
|---|---|
| `%Y` | 2026 |
| `%m` | 03 |
| `%d` | 10 |
| `%B` | March |
| `%b` | Mar |
| `%A` | Tuesday |

## JSON
```python
import json
text = json.dumps({"ok": True})          # '{"ok": true}'
json.dumps(data, indent=2, sort_keys=True)
data = json.loads('{"crew": ["Ren"]}')   # a dict
```

| Python | JSON |
|---|---|
| `True` / `False` | `true` / `false` |
| `None` | `null` |
| list, tuple | array |
| dict | object |

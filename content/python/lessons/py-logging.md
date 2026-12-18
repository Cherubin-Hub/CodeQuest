---
title: Logging
kind: theory_practice
---
=== theory
`print()` is fine for quick checks, but real programs use **logging**. Every message gets a **level**, and you choose which levels to show, without deleting a single line:

| Level | Use it for |
|---|---|
| `DEBUG` | details you only want while hunting a bug |
| `INFO` | normal events: "order saved" |
| `WARNING` | something odd, but the program copes |
| `ERROR` | an operation failed |
| `CRITICAL` | the whole program is in trouble |

Configure logging once, near the top. Then get a **named logger** for each part of your program:

```python
import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(name)s: %(message)s",
    stream=sys.stdout,
)
log = logging.getLogger("greenhouse.vents")

log.debug("Sensor raw value 512")      # hidden: below INFO
log.info("Opened vent %d", 3)
log.warning("Humidity at %d%%", 91)
```

```
INFO greenhouse.vents: Opened vent 3
WARNING greenhouse.vents: Humidity at 91%
```

Pass values as extra arguments with `%s`/`%d` placeholders instead of an f-string. Logging only builds the text if the message will be shown. Logs normally go to stderr; we send them to `sys.stdout` so they appear in the lesson output. Switch `level=logging.DEBUG` and the hidden details appear.
=== task
The aquarium feeder still uses `print()`. Switch it to logging:

1. Call `logging.basicConfig()` with `level=logging.INFO`, `format="%(levelname)s %(name)s: %(message)s"` and `stream=sys.stdout`.
2. Create `log = logging.getLogger("aquarium.feeder")`.
3. Replace every `print()` in `feed()` with the right level:
   - `debug`: `"Checking <tank>"`
   - `error`: `"Unknown tank <tank>"`
   - `warning`: `"<tank> is low on food (<grams> g left)"`
   - `info`: `"Fed <tank> <grams> g"`

Don't use `print()` anywhere. Expected output:

```
INFO aquarium.feeder: Fed Reef 15 g
WARNING aquarium.feeder: Kelp is low on food (0 g left)
ERROR aquarium.feeder: Unknown tank Moon
INFO aquarium.feeder: Fed Lagoon 12 g
```
=== hint
`log.warning("%s is low on food (%d g left)", tank, tanks[tank])`. The debug line stays hidden at INFO level.
=== starter
import logging
import sys

# Your code here: configure logging and create the logger

tanks = {"Reef": 40, "Kelp": 0, "Lagoon": 12}


def feed(tank: str, grams: int) -> bool:
    print(f"Checking {tank}")
    if tank not in tanks:
        print(f"Unknown tank {tank}")
        return False
    if tanks[tank] < grams:
        print(f"{tank} is low on food ({tanks[tank]} g left)")
        return False
    tanks[tank] -= grams
    print(f"Fed {tank} {grams} g")
    return True


feed("Reef", 15)
feed("Kelp", 5)
feed("Moon", 3)
feed("Lagoon", 12)
=== solution
import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(name)s: %(message)s",
    stream=sys.stdout,
)
log = logging.getLogger("aquarium.feeder")

tanks = {"Reef": 40, "Kelp": 0, "Lagoon": 12}


def feed(tank: str, grams: int) -> bool:
    log.debug("Checking %s", tank)
    if tank not in tanks:
        log.error("Unknown tank %s", tank)
        return False
    if tanks[tank] < grams:
        log.warning("%s is low on food (%d g left)", tank, tanks[tank])
        return False
    tanks[tank] -= grams
    log.info("Fed %s %d g", tank, grams)
    return True


feed("Reef", 15)
feed("Kelp", 5)
feed("Moon", 3)
feed("Lagoon", 12)
=== tests
code | Uses the aquarium.feeder logger | /getLogger\(\s*["']aquarium\.feeder["']\s*\)/
code | Logs the check at DEBUG level | /\.debug\s*\(/
nocode | No print() calls | /\bprint\s*\(/
expr | feed() still returns the right results | feed("Reef", 5) is True and tanks["Reef"] == 20 and feed("Kelp", 1) is False and feed("Nowhere", 1) is False
output | Logs every feeding | INFO aquarium.feeder: Fed Reef 15 g\nWARNING aquarium.feeder: Kelp is low on food (0 g left)\nERROR aquarium.feeder: Unknown tank Moon\nINFO aquarium.feeder: Fed Lagoon 12 g
=== quiz
? Logging is configured with `level=logging.WARNING`. Which of these calls show up?
- Only `log.warning(...)`
+ `log.warning(...)`, `log.error(...)` and `log.critical(...)`
- All of them, including `log.info(...)`
> The level is a minimum. WARNING and everything more serious are shown. DEBUG and INFO are hidden.

? What does this print?
```python
import logging, sys
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s", stream=sys.stdout)
logging.getLogger("trail.gate").info("Opened %s", "north gate")
```
- `Opened north gate`
- `INFO root: Opened north gate`
+ `INFO trail.gate: Opened north gate`
> The format puts the level name, then the logger's name, then the message with `%s` filled in.

? Why write `log.info("Fed %s", tank)` instead of `log.info(f"Fed {tank}")`?
- f-strings don't work inside logging calls
+ Logging only builds the message if it will be shown, and log tools can group messages by their template
- `%s` makes the message print in bold
> Both print the same text. The placeholder style lets logging skip the work for hidden messages.

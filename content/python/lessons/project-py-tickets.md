---
title: Final Project: Ticketing Service
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Expert level**. Pass every requirement and the level is complete!

The science museum's help desk is drowning in sticky notes: broken audio guides, offline tills, typos on the floor maps. You'll build the **Ticketing Service** behind a proper help desk. It validates every ticket, stores tickets in a SQLite database, logs what happens, exports open tickets as JSON, closes a batch of tickets concurrently, and comes with its own test suite.

There are no steps this time: you start from an almost empty editor. The project pulls together the whole Expert level:

- **Type hints**, **dataclasses** and an **Enum** for clean, typed models
- **Custom exceptions** in a small hierarchy, and **logging** with a named logger
- **sqlite3** with `?` placeholders, and **JSON** for tags and exports
- **asyncio** with `gather(..., return_exceptions=True)`
- A **unittest** suite that guards the store

A few tips before you start:

1. **Build from the bottom up.** Status and errors first, then `Ticket`, then the store, then the async part. Run your code after each piece.
2. **Two new SQL bits.** `cursor = conn.execute("INSERT ...", values)` gives the new row's id in `cursor.lastrowid`, and `UPDATE tickets SET status = ? WHERE id = ?` changes a saved row.
3. **Test with fresh stores.** The checker builds its own `TicketStore(sqlite3.connect(":memory:"))`, so keep all state inside the store, not in globals.
=== task
1. **Status**: an `Enum` `Status` with `OPEN = "open"` and `CLOSED = "closed"`.
2. **Errors**: `TicketError(Exception)`, with two subclasses `InvalidTicketError` and `TicketNotFoundError`.
3. **Ticket**: a `@dataclass` with the typed fields `id: int`, `title: str`, `priority: int`, `status: Status` (default `Status.OPEN`) and `tags: list[str]` (default empty list). `__post_init__` raises `InvalidTicketError("title can't be empty")` for an empty or blank title, then `InvalidTicketError("priority must be 1, 2 or 3")` for any other priority. A method `to_dict() -> dict` returns the `asdict()` dict with `status` replaced by its value (`"open"`).
4. **Store**: `logger = logging.getLogger("tickets")` and a class `TicketStore` whose `__init__(self, conn: sqlite3.Connection)` creates the table `tickets (id INTEGER PRIMARY KEY, title TEXT, priority INTEGER, status TEXT, tags TEXT)`, storing `tags` as JSON text. `add(title: str, priority: int, tags: list[str] | None = None) -> Ticket` validates the ticket **before** saving, inserts it, sets its `id` from `lastrowid` (the first ticket gets `1`), logs `created ticket <id>` at INFO level and returns it.
5. **Get and close**: `get(ticket_id: int) -> Ticket` loads a ticket from the database or raises `TicketNotFoundError("ticket <id> not found")`. `close(ticket_id: int) -> Ticket` (missing ids raise the same error) saves the status `"closed"`, logs `closed ticket <id>` at INFO level and returns the updated ticket.
6. **Open tickets**: `open_tickets() -> list[Ticket]` returns the open tickets, sorted by priority, then by id.
7. **Export**: `export_open(store: TicketStore) -> str` returns `json.dumps` of the open tickets' `to_dict()` dicts, in `open_tickets()` order.
8. **Async triage**: `async def resolve(store: TicketStore, ticket_id: int) -> str` gets the ticket, awaits `asyncio.sleep(<its priority>)` seconds, closes it and returns `#<id> closed`. `async def triage(store: TicketStore, ticket_ids: list[int]) -> list[str]` resolves all the ids **concurrently** with `asyncio.gather(..., return_exceptions=True)` and returns one line per id, in the given order: the result, or `skipped: <error message>` for an id that failed.
9. **Tests**: a `TestTicketStore(unittest.TestCase)` with **at least 3** passing test methods, each using a fresh in-memory store.
10. **Run** this exact program below your code:

```python
suite = unittest.TestLoader().loadTestsFromTestCase(TestTicketStore)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Tests passed: {result.wasSuccessful()}")

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(name)s: %(message)s",
    stream=sys.stdout,
)
store = TicketStore(sqlite3.connect(":memory:"))
store.add("Audio guide won't play", 2, ["audio"])
store.add("Gift shop till offline", 1, ["payments"])
store.add("Map has a typo", 3)
try:
    store.add("   ", 2)
except TicketError as err:
    print(f"Error: {err}")
try:
    store.close(42)
except TicketError as err:
    print(f"Error: {err}")
print(export_open(store))


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    for line in await triage(store, [1, 2, 99]):
        print(line)
    print(f"Triage took {loop.time() - start:.1f}s")


asyncio.run(main())
print(f"Still open: {[ticket.title for ticket in store.open_tickets()]}")
```

Expected output:

```
Tests passed: True
INFO tickets: created ticket 1
INFO tickets: created ticket 2
INFO tickets: created ticket 3
Error: title can't be empty
Error: ticket 42 not found
[{"id": 2, "title": "Gift shop till offline", "priority": 1, "status": "open", "tags": ["payments"]}, {"id": 1, "title": "Audio guide won't play", "priority": 2, "status": "open", "tags": ["audio"]}, {"id": 3, "title": "Map has a typo", "priority": 3, "status": "open", "tags": []}]
INFO tickets: closed ticket 2
INFO tickets: closed ticket 1
#1 closed
#2 closed
skipped: ticket 99 not found
Triage took 2.0s
Still open: ['Map has a typo']
```

The two tickets take 1 and 2 seconds, but triage finishes in 2.0 seconds because they run at the same time.
=== hint
Build a throwaway `Ticket(0, title, priority, tags=...)` at the start of `add` so `__post_init__` checks the data before anything touches the database. In `get`, rebuild the ticket with `Status(row[3])` and `json.loads(row[4])`. With `return_exceptions=True`, `gather` puts the exception object in the results list, so `isinstance(r, str)` tells the two apart.
=== starter
# Ticketing Service
import asyncio
import io
import json
import logging
import sqlite3
import sys
import unittest
from dataclasses import asdict, dataclass, field
from enum import Enum

# 1. Status

# 2. Errors

# 3. Ticket

# 4-6. TicketStore

# 7. JSON export

# 8. Async triage

# 9. Tests

# 10. Run the program from the task

=== solution
# Ticketing Service
import asyncio
import io
import json
import logging
import sqlite3
import sys
import unittest
from dataclasses import asdict, dataclass, field
from enum import Enum


# 1. Status
class Status(Enum):
    OPEN = "open"
    CLOSED = "closed"


# 2. Errors
class TicketError(Exception):
    """Base class for every ticketing problem."""


class InvalidTicketError(TicketError):
    """The ticket's data breaks a rule."""


class TicketNotFoundError(TicketError):
    """No ticket has that id."""


# 3. Ticket
@dataclass
class Ticket:
    id: int
    title: str
    priority: int
    status: Status = Status.OPEN
    tags: list[str] = field(default_factory=list)

    def __post_init__(self) -> None:
        if not self.title.strip():
            raise InvalidTicketError("title can't be empty")
        if self.priority not in (1, 2, 3):
            raise InvalidTicketError("priority must be 1, 2 or 3")

    def to_dict(self) -> dict:
        data = asdict(self)
        data["status"] = self.status.value
        return data


# 4-6. TicketStore
logger = logging.getLogger("tickets")


class TicketStore:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn
        self.conn.execute(
            "CREATE TABLE IF NOT EXISTS tickets "
            "(id INTEGER PRIMARY KEY, title TEXT, priority INTEGER, status TEXT, tags TEXT)"
        )

    def add(self, title: str, priority: int, tags: list[str] | None = None) -> Ticket:
        ticket = Ticket(0, title, priority, tags=list(tags or []))
        cursor = self.conn.execute(
            "INSERT INTO tickets (title, priority, status, tags) VALUES (?, ?, ?, ?)",
            (ticket.title, ticket.priority, ticket.status.value, json.dumps(ticket.tags)),
        )
        self.conn.commit()
        ticket.id = cursor.lastrowid
        logger.info("created ticket %d", ticket.id)
        return ticket

    def get(self, ticket_id: int) -> Ticket:
        row = self.conn.execute(
            "SELECT id, title, priority, status, tags FROM tickets WHERE id = ?",
            (ticket_id,),
        ).fetchone()
        if row is None:
            raise TicketNotFoundError(f"ticket {ticket_id} not found")
        return Ticket(row[0], row[1], row[2], Status(row[3]), json.loads(row[4]))

    def close(self, ticket_id: int) -> Ticket:
        ticket = self.get(ticket_id)
        self.conn.execute(
            "UPDATE tickets SET status = ? WHERE id = ?",
            (Status.CLOSED.value, ticket_id),
        )
        self.conn.commit()
        ticket.status = Status.CLOSED
        logger.info("closed ticket %d", ticket_id)
        return ticket

    def open_tickets(self) -> list[Ticket]:
        rows = self.conn.execute(
            "SELECT id FROM tickets WHERE status = ? ORDER BY priority, id",
            (Status.OPEN.value,),
        ).fetchall()
        return [self.get(row[0]) for row in rows]


# 7. JSON export
def export_open(store: TicketStore) -> str:
    return json.dumps([ticket.to_dict() for ticket in store.open_tickets()])


# 8. Async triage
async def resolve(store: TicketStore, ticket_id: int) -> str:
    ticket = store.get(ticket_id)
    await asyncio.sleep(ticket.priority)
    store.close(ticket_id)
    return f"#{ticket_id} closed"


async def triage(store: TicketStore, ticket_ids: list[int]) -> list[str]:
    results = await asyncio.gather(
        *(resolve(store, ticket_id) for ticket_id in ticket_ids),
        return_exceptions=True,
    )
    return [r if isinstance(r, str) else f"skipped: {r}" for r in results]


# 9. Tests
class TestTicketStore(unittest.TestCase):
    def setUp(self) -> None:
        self.store = TicketStore(sqlite3.connect(":memory:"))

    def test_add_assigns_ids(self) -> None:
        self.assertEqual(self.store.add("Fog machine leaks", 2).id, 1)
        self.assertEqual(self.store.add("Ticket scanner beeps", 1).id, 2)

    def test_missing_ticket_raises(self) -> None:
        with self.assertRaises(TicketNotFoundError):
            self.store.get(7)

    def test_close_updates_status(self) -> None:
        self.store.add("Elevator music stuck", 3)
        self.store.close(1)
        self.assertEqual(self.store.get(1).status, Status.CLOSED)

    def test_bad_priority_rejected(self) -> None:
        with self.assertRaises(InvalidTicketError):
            self.store.add("Too urgent", 5)


suite = unittest.TestLoader().loadTestsFromTestCase(TestTicketStore)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print(f"Tests passed: {result.wasSuccessful()}")


# 10. Run the service
logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(name)s: %(message)s",
    stream=sys.stdout,
)
store = TicketStore(sqlite3.connect(":memory:"))
store.add("Audio guide won't play", 2, ["audio"])
store.add("Gift shop till offline", 1, ["payments"])
store.add("Map has a typo", 3)
try:
    store.add("   ", 2)
except TicketError as err:
    print(f"Error: {err}")
try:
    store.close(42)
except TicketError as err:
    print(f"Error: {err}")
print(export_open(store))


async def main() -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    for line in await triage(store, [1, 2, 99]):
        print(line)
    print(f"Triage took {loop.time() - start:.1f}s")


asyncio.run(main())
print(f"Still open: {[ticket.title for ticket in store.open_tickets()]}")
=== tests
expr | Status and the error classes are defined | Status.OPEN.value == "open" and Status.CLOSED.value == "closed" and issubclass(InvalidTicketError, TicketError) and issubclass(TicketNotFoundError, TicketError) and issubclass(TicketError, Exception)
expr | Ticket validates its title and priority | (lambda t: t.assertRaisesRegex(InvalidTicketError, "title can't be empty", Ticket, 1, "  ", 2) is None and t.assertRaisesRegex(InvalidTicketError, r"priority must be 1, 2 or 3", Ticket, 1, "Leak", 0) is None and Ticket(4, "Leak", 3).status is Status.OPEN and Ticket(4, "Leak", 3).tags == [])(__import__("unittest").TestCase())
expr | to_dict() gives plain JSON-ready values | Ticket(7, "Lift stuck", 1, tags=["lift"]).to_dict() == {"id": 7, "title": "Lift stuck", "priority": 1, "status": "open", "tags": ["lift"]}
expr | add() saves tickets with new ids and get() loads them back | (lambda s: s.add("Door squeaks", 3).id == 1 and s.add("Lights out", 1, ["power", "hall"]).id == 2 and s.get(2) == Ticket(2, "Lights out", 1, Status.OPEN, ["power", "hall"]) and s.conn.execute("SELECT COUNT(*) FROM tickets").fetchone()[0] == 2)(TicketStore(__import__("sqlite3").connect(":memory:")))
expr | add() rejects bad tickets before saving them | (lambda s, t: t.assertRaises(InvalidTicketError, s.add, "Too loud", 9) is None and s.conn.execute("SELECT COUNT(*) FROM tickets").fetchone()[0] == 0)(TicketStore(__import__("sqlite3").connect(":memory:")), __import__("unittest").TestCase())
expr | close() saves the new status, missing ids raise TicketNotFoundError | (lambda s, t: (s.add("Fan rattles", 2), s.close(1).status is Status.CLOSED and s.get(1).status is Status.CLOSED)[1] and t.assertRaisesRegex(TicketNotFoundError, "ticket 5 not found", s.get, 5) is None and t.assertRaisesRegex(TicketNotFoundError, "ticket 6 not found", s.close, 6) is None)(TicketStore(__import__("sqlite3").connect(":memory:")), __import__("unittest").TestCase())
expr | open_tickets() and export_open() list open tickets by priority, then id | (lambda s: (s.add("Low", 3), s.add("High", 1), s.add("Mid", 2), s.add("High again", 1), s.close(2), [x.title for x in s.open_tickets()])[-1] == ["High again", "Mid", "Low"] and [d["id"] for d in __import__("json").loads(export_open(s))] == [4, 3, 1])(TicketStore(__import__("sqlite3").connect(":memory:")))
expr | triage() closes tickets concurrently and skips missing ones | (lambda s: (s.add("X", 1), s.add("Y", 2), __import__("asyncio").run(triage(s, [2, 7, 1])))[-1] == ["#2 closed", "skipped: ticket 7 not found", "#1 closed"] and s.open_tickets() == [])(TicketStore(__import__("sqlite3").connect(":memory:")))
expr | TestTicketStore has at least 3 passing tests | (lambda r: r.testsRun >= 3 and r.wasSuccessful())(__import__("unittest").TextTestRunner(stream=__import__("io").StringIO(), verbosity=0).run(__import__("unittest").TestLoader().loadTestsFromTestCase(TestTicketStore)))
output | Prints the full help desk run | Tests passed: True\nINFO tickets: created ticket 1\nINFO tickets: created ticket 2\nINFO tickets: created ticket 3\nError: title can't be empty\nError: ticket 42 not found\n[{"id": 2, "title": "Gift shop till offline", "priority": 1, "status": "open", "tags": ["payments"]}, {"id": 1, "title": "Audio guide won't play", "priority": 2, "status": "open", "tags": ["audio"]}, {"id": 3, "title": "Map has a typo", "priority": 3, "status": "open", "tags": []}]\nINFO tickets: closed ticket 2\nINFO tickets: closed ticket 1\n#1 closed\n#2 closed\nskipped: ticket 99 not found\nTriage took 2.0s\nStill open: ['Map has a typo']

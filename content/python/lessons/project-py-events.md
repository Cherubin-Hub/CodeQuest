---
title: Final Project: Event Planner
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Intermediate level**. Pass every requirement and the level is complete!

The community centre runs pottery classes, jazz nights, yoga mornings and a board game cafe. Their events live in a JSON file and the sign-up sheet arrives as a CSV export. Sign-ups pile up with duplicates, typos and full rooms, so they've asked you to build an **Event Planner** that sorts it all out and saves a report.

There are no steps this time: you start from an almost empty editor. The project pulls together the whole Intermediate level:

- **Files**: JSON and CSV in, JSON out
- **Dicts and sets** to look up events and track who's coming
- **Comprehensions** to build lists and dicts in one line
- **Error handling**: raise `ValueError` for bad sign-ups, catch it and keep going
- **Higher-order functions**: `sorted()` and `.sort()` with `key=` functions
- **Modules**: `csv`, `json` and `datetime`

A few tips:

1. **Build one function at a time** and run your code after each one. The checker calls your functions with events it made up, so don't hard-code anything from the files.
2. **Dates:** `date.fromisoformat("2027-03-05")` turns the text from the file into a `date`, and `date + timedelta(days=6)` moves forward. Dates compare with `<=` like numbers.
3. **Sets don't keep an order.** Use `sorted()` whenever you print or return names.
=== task
`events.json` holds a list of events:

```
[
  {"id": "E1", "title": "Jazz Night", "date": "2027-03-05", "capacity": 3, "tags": ["music", "evening"]},
  {"id": "E2", "title": "Pottery Class", "date": "2027-03-02", "capacity": 2, "tags": ["craft"]},
  {"id": "E3", "title": "Board Game Cafe", "date": "2027-03-09", "capacity": 4, "tags": ["games", "evening"]},
  {"id": "E4", "title": "Morning Yoga", "date": "2027-03-02", "capacity": 5, "tags": ["fitness"]}
]
```

`signups.csv` has a header `name,event_id` and 13 rows (one of them, ` Dev , E4 `, has stray spaces).

Build the following:

1. `load_events(filename)`: read the JSON file and return a dict of event `id` to the event dict, in file order.
2. `load_signups(filename)`: read the CSV with `csv.DictReader` and return a list of `(name, event_id)` tuples, with spaces stripped from both values.
3. `register(events, attendees, name, event_id)`: `attendees` is a dict of event id to a **set** of names. Check in this order and raise `ValueError` with these exact messages:
   - the event id isn't in `events`: `Unknown event <event_id>`
   - the name is already in that event's set: `<name> is already registered for <title>`
   - the set already holds `capacity` names: `<title> is full`
   Otherwise add the name to the set.
4. `process_signups(events, signups)`: start with an empty set for **every** event, register each sign-up in order, and return a tuple `(attendees, errors)`, where `errors` is the list of error messages.
5. `week_schedule(events, start)`: `start` is a date string like `"2027-03-01"`. Return the titles of the events from `start` up to and including 6 days later, sorted by date, then by title.
6. `titles_with_tag(events, tag)`: return the titles of the events with that tag, sorted alphabetically.
7. `shared_attendees(attendees, first_id, second_id)`: return the sorted list of names signed up for both events.
8. `save_report(filename, events, attendees)`: write a JSON file (with `indent=2`) that maps each event id to `{"title": <title>, "attending": <count>, "spots_left": <capacity - count>}`.
9. Below your functions, run this exact program:

```python
events = load_events("events.json")
signups = load_signups("signups.csv")
attendees, errors = process_signups(events, signups)

print(f"Loaded {len(events)} events and {len(signups)} sign-ups")
for event_id, names in attendees.items():
    print(f"{events[event_id]['title']}: {', '.join(sorted(names))}")
print(f"{len(errors)} problems:")
for error in errors:
    print(f"- {error}")
print("Week of 2027-03-01:", week_schedule(events, "2027-03-01"))
print("Evening events:", titles_with_tag(events, "evening"))
print("Jazz and games:", shared_attendees(attendees, "E1", "E3"))
save_report("report.json", events, attendees)
print("Report saved")
```

Expected output:

```
Loaded 4 events and 13 sign-ups
Jazz Night: Ava, Ben, Finn
Pottery Class: Ben, Cleo
Board Game Cafe: Ava, Ben, Cleo
Morning Yoga: Dev
4 problems:
- Pottery Class is full
- Ava is already registered for Jazz Night
- Unknown event E9
- Jazz Night is full
Week of 2027-03-01: ['Morning Yoga', 'Pottery Class', 'Jazz Night']
Evening events: ['Board Game Cafe', 'Jazz Night']
Jazz and games: ['Ava', 'Ben']
Report saved
```
=== hint
- `load_events` is one dict comprehension: `{event["id"]: event for event in ...}`.
- `process_signups` starts with `{event_id: set() for event_id in events}` and uses `try` / `except ValueError as error` around `register()`, appending `str(error)`.
- `week_schedule`: compare `first <= date.fromisoformat(event["date"]) <= last`, then sort with `key=lambda event: (event["date"], event["title"])`. ISO date strings sort in date order.
- `shared_attendees` is a set intersection with `&`.
=== setup
import json as _json
from pathlib import Path as _Path
_Path("events.json").write_text(_json.dumps([
    {"id": "E1", "title": "Jazz Night", "date": "2027-03-05", "capacity": 3, "tags": ["music", "evening"]},
    {"id": "E2", "title": "Pottery Class", "date": "2027-03-02", "capacity": 2, "tags": ["craft"]},
    {"id": "E3", "title": "Board Game Cafe", "date": "2027-03-09", "capacity": 4, "tags": ["games", "evening"]},
    {"id": "E4", "title": "Morning Yoga", "date": "2027-03-02", "capacity": 5, "tags": ["fitness"]},
], indent=2))
_Path("signups.csv").write_text(
    "name,event_id\n"
    "Ava,E1\n"
    "Ben,E2\n"
    "Cleo,E2\n"
    "Dev,E2\n"
    "Ava,E1\n"
    "Eli,E9\n"
    "Ben,E1\n"
    "Cleo,E3\n"
    "Ava,E3\n"
    "Finn,E1\n"
    "Gus,E1\n"
    " Dev , E4 \n"
    "Ben,E3\n"
)
del _json, _Path
=== starter
# Event Planner
import csv
import json
from datetime import date, timedelta

# 1. load_events(filename)

# 2. load_signups(filename)

# 3. register(events, attendees, name, event_id)

# 4. process_signups(events, signups)

# 5. week_schedule(events, start)

# 6. titles_with_tag(events, tag)

# 7. shared_attendees(attendees, first_id, second_id)

# 8. save_report(filename, events, attendees)

# 9. Run the program from the task

=== solution
# Event Planner
import csv
import json
from datetime import date, timedelta


def load_events(filename):
    with open(filename) as f:
        events = json.load(f)
    return {event["id"]: event for event in events}


def load_signups(filename):
    with open(filename, newline="") as f:
        return [
            (row["name"].strip(), row["event_id"].strip())
            for row in csv.DictReader(f)
        ]


def register(events, attendees, name, event_id):
    if event_id not in events:
        raise ValueError(f"Unknown event {event_id}")
    event = events[event_id]
    going = attendees[event_id]
    if name in going:
        raise ValueError(f"{name} is already registered for {event['title']}")
    if len(going) >= event["capacity"]:
        raise ValueError(f"{event['title']} is full")
    going.add(name)


def process_signups(events, signups):
    attendees = {event_id: set() for event_id in events}
    errors = []
    for name, event_id in signups:
        try:
            register(events, attendees, name, event_id)
        except ValueError as error:
            errors.append(str(error))
    return attendees, errors


def week_schedule(events, start):
    first = date.fromisoformat(start)
    last = first + timedelta(days=6)
    in_week = [
        event
        for event in events.values()
        if first <= date.fromisoformat(event["date"]) <= last
    ]
    in_week.sort(key=lambda event: (event["date"], event["title"]))
    return [event["title"] for event in in_week]


def titles_with_tag(events, tag):
    return sorted(event["title"] for event in events.values() if tag in event["tags"])


def shared_attendees(attendees, first_id, second_id):
    return sorted(attendees[first_id] & attendees[second_id])


def save_report(filename, events, attendees):
    report = {
        event_id: {
            "title": event["title"],
            "attending": len(attendees[event_id]),
            "spots_left": event["capacity"] - len(attendees[event_id]),
        }
        for event_id, event in events.items()
    }
    with open(filename, "w") as f:
        json.dump(report, f, indent=2)


events = load_events("events.json")
signups = load_signups("signups.csv")
attendees, errors = process_signups(events, signups)

print(f"Loaded {len(events)} events and {len(signups)} sign-ups")
for event_id, names in attendees.items():
    print(f"{events[event_id]['title']}: {', '.join(sorted(names))}")
print(f"{len(errors)} problems:")
for error in errors:
    print(f"- {error}")
print("Week of 2027-03-01:", week_schedule(events, "2027-03-01"))
print("Evening events:", titles_with_tag(events, "evening"))
print("Jazz and games:", shared_attendees(attendees, "E1", "E3"))
save_report("report.json", events, attendees)
print("Report saved")
=== tests
output | Prints the full planner output | Loaded 4 events and 13 sign-ups\nJazz Night: Ava, Ben, Finn\nPottery Class: Ben, Cleo\nBoard Game Cafe: Ava, Ben, Cleo\nMorning Yoga: Dev\n4 problems:\n- Pottery Class is full\n- Ava is already registered for Jazz Night\n- Unknown event E9\n- Jazz Night is full\nWeek of 2027-03-01: ['Morning Yoga', 'Pottery Class', 'Jazz Night']\nEvening events: ['Board Game Cafe', 'Jazz Night']\nJazz and games: ['Ava', 'Ben']\nReport saved
expr | load_events() maps ids to events for any file | (__import__("pathlib").Path("club.json").write_text('[{"id": "Q1", "title": "Quiz", "date": "2027-05-10", "capacity": 1, "tags": []}, {"id": "Q3", "title": "Choir", "date": "2027-05-12", "capacity": 2, "tags": ["music"]}]'), load_events("club.json"))[1] == {"Q1": {"id": "Q1", "title": "Quiz", "date": "2027-05-10", "capacity": 1, "tags": []}, "Q3": {"id": "Q3", "title": "Choir", "date": "2027-05-12", "capacity": 2, "tags": ["music"]}}
expr | load_signups() reads the CSV into stripped tuples | (__import__("pathlib").Path("sheet.csv").write_text("name,event_id\nAmy,Q1\n Bo ,  Q3\n"), load_signups("sheet.csv"))[1] == [("Amy", "Q1"), ("Bo", "Q3")]
expr | register() adds names and raises the right errors in order | (lambda ev, at: (register(ev, at, "Amy", "Q1"), all(__import__("unittest").TestCase().assertRaisesRegex(ValueError, "^" + msg + "$", register, ev, at, who, eid) is None for who, eid, msg in [("Bo", "Q1", "Quiz is full"), ("Amy", "Q1", "Amy is already registered for Quiz"), ("Cy", "Q7", "Unknown event Q7")]) and at == {"Q1": {"Amy"}, "Q3": set()})[1])({"Q1": {"id": "Q1", "title": "Quiz", "date": "2027-05-10", "capacity": 1, "tags": []}, "Q3": {"id": "Q3", "title": "Choir", "date": "2027-05-12", "capacity": 2, "tags": []}}, {"Q1": set(), "Q3": set()})
expr | process_signups() gives every event a set and collects errors | process_signups({"Q1": {"id": "Q1", "title": "Quiz", "date": "2027-05-10", "capacity": 1, "tags": []}, "Q3": {"id": "Q3", "title": "Choir", "date": "2027-05-12", "capacity": 2, "tags": []}}, [("Amy", "Q1"), ("Amy", "Q1"), ("Bo", "Q2")]) == ({"Q1": {"Amy"}, "Q3": set()}, ["Amy is already registered for Quiz", "Unknown event Q2"])
expr | week_schedule() keeps 7 days and sorts by date, then title | week_schedule({"A": {"title": "Zumba", "date": "2027-05-10", "tags": []}, "B": {"title": "Art", "date": "2027-05-16", "tags": []}, "C": {"title": "Bingo", "date": "2027-05-17", "tags": []}, "D": {"title": "Darts", "date": "2027-05-09", "tags": []}, "E": {"title": "Yarn", "date": "2027-05-10", "tags": []}}, "2027-05-10") == ["Yarn", "Zumba", "Art"]
expr | titles_with_tag() returns sorted matching titles | titles_with_tag({"A": {"title": "Zumba", "tags": ["fitness"]}, "B": {"title": "Archery", "tags": ["fitness", "outdoor"]}, "C": {"title": "Chess", "tags": ["games"]}}, "fitness") == ["Archery", "Zumba"] and titles_with_tag({"C": {"title": "Chess", "tags": ["games"]}}, "music") == []
expr | shared_attendees() returns the sorted names in both events | shared_attendees({"A": {"Kim", "Lou", "Max"}, "B": {"Max", "Ned", "Kim"}}, "A", "B") == ["Kim", "Max"]
expr | report.json holds the counts and spots left | __import__("json").loads(open("report.json").read()) == {"E1": {"title": "Jazz Night", "attending": 3, "spots_left": 0}, "E2": {"title": "Pottery Class", "attending": 2, "spots_left": 0}, "E3": {"title": "Board Game Cafe", "attending": 3, "spots_left": 1}, "E4": {"title": "Morning Yoga", "attending": 1, "spots_left": 4}}
code | Uses a set intersection | /&\s*\w|\.intersection\s*\(/

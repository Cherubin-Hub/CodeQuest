---
title: The Observer Pattern
kind: theory_practice
---
=== theory
When something happens, several parts of a program often want to know: a new high score should update the screen, save to a file and maybe unlock a badge. The **observer pattern** keeps the thing that changes (the *publisher*) from knowing about all of them. Instead, interested parts **subscribe**, and the publisher just notifies whoever is on its list.

```python
class Arcade:
    def __init__(self):
        self.listeners = []

    def subscribe(self, callback):
        self.listeners.append(callback)

    def new_score(self, player, points):
        for callback in self.listeners:
            callback(player, points)

def screen(player, points):
    print(f"NEW SCORE {player} {points}")

def badge(player, points):
    if points >= 1000:
        print(f"{player} earned the Gold badge")

arcade = Arcade()
arcade.subscribe(screen)
arcade.subscribe(badge)
arcade.new_score("Kit", 1250)
```

```
NEW SCORE Kit 1250
Kit earned the Gold badge
```

To add a new reaction, you write a new subscriber and subscribe it. The `Arcade` class never changes. Subscribers can be functions, lambdas or bound methods like `some_list.append`.
=== task
Build a `WeatherStation` that publishes temperature readings to its subscribers.

1. `__init__(self)` creates an empty list `subscribers`.
2. `subscribe(self, callback)` adds `callback`, but only if it isn't subscribed already.
3. `unsubscribe(self, callback)` removes `callback` if it's subscribed (no error otherwise).
4. `publish(self, temp)` calls every subscriber with `temp`, in the order they subscribed.

The subscribers `display` and `frost_alarm` and the list `history` are in the starter. Run the program at the bottom of the starter.

Expected output:

```
Display: 4 C
Display: -2 C
Frost alarm! -2 C
Frost alarm! -5 C
History: [4, -2, -5]
```
=== hint
Use `if callback not in self.subscribers:` before appending, and the same check before removing.
=== starter
def display(temp):
    print(f"Display: {temp} C")


def frost_alarm(temp):
    if temp <= 0:
        print(f"Frost alarm! {temp} C")


history = []


# Write the WeatherStation class here


# The program (uncomment it when your code is ready)
# station = WeatherStation()
# station.subscribe(display)
# station.subscribe(frost_alarm)
# station.subscribe(history.append)
# station.subscribe(display)
# station.publish(4)
# station.publish(-2)
# station.unsubscribe(display)
# station.publish(-5)
# print(f"History: {history}")
=== solution
def display(temp):
    print(f"Display: {temp} C")


def frost_alarm(temp):
    if temp <= 0:
        print(f"Frost alarm! {temp} C")


history = []


class WeatherStation:
    def __init__(self):
        self.subscribers = []

    def subscribe(self, callback):
        if callback not in self.subscribers:
            self.subscribers.append(callback)

    def unsubscribe(self, callback):
        if callback in self.subscribers:
            self.subscribers.remove(callback)

    def publish(self, temp):
        for callback in self.subscribers:
            callback(temp)


station = WeatherStation()
station.subscribe(display)
station.subscribe(frost_alarm)
station.subscribe(history.append)
station.subscribe(display)
station.publish(4)
station.publish(-2)
station.unsubscribe(display)
station.publish(-5)
print(f"History: {history}")
=== tests
output | Notifies the subscribers in order | Display: 4 C\nDisplay: -2 C\nFrost alarm! -2 C\nFrost alarm! -5 C\nHistory: [4, -2, -5]
expr | publish() calls every subscriber in order | (lambda s, seen: (s.subscribe(lambda t: seen.append(("a", t))), s.subscribe(lambda t: seen.append(("b", t))), s.publish(9), seen)[-1] == [("a", 9), ("b", 9)])(WeatherStation(), [])
expr | Subscribing twice still notifies once | (lambda s, seen: (s.subscribe(seen.append), s.subscribe(seen.append), s.publish(7), seen)[-1] == [7])(WeatherStation(), [])
expr | Unsubscribed callbacks are not called, and unknown ones don't crash | (lambda s, seen: (s.subscribe(seen.append), s.unsubscribe(seen.append), s.unsubscribe(print), s.publish(3), seen)[-1] == [])(WeatherStation(), [])
code | Defines subscribe() | /def\s+subscribe\s*\(\s*self\s*,/
=== quiz
? In the observer pattern, what does the publisher know about its subscribers?
- Each subscriber's class, so it can call the right method
+ Only that they can be called with the event's data
- Nothing at all: subscribers read the publisher's state themselves
> The publisher keeps a list of callbacks and calls each one. It doesn't care what they do.

? What does this print?
```python
class Bell:
    def __init__(self):
        self.fans = []
    def ring(self, n):
        for fan in self.fans:
            fan(n)

log = []
bell = Bell()
bell.fans.append(log.append)
bell.fans.append(lambda n: log.append(n * 10))
bell.ring(2)
print(log)
```
- `[2]`
- `[20, 2]`
+ `[2, 20]`
> Subscribers are called in the order they were added: first `log.append(2)`, then `log.append(20)`.

? A music festival app must also send a text message when a set starts. With the observer pattern, what changes?
- The publisher class gets a new `if` branch for texts
+ You write a new subscriber and subscribe it; the publisher stays the same
- Every existing subscriber must be rewritten
> New reactions plug in as new subscribers. That's the whole point of the pattern.

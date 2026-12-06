---
title: Challenge: Support Ticket ORM Queries
kind: mastery
xp: 25
gems: 5
---
=== theory
Build an `Agent` + `Ticket` relational model in `models.py` and query active high-priority tickets cleanly.
=== task
In `models.py`:
1. `Agent(models.Model)` with `name = models.CharField(max_length=60)`.
2. `Ticket(models.Model)` with `title = models.CharField(max_length=120)`, `priority = models.IntegerField(default=1)`, `open = models.BooleanField(default=True)`, and `agent = models.ForeignKey(Agent, on_delete=models.CASCADE)`.
3. Seed `sam = Agent.objects.create(name="Sam")` and 3 tickets (2 open with priorities `3` and `2`, 1 closed with priority `5`).
4. Set `urgent_open = Ticket.objects.filter(open=True, priority__gte=2).order_by("-priority")`.
=== hint
Chain `.filter(open=True, priority__gte=2).order_by("-priority")` directly!
=== starter
==> models.py <==
from django.db import models

# Define Agent and Ticket, seed records, and compute urgent_open
urgent_open = []
=== solution
==> models.py <==
from django.db import models

class Agent(models.Model):
    name = models.CharField(max_length=60)

class Ticket(models.Model):
    title = models.CharField(max_length=120)
    priority = models.IntegerField(default=1)
    open = models.BooleanField(default=True)
    agent = models.ForeignKey(Agent, on_delete=models.CASCADE)

sam = Agent.objects.create(name="Sam")
Ticket.objects.create(title="Slow checkout", priority=3, open=True, agent=sam)
Ticket.objects.create(title="Typo in footer", priority=2, open=True, agent=sam)
Ticket.objects.create(title="Legacy SSL", priority=5, open=False, agent=sam)
urgent_open = Ticket.objects.filter(open=True, priority__gte=2).order_by("-priority")
=== tests
expr | Urgent open excludes closed ticket and sorts priority 3 before 2 | urgent_open.count() == 2 and [t.priority for t in urgent_open] == [3, 2] and urgent_open.first().agent.name == "Sam"

---
title: Creating & Listing With .objects
kind: theory_practice
xp: 10
---
=== theory
Every `models.Model` gets a `Model.objects` manager automatically:
- `Article.objects.create(title="Hello")` saves a new row immediately with an auto-incrementing `id` (`pk`)
- `Article.objects.all()` fetches all rows
- `Article.objects.count()` counts rows
=== task
In `models.py`, define `Task(models.Model)` with `title = models.CharField(max_length=100)` and `done = models.BooleanField(default=False)`.
Then create 2 tasks via `Task.objects.create(...)` (`"Setup"` and `"Test"`, with `"Setup"` having `done=True`), and print `"Total: " + str(Task.objects.count())`.
=== hint
Notice `Task.objects.create(title="Setup", done=True)` sets `id = 1` automatically!
=== starter
==> models.py <==
from django.db import models

class Task(models.Model):
    title = models.CharField(max_length=100)
    done = models.BooleanField(default=False)

# Create Setup (done=True) and Test, then print Total: N
=== solution
==> models.py <==
from django.db import models

class Task(models.Model):
    title = models.CharField(max_length=100)
    done = models.BooleanField(default=False)

Task.objects.create(title="Setup", done=True)
Task.objects.create(title="Test")
print("Total:", Task.objects.count())
=== tests
output | Prints Total: 2 | Total: 2
expr | Seeded tasks exist in Task.objects | Task.objects.count() == 2 and Task.objects.first().id == 1 and Task.objects.first().done is True

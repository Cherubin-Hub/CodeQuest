---
title: Defining Django Models
kind: theory_practice
xp: 10
---
=== theory
Django models are Python classes subclassing `models.Model` (`from django.db import models`) where each attribute describes a database column (`CharField`, `IntegerField`, `BooleanField`, `TextField`).
=== task
In `models.py`, define `class Book(models.Model)` with:
1. `title = models.CharField(max_length=120)`
2. `pages = models.IntegerField(default=100)`
3. `published = models.BooleanField(default=True)`
4. `__str__(self)` returning `f"{self.title} ({self.pages}p)"`
=== hint
Subclass `models.Model` and declare class attributes directly (`title = models.CharField(...)`).
=== starter
==> models.py <==
from django.db import models

# Define class Book(models.Model)
=== solution
==> models.py <==
from django.db import models

class Book(models.Model):
    title = models.CharField(max_length=120)
    pages = models.IntegerField(default=100)
    published = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.title} ({self.pages}p)"
=== tests
expr | Book creates instance with defaults and custom __str__ | str(Book.objects.create(title="Two Scoops")) == "Two Scoops (100p)" and Book.objects.count() == 1
code | Subclasses models.Model | /class\s+Book\s*\(\s*models\.Model\s*\)/

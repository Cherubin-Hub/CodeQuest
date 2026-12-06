---
title: get(), order_by() & Updating Rows
kind: theory_practice
xp: 10
---
=== theory
Fetch a single record with `.get(pk=...)`, sort results with `.order_by("-score")`, and update or remove records via `.save()` / `.delete()`:
```python
item = Score.objects.get(id=1)
item.points = 99
item.save()
```
=== task
Given 3 `Post` rows:
1. Fetch the post with `id=2`, update its `views` to `500`, and call `.save()`.
2. Store `ranked = Post.objects.order_by("-views")` (highest views first).
3. Verify `Post.objects.get(id=2).views == 500` and `ranked.first().id == 2`.
=== hint
Prefix a field name with `"-"` in `.order_by("-views")` for descending order!
=== starter
==> models.py <==
from django.db import models

class Post(models.Model):
    title = models.CharField(max_length=100)
    views = models.IntegerField(default=0)

Post.objects.create(title="Intro", views=120)
Post.objects.create(title="Signals", views=90)
Post.objects.create(title="Forms", views=210)

# Update Post id=2 views to 500, save(), and order_by("-views") into ranked
ranked = Post.objects.all()
=== solution
==> models.py <==
from django.db import models

class Post(models.Model):
    title = models.CharField(max_length=100)
    views = models.IntegerField(default=0)

Post.objects.create(title="Intro", views=120)
Post.objects.create(title="Signals", views=90)
Post.objects.create(title="Forms", views=210)

target = Post.objects.get(id=2)
target.views = 500
target.save()
ranked = Post.objects.order_by("-views")
=== tests
expr | Post 2 views updated to 500 and ranked puts it first | Post.objects.get(id=2).views == 500 and ranked.first().id == 2 and [p.views for p in ranked] == [500, 210, 120]

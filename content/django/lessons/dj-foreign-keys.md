---
title: Model Relationships (ForeignKey)
kind: theory_practice
xp: 10
---
=== theory
Link models in a one-to-many relationship using `models.ForeignKey(ParentModel, on_delete=models.CASCADE)`:
```python
class Comment(models.Model):
    article = models.ForeignKey(Article, on_delete=models.CASCADE)
    body = models.TextField()
```
Filter related rows cleanly via `Comment.objects.filter(article=article)` or `article_id=1`.
=== task
1. Define `Author(models.Model)` with `name = models.CharField(max_length=80)`.
2. Define `Course(models.Model)` with `title = models.CharField(max_length=120)` and `author = models.ForeignKey(Author, on_delete=models.CASCADE)`.
3. Create `ada = Author.objects.create(name="Ada")`, create two courses authored by `ada`, and store `ada_courses = Course.objects.filter(author=ada)`.
=== hint
Pass `author=ada` into `Course.objects.create(title=..., author=ada)`.
=== starter
==> models.py <==
from django.db import models

class Author(models.Model):
    name = models.CharField(max_length=80)

# Define Course with ForeignKey to Author, seed Ada + 2 courses, and filter ada_courses
ada_courses = []
=== solution
==> models.py <==
from django.db import models

class Author(models.Model):
    name = models.CharField(max_length=80)

class Course(models.Model):
    title = models.CharField(max_length=120)
    author = models.ForeignKey(Author, on_delete=models.CASCADE)

ada = Author.objects.create(name="Ada")
Course.objects.create(title="Django Core", author=ada)
Course.objects.create(title="ORM Patterns", author=ada)
ada_courses = Course.objects.filter(author=ada)
=== tests
expr | Two courses belong to Ada via ForeignKey | ada_courses.count() == 2 and ada_courses.first().author.name == "Ada"
code | Uses models.ForeignKey | /models\.ForeignKey\s*\(/

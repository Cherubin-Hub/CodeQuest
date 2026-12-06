---
title: Fix the URL Converter & Filter Bug
kind: theory_practice
xp: 15
---
=== theory
This broken Django search endpoint fails to parse numeric category IDs and mistakenly ignores published flags!
- `<str:id>` passes a string `'2'` instead of integer `2`, or clashes cleanly.
- `.filter(published=False)` returns drafts instead of published articles (`published=True`).
=== task
Find and fix both bugs across `urls.py` and `views.py`:
1. In `urls.py`: change `"category/<str:cat_id>/"` to `"category/<int:cat_id>/"`.
2. In `views.py`: fix `Item.objects.filter(published=False, category_id=cat_id)` to filter `published=True`!
=== hint
Using `<int:cat_id>` guarantees `cat_id` arrives as a Python `int` and non-numeric paths return `404` automatically!
=== starter
==> models.py <==
from django.db import models

class Item(models.Model):
    title = models.CharField(max_length=100)
    category_id = models.IntegerField()
    published = models.BooleanField(default=True)

Item.objects.create(title="Live Item", category_id=2, published=True)
Item.objects.create(title="Draft Item", category_id=2, published=False)

==> views.py <==
from django.http import JsonResponse
from models import Item

def by_category(request, cat_id):
    qs = Item.objects.filter(published=False, category_id=cat_id)
    return JsonResponse({"titles": [x.title for x in qs]})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("category/<str:cat_id>/", views.by_category),
]
=== solution
==> models.py <==
from django.db import models

class Item(models.Model):
    title = models.CharField(max_length=100)
    category_id = models.IntegerField()
    published = models.BooleanField(default=True)

Item.objects.create(title="Live Item", category_id=2, published=True)
Item.objects.create(title="Draft Item", category_id=2, published=False)

==> views.py <==
from django.http import JsonResponse
from models import Item

def by_category(request, cat_id):
    qs = Item.objects.filter(published=True, category_id=cat_id)
    return JsonResponse({"titles": [x.title for x in qs]})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("category/<int:cat_id>/", views.by_category),
]
=== tests
expr | Only published items return for integer category ID and non-digits return 404 | client.get("/category/2/").json() == {"titles": ["Live Item"]} and client.get("/category/abc/").status_code == 404

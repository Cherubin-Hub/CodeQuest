---
title: Challenge: Warehouse Inventory Models & Views
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `ForeignKey` relations, QuerySet filters (`stock__gt=0`), and JSON views to manage a **Warehouse Inventory** API.
=== task
1. In `models.py`: define `Category` (`name`) and `Sku` (`code`, `stock`, `category = ForeignKey(Category, CASCADE)`).
2. Seed `tech = Category.objects.create(name="Tech")` with `KB-1` (`stock=5`) and `HD-2` (`stock=0`).
3. In `views.py`:
   - `in_stock(request)`: returns `JsonResponse({"codes": [s.code for s in Sku.objects.filter(stock__gt=0)]})`.
   - `adjust_stock(request, code)`: on `POST`, adds `int(request.POST.get("delta", 0))` to `sku.stock`, calls `sku.save()`, and returns `JsonResponse({"code": sku.code, "stock": sku.stock})`.
=== hint
Use `get_object_or_404(Sku, code=code)` inside `adjust_stock(request, code)`.
=== starter
==> models.py <==
from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=60)

class Sku(models.Model):
    code = models.CharField(max_length=20)
    stock = models.IntegerField(default=0)
    category = models.ForeignKey(Category, on_delete=models.CASCADE)

# Seed tech category + KB-1 (stock=5) and HD-2 (stock=0)

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from models import Sku

def in_stock(request):
    return JsonResponse({"codes": []})

def adjust_stock(request, code):
    return JsonResponse({})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("inventory/", views.in_stock),
    path("inventory/<slug:code>/adjust/", views.adjust_stock),
]
=== solution
==> models.py <==
from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=60)

class Sku(models.Model):
    code = models.CharField(max_length=20)
    stock = models.IntegerField(default=0)
    category = models.ForeignKey(Category, on_delete=models.CASCADE)

tech = Category.objects.create(name="Tech")
Sku.objects.create(code="KB-1", stock=5, category=tech)
Sku.objects.create(code="HD-2", stock=0, category=tech)

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from models import Sku

def in_stock(request):
    codes = [s.code for s in Sku.objects.filter(stock__gt=0)]
    return JsonResponse({"codes": codes})

def adjust_stock(request, code):
    sku = get_object_or_404(Sku, code=code)
    delta = int(request.POST.get("delta", 0))
    sku.stock += delta
    sku.save()
    return JsonResponse({"code": sku.code, "stock": sku.stock})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("inventory/", views.in_stock),
    path("inventory/<slug:code>/adjust/", views.adjust_stock),
]
=== tests
expr | Filters zero stock out initially, then adjusting HD-2 reveals it in /inventory/ | client.get("/inventory/").json() == {"codes": ["KB-1"]} and client.post("/inventory/HD-2/adjust/", {"delta": 4}).json() == {"code": "HD-2", "stock": 4} and client.get("/inventory/").json() == {"codes": ["KB-1", "HD-2"]}

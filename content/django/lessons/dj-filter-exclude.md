---
title: QuerySets: filter(), exclude() & Lookups
kind: theory_practice
xp: 10
---
=== theory
Django QuerySets let you filter rows lazily and readably using field lookups (`__icontains`, `__gte`, `__lt`):
- `Product.objects.filter(category="gear", price__gte=20)`
- `Product.objects.exclude(in_stock=False)`
=== task
Given `Product` in `models.py` with 3 seeded products:
1. Build `affordable = Product.objects.filter(price__lt=50).exclude(in_stock=False)`.
2. Build `keyboards = Product.objects.filter(name__icontains="key")`.
3. Print `[p.name for p in affordable]` and `keyboards.count()`.
=== hint
Notice `price__lt=50` filters under `50`, and `.exclude(in_stock=False)` omits out-of-stock items!
=== starter
==> models.py <==
from django.db import models

class Product(models.Model):
    name = models.CharField(max_length=80)
    price = models.IntegerField()
    in_stock = models.BooleanField(default=True)

Product.objects.create(name="Mechanical Keycap", price=25, in_stock=True)
Product.objects.create(name="Key Switch Pack", price=35, in_stock=False)
Product.objects.create(name="4K Monitor", price=350, in_stock=True)

# Define affordable and keyboards querysets
affordable = Product.objects.all()
keyboards = Product.objects.all()
=== solution
==> models.py <==
from django.db import models

class Product(models.Model):
    name = models.CharField(max_length=80)
    price = models.IntegerField()
    in_stock = models.BooleanField(default=True)

Product.objects.create(name="Mechanical Keycap", price=25, in_stock=True)
Product.objects.create(name="Key Switch Pack", price=35, in_stock=False)
Product.objects.create(name="4K Monitor", price=350, in_stock=True)

affordable = Product.objects.filter(price__lt=50).exclude(in_stock=False)
keyboards = Product.objects.filter(name__icontains="key")
=== tests
expr | affordable finds only in-stock items under 50 | [p.name for p in affordable] == ["Mechanical Keycap"]
expr | keyboards matches case-insensitive icontains lookup | keyboards.count() == 2

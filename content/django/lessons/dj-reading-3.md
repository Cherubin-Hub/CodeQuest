---
title: Replace Manual Try/Except With get_object_or_404
kind: theory_practice
xp: 15
---
=== theory
Verbose `try: ... except Model.DoesNotExist: return HttpResponseNotFound()` blocks clutter Django views when `get_object_or_404` handles both lookup and 404 in one clean line.
=== task
Refactor `order_status` in `views.py` to remove the manual `try / except` and use `get_object_or_404(Order, id=id)` instead!
=== hint
Import `get_object_or_404` from `django.shortcuts` and call `order = get_object_or_404(Order, id=id)`.
=== starter
==> models.py <==
from django.db import models

class Order(models.Model):
    code = models.CharField(max_length=30)
    status = models.CharField(max_length=30)

Order.objects.create(code="ORD-10", status="shipped")

==> views.py <==
from django.http import JsonResponse, HttpResponseNotFound
from models import Order

def order_status(request, id):
    try:
        order = Order.objects.get(id=id)
    except Order.DoesNotExist:
        return HttpResponseNotFound("Not Found")
    return JsonResponse({"code": order.code, "status": order.status})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("orders/<int:id>/", views.order_status),
]
=== solution
==> models.py <==
from django.db import models

class Order(models.Model):
    code = models.CharField(max_length=30)
    status = models.CharField(max_length=30)

Order.objects.create(code="ORD-10", status="shipped")

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from models import Order

def order_status(request, id):
    order = get_object_or_404(Order, id=id)
    return JsonResponse({"code": order.code, "status": order.status})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("orders/<int:id>/", views.order_status),
]
=== tests
code | Uses get_object_or_404 and removes manual try/except | /get_object_or_404\s*\(\s*Order/
nocode | No manual DoesNotExist catch | /DoesNotExist/
expr | Returns order JSON and 404 on missing ID | client.get("/orders/1/").json() == {"code": "ORD-10", "status": "shipped"} and client.get("/orders/99/").status_code == 404

---
title: Returning JsonResponse
kind: theory_practice
xp: 10
---
=== theory
Django's `JsonResponse` serializes Python dicts to JSON and sets `Content-Type: application/json` automatically:
```python
from django.http import JsonResponse

def status(request):
    return JsonResponse({"ok": True, "version": 5})
```
=== task
In `views.py`, write `health(request)` returning `JsonResponse({"status": "ok", "framework": "django"})`, and wire `"health/"` in `urls.py`.
=== hint
Pass the Python dict directly to `JsonResponse(...)`!
=== starter
==> views.py <==
from django.http import JsonResponse

def health(request):
    return JsonResponse({})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("health/", views.health),
]
=== solution
==> views.py <==
from django.http import JsonResponse

def health(request):
    return JsonResponse({"status": "ok", "framework": "django"})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("health/", views.health),
]
=== tests
expr | GET /health/ returns JSON with status ok and framework django | client.get("/health/").status_code == 200 and client.get("/health/").json() == {"status": "ok", "framework": "django"}

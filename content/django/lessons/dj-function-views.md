---
title: HTTP Method Dispatch & Decorators
kind: theory_practice
xp: 10
---
=== theory
Protect views from unexpected HTTP verbs using `@require_http_methods(["GET", "POST"])` (from `django.views.decorators.http`) — disallowed methods automatically receive `405 Method Not Allowed`:
```python
from django.views.decorators.http import require_http_methods

@require_http_methods(["POST"])
def submit_item(request):
    ...
```
=== task
In `views.py`:
1. Decorate `create_note(request)` with `@require_http_methods(["POST"])`.
2. Read `text = request.POST.get("text", "").strip()` and return `JsonResponse({"note": text}, status=201)` (or `400` if empty).
=== hint
Import `require_http_methods` from `django.views.decorators.http`.
=== starter
==> views.py <==
from django.http import JsonResponse

def create_note(request):
    return JsonResponse({})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("notes/create/", views.create_note),
]
=== solution
==> views.py <==
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

@require_http_methods(["POST"])
def create_note(request):
    text = request.POST.get("text", "").strip()
    if not text:
        return JsonResponse({"error": "Empty note"}, status=400)
    return JsonResponse({"note": text}, status=201)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("notes/create/", views.create_note),
]
=== tests
expr | GET receives 405 Method Not Allowed while POST returns 201 JSON | client.get("/notes/create/").status_code == 405 and client.post("/notes/create/", {"text": "Ship Django"}).status_code == 201 and client.post("/notes/create/", {"text": "Ship Django"}).json() == {"note": "Ship Django"}

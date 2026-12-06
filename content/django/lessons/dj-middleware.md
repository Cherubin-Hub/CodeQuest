---
title: Custom Request Middleware
kind: theory_practice
xp: 10
---
=== theory
Django **middleware** wraps every view in your app — letting you inspect requests, block unauthorized traffic, or attach response headers in one place:
```python
class TimingHeaderMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        response.headers["X-App"] = "Django"
        return response
```
Wire it via `MIDDLEWARE = ["middleware.TimingHeaderMiddleware"]` in `settings.py`.
=== task
1. In `middleware.py`, implement `ApiTagMiddleware`:
   - `__init__(self, get_response)` saves `self.get_response`.
   - `__call__(self, request)` calls `resp = self.get_response(request)`, sets `resp.headers["X-Framework"] = "Django"`, and returns `resp`.
2. In `settings.py`, register `MIDDLEWARE = ["middleware.ApiTagMiddleware"]`.
=== hint
Return `resp` after setting `resp.headers["X-Framework"] = "Django"`!
=== starter
==> middleware.py <==
class ApiTagMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

==> settings.py <==
MIDDLEWARE = []

==> views.py <==
from django.http import JsonResponse

def ping(request):
    return JsonResponse({"pong": True})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("ping/", views.ping),
]
=== solution
==> middleware.py <==
class ApiTagMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        response.headers["X-Framework"] = "Django"
        return response

==> settings.py <==
MIDDLEWARE = ["middleware.ApiTagMiddleware"]

==> views.py <==
from django.http import JsonResponse

def ping(request):
    return JsonResponse({"pong": True})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("ping/", views.ping),
]
=== tests
expr | Middleware attaches X-Framework header to view responses | client.get("/ping/").headers.get("X-Framework") == "Django" and client.get("/ping/").json() == {"pong": True}

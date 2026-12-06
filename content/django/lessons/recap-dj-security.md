---
title: Recap: Protected Route Middleware
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine **Middleware**, **Sessions**, and **Views** to guard `/secret/` unless `request.session.get("authed")` is `True`!
=== task
1. In `middleware.py`, build `AuthGateMiddleware`: if `request.path.startswith("/secret/")` and not `request.session.get("authed")`, immediately return `JsonResponse({"error": "Unauthorized"}, status=401)` without calling `get_response(request)`.
2. In `settings.py`, enable `MIDDLEWARE = ["middleware.AuthGateMiddleware"]`.
3. In `views.py`, `unlock(request)` sets `request.session["authed"] = True` and returns `JsonResponse({"unlocked": True})`; `secret_data(request)` returns `JsonResponse({"flag": "django-ok"})`.
=== hint
Checking `if request.path.startswith("/secret/") and not request.session.get("authed"):` inside `__call__` lets `/unlock/` succeed first!
=== starter
==> middleware.py <==
from django.http import JsonResponse

class AuthGateMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Block /secret/ when not authed in session
        return self.get_response(request)

==> settings.py <==
MIDDLEWARE = ["middleware.AuthGateMiddleware"]

==> views.py <==
from django.http import JsonResponse

def unlock(request):
    return JsonResponse({})

def secret_data(request):
    return JsonResponse({"flag": "django-ok"})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("unlock/", views.unlock),
    path("secret/", views.secret_data),
]
=== solution
==> middleware.py <==
from django.http import JsonResponse

class AuthGateMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith("/secret/") and not request.session.get("authed"):
            return JsonResponse({"error": "Unauthorized"}, status=401)
        return self.get_response(request)

==> settings.py <==
MIDDLEWARE = ["middleware.AuthGateMiddleware"]

==> views.py <==
from django.http import JsonResponse

def unlock(request):
    request.session["authed"] = True
    return JsonResponse({"unlocked": True})

def secret_data(request):
    return JsonResponse({"flag": "django-ok"})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("unlock/", views.unlock),
    path("secret/", views.secret_data),
]
=== tests
expr | Rejects /secret/ before /unlock/, then grants access afterward | client.get("/secret/").status_code == 401 and client.post("/unlock/").status_code == 200 and client.get("/secret/").status_code == 200 and client.get("/secret/").json() == {"flag": "django-ok"}

---
title: Sessions & Cookies
kind: theory_practice
xp: 10
---
=== theory
Persist per-visitor state across requests using `request.session` (a server-side dict) and cookies (`response.set_cookie(key, value)` + `request.COOKIES.get(key)`).
=== task
In `views.py`, build `track_visit(request)`:
1. Increment `request.session["visits"] = request.session.get("visits", 0) + 1`.
2. Read `theme = request.GET.get("theme") or request.COOKIES.get("theme", "light")`.
3. Build `resp = JsonResponse({"visits": request.session["visits"], "theme": theme})`.
4. If `request.GET.get("theme")`, call `resp.set_cookie("theme", theme)`.
Return `resp`.
=== hint
`client` automatically carries cookies and session values from one `client.get(...)` call to the next!
=== starter
==> views.py <==
from django.http import JsonResponse

def track_visit(request):
    return JsonResponse({})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("visit/", views.track_visit),
]
=== solution
==> views.py <==
from django.http import JsonResponse

def track_visit(request):
    visits = request.session.get("visits", 0) + 1
    request.session["visits"] = visits
    theme = request.GET.get("theme") or request.COOKIES.get("theme", "light")
    resp = JsonResponse({"visits": visits, "theme": theme})
    if request.GET.get("theme"):
        resp.set_cookie("theme", theme)
    return resp

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("visit/", views.track_visit),
]
=== tests
expr | Session visits increment and theme cookie persists across requests | client.get("/visit/?theme=dark").json() == {"visits": 1, "theme": "dark"} and client.get("/visit/").json() == {"visits": 2, "theme": "dark"}

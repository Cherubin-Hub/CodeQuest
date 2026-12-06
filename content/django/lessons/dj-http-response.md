---
title: Reading HttpRequest & Status Codes
kind: theory_practice
xp: 10
---
=== theory
Every Django `request` carries metadata and query parameters:
- `request.method` (`"GET"`, `"POST"`, ...)
- `request.GET.get("lang", "en")`
- `HttpResponse(..., status=201)` sets custom status codes
=== task
In `views.py`, write `greet(request)`:
1. Read `name = request.GET.get("name", "Guest")`.
2. Return `HttpResponse(f"{request.method}: Hello {name}", status=200)`.
=== hint
Use `request.GET.get("name", "Guest")` cleanly inside `greet(request)`.
=== starter
==> views.py <==
from django.http import HttpResponse

def greet(request):
    return HttpResponse("")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("greet/", views.greet),
]
=== solution
==> views.py <==
from django.http import HttpResponse

def greet(request):
    name = request.GET.get("name", "Guest")
    return HttpResponse(f"{request.method}: Hello {name}", status=200)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("greet/", views.greet),
]
=== tests
expr | GET /greet/ defaults name to Guest | client.get("/greet/").text == "GET: Hello Guest"
expr | GET /greet/?name=Ada interpolates name | client.get("/greet/?name=Ada").text == "GET: Hello Ada"

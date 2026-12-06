---
title: Mapping URLs With urlpatterns
kind: theory_practice
xp: 10
---
=== theory
`urls.py` connects URL paths to view callables inside `urlpatterns`. Unmatched paths automatically return `404 Not Found`.
=== task
In `urls.py`, wire all three views from `views.py`:
1. `""` → `views.index` (`"Home"`)
2. `"about/"` → `views.about` (`"About Django"`)
3. `"contact/"` → `views.contact` (`"Contact Us"`)
=== hint
Add `path("about/", views.about)` and `path("contact/", views.contact)` into `urlpatterns`.
=== starter
==> views.py <==
from django.http import HttpResponse

def index(request):
    return HttpResponse("Home")

def about(request):
    return HttpResponse("About Django")

def contact(request):
    return HttpResponse("Contact Us")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.index),
    # Wire about/ and contact/
]
=== solution
==> views.py <==
from django.http import HttpResponse

def index(request):
    return HttpResponse("Home")

def about(request):
    return HttpResponse("About Django")

def contact(request):
    return HttpResponse("Contact Us")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.index),
    path("about/", views.about),
    path("contact/", views.contact),
]
=== tests
expr | All three routes respond 200 and unknown route returns 404 | client.get("/").text == "Home" and client.get("/about/").text == "About Django" and client.get("/contact/").text == "Contact Us" and client.get("/missing/").status_code == 404

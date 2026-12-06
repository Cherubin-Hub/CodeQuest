---
title: Your First Django View
kind: theory_practice
xp: 10
---
=== theory
A **Django view** is simply a Python function taking an `HttpRequest` (`request`) and returning an `HttpResponse`:
```python
from django.http import HttpResponse

def home(request):
    return HttpResponse("Hello, Django!")
```
=== task
In `views.py`, write a view function `home(request)` returning `HttpResponse("Welcome to CodeQuest Django!")`, and wire `""` to `views.home` inside `urls.py`.
=== hint
Notice `path("", views.home)` matches the root URL `"/"`!
=== starter
==> views.py <==
from django.http import HttpResponse

def home(request):
    return HttpResponse("")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.home),
]
=== solution
==> views.py <==
from django.http import HttpResponse

def home(request):
    return HttpResponse("Welcome to CodeQuest Django!")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.home),
]
=== tests
expr | GET / returns status 200 and welcome text | client.get("/").status_code == 200 and client.get("/").text == "Welcome to CodeQuest Django!"
code | Imports HttpResponse | /from\s+django\.http\s+import\s+HttpResponse/

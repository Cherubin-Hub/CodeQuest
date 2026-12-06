---
title: Rendering Templates With render()
kind: theory_practice
xp: 10
---
=== theory
Django renders HTML templates cleanly using `render(request, template_name, context)` from `django.shortcuts`:
```python
from django.shortcuts import render

def home(request):
    return render(request, "home.html", {"course": "Django 5"})
```
Inside `templates/home.html`, `{{ course }}` prints the context value.
=== task
1. In `templates/welcome.html`, display `<h1>Welcome, {{ user }}!</h1>` and `<p>Role: {{ role }}</p>`.
2. In `views.py`, call `render(request, "welcome.html", {"user": "Ada", "role": "Mentor"})`.
=== hint
Look at `templates/welcome.html` tab — make sure the variable names `user` and `role` match the context dictionary keys in `views.py`!
=== starter
==> views.py <==
from django.shortcuts import render

def welcome(request):
    return render(request, "welcome.html", {})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.welcome),
]

==> templates/welcome.html <==
<h1>Welcome!</h1>
=== solution
==> views.py <==
from django.shortcuts import render

def welcome(request):
    return render(request, "welcome.html", {"user": "Ada", "role": "Mentor"})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.welcome),
]

==> templates/welcome.html <==
<h1>Welcome, {{ user }}!</h1>
<p>Role: {{ role }}</p>
=== tests
expr | Renders welcome template with interpolated user and role | "<h1>Welcome, Ada!</h1>" in client.get("/").text and "<p>Role: Mentor</p>" in client.get("/").text
code | Uses django.shortcuts.render | /from\s+django\.shortcuts\s+import\s+render/

---
title: Template Filters & {% url %}
kind: theory_practice
xp: 10
---
=== theory
Transform values right inside `{{ ... }}` using pipes (`|`), and generate named route links cleanly with `{% url %}`:
- `{{ name|upper }}`, `{{ title|title }}`, `{{ items|length }}`
- `{{ bio|default:"No bio yet" }}`
- `<a href="{% url 'profile' 'ada' %}">View</a>`
=== task
In `templates/profile.html`:
1. Render `<h1>{{ username|upper }}</h1>`.
2. Render `<p>{{ bio|default:"No bio provided" }}</p>`.
3. Render `<p>Badges: {{ badges|length }}</p>`.
4. Render `<a href="{% url 'home' %}">Back</a>`.
=== hint
Notice quotes around `'No bio provided'` and `'home'` inside template tags!
=== starter
==> views.py <==
from django.shortcuts import render
from django.http import HttpResponse

def home(request):
    return HttpResponse("Home")

def profile(request):
    return render(request, "profile.html", {
        "username": "lin",
        "bio": "",
        "badges": ["Python", "Django", "SQL"],
    })

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.home, name="home"),
    path("profile/", views.profile, name="profile"),
]

==> templates/profile.html <==
<!-- Format username, bio default, badges length, and home URL -->
=== solution
==> views.py <==
from django.shortcuts import render
from django.http import HttpResponse

def home(request):
    return HttpResponse("Home")

def profile(request):
    return render(request, "profile.html", {
        "username": "lin",
        "bio": "",
        "badges": ["Python", "Django", "SQL"],
    })

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.home, name="home"),
    path("profile/", views.profile, name="profile"),
]

==> templates/profile.html <==
<h1>{{ username|upper }}</h1>
<p>{{ bio|default:"No bio provided" }}</p>
<p>Badges: {{ badges|length }}</p>
<a href="{% url 'home' %}">Back</a>
=== tests
expr | Applies upper, default, length filters and {% url %} tag | (lambda t: "<h1>LIN</h1>" in t and "<p>No bio provided</p>" in t and "<p>Badges: 3</p>" in t and '<a href="/">Back</a>' in t)(client.get("/profile/").text)

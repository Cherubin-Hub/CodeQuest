---
title: Recap: Catalog Page Template
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine template inheritance, `{% for ... %}` loops, filters (`|title`, `|length`), and `{% url %}` into a clean catalog page.
=== task
1. Complete `templates/catalog.html` extending `"base.html"`:
   - In `{% block content %}`: render `<h1>Courses ({{ courses|length }})</h1>`.
   - Render `<ul>` with `{% for c in courses %}` containing `<li>{{ c.title|title }} ({{ c.level }})</li>` and `{% empty %}<li>Empty</li>{% endfor %}`.
2. In `views.py`, pass `courses = [{"title": "django basics", "level": "Beginner"}, {"title": "sql queries", "level": "Intermediate"}]` to `render(request, "catalog.html", ...)`.
=== hint
Notice `{{ c.title|title }}` capitalizes `"django basics"` to `"Django Basics"`!
=== starter
==> views.py <==
from django.shortcuts import render

def catalog(request):
    return render(request, "catalog.html", {"courses": []})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("catalog/", views.catalog, name="catalog"),
]

==> templates/base.html <==
<header>Academy</header>
<section>{% block content %}{% endblock %}</section>

==> templates/catalog.html <==
{% extends "base.html" %}
{% block content %}
  <!-- Add count heading and course list -->
{% endblock %}
=== solution
==> views.py <==
from django.shortcuts import render

def catalog(request):
    courses = [
        {"title": "django basics", "level": "Beginner"},
        {"title": "sql queries", "level": "Intermediate"},
    ]
    return render(request, "catalog.html", {"courses": courses})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("catalog/", views.catalog, name="catalog"),
]

==> templates/base.html <==
<header>Academy</header>
<section>{% block content %}{% endblock %}</section>

==> templates/catalog.html <==
{% extends "base.html" %}
{% block content %}
<h1>Courses ({{ courses|length }})</h1>
<ul>
{% for c in courses %}
  <li>{{ c.title|title }} ({{ c.level }})</li>
{% empty %}
  <li>Empty</li>
{% endfor %}
</ul>
{% endblock %}
=== tests
expr | Catalog inherits base.html and renders formatted titles and count | (lambda t: "<header>Academy</header>" in t and "<h1>Courses (2)</h1>" in t and "<li>Django Basics (Beginner)</li>" in t and "<li>Sql Queries (Intermediate)</li>" in t)(client.get("/catalog/").text)
